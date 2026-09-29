import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const shortId = searchParams.get("shortId");
  const name = searchParams.get("name") || "Pet";

  if (!shortId) {
    return new NextResponse("Missing shortId", { status: 400 });
  }

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=1000x1000&data=${process.env.PUBLIC_APP_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/tag/${shortId}`;
  
  try {
    const response = await fetch(qrUrl);
    if (!response.ok) {
      return new NextResponse("Failed to fetch QR code", { status: 500 });
    }

    const arrayBuffer = await response.arrayBuffer();

    return new NextResponse(arrayBuffer, {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="QR_${name}.png"`,
      },
    });
  } catch (error) {
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
