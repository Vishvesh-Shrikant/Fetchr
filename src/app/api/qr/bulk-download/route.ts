import { NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateBrandedQrSvg, renderBrandedQrPng } from "@/lib/qr-card";

// Standard CRC32 table for ZIP archive creation
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZip(files: { name: string; data: Buffer }[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBuf = Buffer.from(file.name, "utf-8");
    const crc = crc32(file.data);
    const size = file.data.length;

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // signature
    localHeader.writeUInt16LE(20, 4); // version needed
    localHeader.writeUInt16LE(0, 6); // flags
    localHeader.writeUInt16LE(0, 8); // compression = STORE
    localHeader.writeUInt16LE(0, 10); // mod time
    localHeader.writeUInt16LE(0, 12); // mod date
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(size, 18); // compressed size
    localHeader.writeUInt32LE(size, 22); // uncompressed size
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // extra length

    localParts.push(localHeader, nameBuf, file.data);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // signature
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0, 8); // flags
    centralHeader.writeUInt16LE(0, 10); // compression = STORE
    centralHeader.writeUInt16LE(0, 12); // mod time
    centralHeader.writeUInt16LE(0, 14); // mod date
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(size, 20);
    centralHeader.writeUInt32LE(size, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // extra len
    centralHeader.writeUInt16LE(0, 32); // comment len
    centralHeader.writeUInt16LE(0, 34); // disk number
    centralHeader.writeUInt16LE(0, 36); // internal attrs
    centralHeader.writeUInt32LE(0, 38); // external attrs
    centralHeader.writeUInt32LE(offset, 42); // local header offset

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + size;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, eocd]);
}

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.userType !== "SYSTEM_ADMIN")) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "UNASSIGNED";
  const format = (searchParams.get("format") || "png").toLowerCase();
  const idsParam = searchParams.get("ids");
  const baseUrl = process.env.PUBLIC_APP_URL || "http://localhost:3000";

  const tags = await db.qrCode.findMany({
    where: idsParam
      ? { id: { in: idsParam.split(",").filter(Boolean) } }
      : { status: status as "UNASSIGNED" | "PENDING_PRINT" | "ACTIVE" | "INACTIVE" | "REPLACED" },
    orderBy: { createdAt: "desc" },
  });

  if (tags.length === 0) {
    return new NextResponse("No matching QR tags found", { status: 404 });
  }

  const csvRows = [
    ["ShortID", "Passcode", "Status", "ScanURL", "S3URL", "CreatedAt"].join(","),
    ...tags.map((t) =>
      [
        t.shortId,
        t.passcode,
        t.status,
        `${baseUrl}/tag/${t.shortId}`,
        t.s3Key,
        new Date(String(t.createdAt)).toISOString(),
      ].join(",")
    ),
  ];

  const files: { name: string; data: Buffer }[] = [
    { name: "manifest.csv", data: Buffer.from(csvRows.join("\n"), "utf-8") },
  ];

  for (const tag of tags) {
    if (format === "svg") {
      const svgStr = await generateBrandedQrSvg(tag.shortId, baseUrl);
      files.push({
        name: `QR_${tag.shortId}.svg`,
        data: Buffer.from(svgStr, "utf-8"),
      });
    } else {
      const pngBuffer = await renderBrandedQrPng(tag.shortId, baseUrl);
      files.push({
        name: `QR_${tag.shortId}.png`,
        data: pngBuffer,
      });
    }
  }

  const zipBuffer = buildZip(files);
  const filename = idsParam
    ? `fetchr_selected_qrs_${tags.length}.zip`
    : `fetchr_${status.toLowerCase()}_qrs_${tags.length}.zip`;

  return new NextResponse(new Uint8Array(zipBuffer), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

