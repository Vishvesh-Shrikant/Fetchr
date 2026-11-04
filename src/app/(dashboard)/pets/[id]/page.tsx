import { notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import {
  ArrowLeft, Pencil, QrCode, PawPrint, Syringe, CheckCircle2, XCircle,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { PetStatusActions } from "./PetStatusActions";
import type { Metadata } from "next";

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const pet = await db.pet.findUnique({ where: { id }, select: { name: true } });
  return { title: pet?.name || "Pet Details" };
}

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: "badge-active", LOST: "badge-lost", INACTIVE: "badge-inactive",
  ADOPTED: "badge-adopted", DECEASED: "badge-deceased", TRANSFERRED: "badge-transferred",
};

export default async function PetDetailPage({ params }: Props) {
  const { id } = await params;
  const session = await getSession();

  // Fetch pet with relations
  const [pet, medicalRecord, qrCode] = await Promise.all([
    db.pet.findUnique({
      where: { id },
      include: {
        owner: { select: { name: true, email: true, phone: true } },
      }
    }),
    db.medicalRecord.findUnique({ where: { petId: id } }),
    db.qrCode.findUnique({ where: { petId: id } }),
  ]);

  if (!pet) notFound();

  const isOwner = session && (pet.ownerId === session.userId || pet.organisationId === session.organisationId);

  const medBool = (val: boolean | null, label: string, date?: Date | string | null) => (
    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 0", borderBottom: "1px solid var(--color-border)" }}>
      {val
        ? <CheckCircle2 size={18} color="var(--color-success)" />
        : <XCircle size={18} color="var(--color-text-subtle)" />}
      <span style={{ flex: 1, fontSize: "0.9375rem" }}>{label}</span>
      {date ? <span style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>{formatDate(date)}</span> : null}
    </div>
  );

  return (
    <>
      {/* Header */}
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <Link href="/pets" className="btn btn-ghost btn-sm btn-icon" id="pet-detail-back" aria-label="Back">
              <ArrowLeft size={16} />
            </Link>
            <div>
              <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>{pet.name}</h1>
              <p style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", fontFamily: "monospace" }}>
                ID: {pet.publicId}
              </p>
            </div>
          </div>
          {isOwner && (
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
              <PetStatusActions petId={id} petStatus={pet.status} petName={pet.name} />
              <Link href={`/pets/${id}/edit`} className="btn btn-primary btn-sm" id="pet-edit-btn">
                <Pencil size={14} /> Edit
              </Link>
              {qrCode && (
                <a
                  href={`/api/qr/download?shortId=${qrCode.shortId}&name=${encodeURIComponent(pet.name)}`}
                  download={`QR_${pet.name}.png`}
                  className="btn btn-secondary btn-sm"
                  id="pet-qr-btn"
                >
                  <QrCode size={14} /> Download QR
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="pet-detail-grid" style={{ padding: "2rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
        {/* ── Left column: Photo + Basic Info ─────────────────────────── */}
        <div>
          {/* Photo */}
          <div
            style={{
              width: "100%",
              aspectRatio: "4/3",
              backgroundColor: "var(--color-bg)",
              border: "1px solid var(--color-border)",
              overflow: "hidden",
              marginBottom: "1.5rem",
            }}
          >
            {pet.photoS3Key ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pet.photoS3Key} alt={pet.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <PawPrint size={64} color="var(--color-border-strong)" />
              </div>
            )}
          </div>

          {/* Status badge */}
          <div style={{ marginBottom: "1.5rem" }}>
            <span className={`badge ${STATUS_BADGE[pet.status] || "badge-inactive"}`} style={{ fontSize: "0.875rem", padding: "0.375rem 0.875rem" }}>
              {pet.status}
            </span>
          </div>

          {/* Basic info rows */}
          {[
            ["Animal Type", pet.animalType.charAt(0) + pet.animalType.slice(1).toLowerCase()],
            ["Gender", pet.gender.charAt(0) + pet.gender.slice(1).toLowerCase()],
            ["Approx. Age", pet.approxAge || "—"],
            ["Usual Area", pet.usualArea || "—"],
          ].map(([label, value]) => (
            <div key={label} style={{ display: "flex", gap: "0.5rem", padding: "0.75rem 0", borderBottom: "1px solid var(--color-border)" }}>
              <span style={{ flex: "0 0 140px", fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 500 }}>{label}</span>
              <span style={{ fontSize: "0.9375rem", fontWeight: 500 }}>{value}</span>
            </div>
          ))}

          {/* Owner info */}
          {pet.owner && (
            <div style={{ marginTop: "1.5rem" }}>
              <h3 style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--color-text-subtle)", marginBottom: "0.75rem" }}>
                Owner
              </h3>
              {[
                ["Name", pet.owner.name],
                ["Email", pet.owner.email],
                ["Phone", pet.owner.phone || "—"],
              ].map(([label, value]) => (
                <div key={label as string} style={{ display: "flex", gap: "0.5rem", padding: "0.75rem 0", borderBottom: "1px solid var(--color-border)" }}>
                  <span style={{ flex: "0 0 140px", fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 500 }}>{label}</span>
                  <span style={{ fontSize: "0.9375rem" }}>{value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Right column: Medical + QR ──────────────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          {/* Medical Records */}
          <div>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Syringe size={18} /> Medical History
            </h2>
            {medicalRecord ? (
              <div>
                {medBool(medicalRecord.rabiesVaccinated, "Rabies Vaccination", medicalRecord.rabiesVaccinationDate)}
                {medBool(medicalRecord.nineInOneVaccinated, "9-in-1 Vaccination", medicalRecord.nineInOneDate)}
                {medBool(medicalRecord.sterilised, "Sterilised", medicalRecord.sterilisationDate)}
                {medicalRecord.allergies && (
                  <div style={{ display: "flex", gap: "0.5rem", padding: "0.75rem 0", borderBottom: "1px solid var(--color-border)" }}>
                    <span style={{ flex: "0 0 140px", fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 500 }}>Allergies</span>
                    <span style={{ fontSize: "0.9375rem", color: "#dc2626", fontWeight: 600 }}>{medicalRecord.allergies}</span>
                  </div>
                )}
                {medicalRecord.treatments && (
                  <div style={{ display: "flex", gap: "0.5rem", padding: "0.75rem 0", borderBottom: "1px solid var(--color-border)" }}>
                    <span style={{ flex: "0 0 140px", fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 500 }}>Treatments</span>
                    <span style={{ fontSize: "0.9375rem" }}>{medicalRecord.treatments}</span>
                  </div>
                )}
                {medicalRecord.notes && (
                  <div style={{ display: "flex", gap: "0.5rem", padding: "0.75rem 0" }}>
                    <span style={{ flex: "0 0 140px", fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 500 }}>Medical Notes</span>
                    <span style={{ fontSize: "0.9375rem", color: "var(--color-text-muted)" }}>{medicalRecord.notes}</span>
                  </div>
                )}
              </div>
            ) : (
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.9375rem" }}>No medical records.</p>
            )}
          </div>

          {/* QR Tag */}
          <div>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <QrCode size={18} /> QR Tag
            </h2>
            {qrCode ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {[
                  ["Short ID", qrCode.shortId],
                  ["Status", qrCode.status],
                ].map(([label, value]) => (
                  <div key={label as string} style={{ display: "flex", gap: "0.5rem", padding: "0.75rem 0", borderBottom: "1px solid var(--color-border)" }}>
                    <span style={{ flex: "0 0 120px", fontSize: "0.875rem", color: "var(--color-text-muted)", fontWeight: 500 }}>{label}</span>
                    <span className={label === "Status" ? `badge ${STATUS_BADGE[value as string] || "badge-active"}` : ""} style={{ fontSize: "0.9375rem", fontWeight: 600, fontFamily: label === "Short ID" ? "monospace" : undefined }}>
                      {value}
                    </span>
                  </div>
                ))}
                
                <div style={{ padding: "1.5rem", backgroundColor: "white", borderRadius: "0.75rem", display: "inline-block", alignSelf: "flex-start", marginTop: "0.5rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-card)" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${process.env.PUBLIC_APP_URL || "http://localhost:3000"}/tag/${qrCode.shortId}`} alt="QR Code" style={{ width: 150, height: 150 }} />
                </div>
                
                <a
                  href={`/api/qr/download?shortId=${qrCode.shortId}&name=${encodeURIComponent(pet.name)}`}
                  download={`QR_${pet.name}.png`}
                  className="btn btn-primary btn-sm"
                  id="pet-detail-qr-download"
                  style={{ marginTop: "0.5rem", width: "fit-content" }}
                >
                  <QrCode size={14} /> Download QR Code
                </a>
              </div>
            ) : (
              <div style={{ padding: "1.5rem", border: "1px dashed var(--color-border-strong)", textAlign: "center" }}>
                <p style={{ color: "var(--color-text-muted)", marginBottom: "1rem", fontSize: "0.9375rem" }}>
                  No QR tag linked yet.
                </p>
                <Link href="/link-qr" className="btn btn-primary btn-sm" id="pet-detail-link-qr">
                  <QrCode size={14} /> Link a QR Tag
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
