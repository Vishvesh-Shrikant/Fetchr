import { NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { generateBrandedQrSvg, renderBrandedQrPng } from "@/lib/qr-card";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const shortId = searchParams.get("shortId");
  const name = searchParams.get("name") || shortId || "Pet";
  const format = (searchParams.get("format") || "png").toLowerCase();

  if (!shortId) {
    return new NextResponse("Missing shortId", { status: 400 });
  }

  try {
    const qrCode = await db.qrCode.findUnique({ where: { shortId } });
    if (!qrCode) {
      return new NextResponse("QR Code not found", { status: 404 });
    }

    const baseUrl = process.env.PUBLIC_APP_URL || "http://localhost:3000";
    const safeName = name.replace(/[^a-zA-Z0-9_\-]/g, "_");

    if (format === "svg") {
      const svgString = await generateBrandedQrSvg(qrCode.shortId, baseUrl);
      return new NextResponse(svgString, {
        headers: {
          "Content-Type": "image/svg+xml; charset=utf-8",
          "Content-Disposition": `attachment; filename="QR_${safeName}.svg"`,
          "Cache-Control": "private, max-age=300",
        },
      });
    }

    const pngBuffer = await renderBrandedQrPng(qrCode.shortId, baseUrl);

    return new NextResponse(new Uint8Array(pngBuffer), {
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
