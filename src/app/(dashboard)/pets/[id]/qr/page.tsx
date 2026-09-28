import { db } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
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
      <div style={{ margin: "2rem auto", padding: "2rem", backgroundColor: "white", borderRadius: "1rem", display: "inline-block", boxShadow: "var(--shadow-md)" }}>
        <Image 
          src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${process.env.PUBLIC_APP_URL || "http://localhost:3000"}/tag/${qrCode.shortId}`} 
          alt="QR Code" 
          width={300} 
          height={300} 
        />
      </div>
      <div>
        <a 
          href={`https://api.qrserver.com/v1/create-qr-code/?size=1000x1000&data=${process.env.PUBLIC_APP_URL || "http://localhost:3000"}/tag/${qrCode.shortId}`} 
          download={`QR_${qrCode.pet?.name}.png`} 
          target="_blank" 
          rel="noopener noreferrer"
          className="btn btn-primary"
        >
          <Download size={16} /> Download High-Res QR
        </a>
        <p style={{ marginTop: "1rem", color: "var(--color-text-muted)", fontSize: "0.875rem" }}>
          Scan this QR code to view the public profile for {qrCode.pet?.name}.
        </p>
      </div>
    </div>
  );
}
