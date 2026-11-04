import { db } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";

export default async function DownloadQRPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const qrCode = await db.qrCode.findUnique({
    where: { petId: id },
    include: { pet: true }
  });

  if (!qrCode) notFound();

  return (
    <div style={{ padding: "2rem", maxWidth: 600, margin: "0 auto", textAlign: "center" }}>
      <div style={{ display: "flex", justifyContent: "flex-start" }}>
        <Link href={`/pets/${id}`} className="btn btn-ghost btn-sm" style={{ marginBottom: "2rem" }}>
          <ArrowLeft size={16} /> Back to Pet
        </Link>
      </div>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>QR Code for {qrCode.pet?.name}</h1>
      <div style={{ margin: "2rem auto", padding: "1.5rem", backgroundColor: "white", borderRadius: "1rem", display: "inline-block", boxShadow: "var(--shadow-md)", maxWidth: "100%" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img 
          src={`/api/qr/download?shortId=${qrCode.shortId}&name=${encodeURIComponent(qrCode.pet?.name || qrCode.shortId)}`} 
          alt={`QR Card for ${qrCode.pet?.name || qrCode.shortId}`} 
          style={{ width: "100%", maxWidth: 500, height: "auto", display: "block" }} 
        />
      </div>
      <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
        <a 
          href={`/api/qr/download?shortId=${qrCode.shortId}&name=${encodeURIComponent(qrCode.pet?.name || "Pet")}`} 
          download={`QR_${qrCode.pet?.name || qrCode.shortId}.png`} 
          className="btn btn-primary"
        >
          <Download size={16} /> Download High-Res PNG (5cm × 2cm)
        </a>
        <a 
          href={`/api/qr/download?shortId=${qrCode.shortId}&name=${encodeURIComponent(qrCode.pet?.name || "Pet")}&format=svg`} 
          download={`QR_${qrCode.pet?.name || qrCode.shortId}.svg`} 
          className="btn btn-secondary"
        >
          <Download size={16} /> Download SVG (5cm × 2cm)
        </a>
      </div>
      <p style={{ marginTop: "1rem", color: "var(--color-text-muted)", fontSize: "0.875rem" }}>
        Scan this QR code to view the public profile for {qrCode.pet?.name}.
      </p>
    </div>
  );
}
