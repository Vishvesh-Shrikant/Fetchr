import { NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";

const s3 = new S3Client({
  region: process.env.AWS_REGION || "ap-south-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

const BUCKET = process.env.AWS_S3_BUCKET || process.env.AWS_S3_BUCKET_NAME || "fetchr-pet-photos";

function extractS3Key(s3Url: string): string {
  // s3Key stored as full URL: https://bucket.s3.region.amazonaws.com/qrcodes/ABC123.svg
  // Extract everything after the bucket hostname
  try {
    const url = new URL(s3Url);
    return url.pathname.slice(1); // remove leading slash
  } catch {
    return s3Url; // if it's already just a key, return as-is
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const shortId = searchParams.get("shortId");
  const name = searchParams.get("name") || "Pet";

  if (!shortId) {
    return new NextResponse("Missing shortId", { status: 400 });
  }

  try {
    const qrCode = await db.qrCode.findUnique({ where: { shortId } });
    if (!qrCode || !qrCode.s3Key) {
      return new NextResponse("QR Code not found", { status: 404 });
    }

    const key = extractS3Key(qrCode.s3Key);

    const s3Response = await s3.send(
      new GetObjectCommand({ Bucket: BUCKET, Key: key })
    );

    if (!s3Response.Body) {
      return new NextResponse("Empty response from S3", { status: 500 });
    }

    const chunks: Uint8Array[] = [];
    for await (const chunk of s3Response.Body as AsyncIterable<Uint8Array>) {
      chunks.push(chunk);
    }
    let svgString = Buffer.concat(chunks).toString("utf-8");

    // Ensure the SVG canvas has a complete solid white background
    if (!svgString.includes('<rect width="100%" height="100%" fill="#ffffff"/>')) {
      svgString = svgString.replace(/(<svg[^>]*>)/i, '$1<rect width="100%" height="100%" fill="#ffffff"/>');
    }

    // Convert SVG → high-res PNG with solid white background
    // The QRCode SVG is tiny (viewBox ~37×43 units). Without density, sharp
    // renders at 72 DPI making the shortId text invisible. 300 DPI gives ~4×
    // the linear resolution, then we resize to a clean 1200×1200 print-ready image.
    // Flatten ensures any transparent background renders as crisp white.
    const pngBuffer = await sharp(Buffer.from(svgString), { density: 300 })
      .flatten({ background: { r: 255, g: 255, b: 255 } })
      .resize(1200, 1200, { fit: "contain", background: { r: 255, g: 255, b: 255 } })
      .png({ compressionLevel: 6 })
      .toBuffer();

    const safeName = name.replace(/[^a-zA-Z0-9_\-]/g, "_");
    return new NextResponse(pngBuffer, {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="QR_${safeName}.png"`,
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch (error) {
    console.error("QR download error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
