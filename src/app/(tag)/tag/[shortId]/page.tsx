import { db } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import { 
  AlertTriangle, 
  MapPin, 
  Syringe, 
  HeartPulse, 
  UserCircle, 
  PawPrint,
  Info,
  MessageCircle,
  FlaskConical,
  FileText,
  Calendar,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { ReportFoundForm } from "./ReportFoundForm";

export default async function PublicPetProfile({ params }: { params: Promise<{ shortId: string }> }) {
  const { shortId } = await params;
  
  const qr = await db.qrCode.findUnique({
    where: { shortId: shortId.toUpperCase() },
    include: {
      pet: {
        include: {
          owner: true,
          organisation: true,
          medicalRecord: true,
        }
      }
    }
  });

  if (!qr) return notFound();

  if (!qr.pet || qr.status === "UNASSIGNED" || qr.status === "PENDING_PRINT") {
    redirect(`/link-qr?tag=${shortId}`);
  }

  const pet = qr.pet;
  const isLost = pet.status === "LOST";
  const med = pet.medicalRecord;

  const fieldRow = (label: string, value: string | null | undefined) => (
    <div style={{ display: "flex", gap: "0.5rem", padding: "0.625rem 0", borderBottom: "1px solid var(--color-border)" }}>
      <span style={{ flex: "0 0 160px", fontSize: "0.8125rem", color: "var(--color-text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>
        {label}
      </span>
      <span style={{ fontSize: "0.9375rem", color: value ? "var(--color-text)" : "var(--color-text-subtle)", fontStyle: value ? "normal" : "italic" }}>
        {value || "—"}
      </span>
    </div>
  );

  const vaccineRow = (label: string, vaccinated: boolean | null, date: Date | null | undefined) => (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", padding: "0.75rem 0", borderBottom: "1px solid var(--color-border)" }}>
      <Syringe size={18} color={vaccinated ? "var(--color-success)" : "var(--color-text-subtle)"} style={{ marginTop: 2, flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: "0.9375rem" }}>{label}</div>
        <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", marginTop: "0.2rem" }}>
          {vaccinated
            ? `Vaccinated${date ? ` on ${formatDate(date)}` : ""}`
            : "Not vaccinated / Unknown"}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "2rem 1.25rem" }}>

      {/* ── LOST BANNER ─────────────────────────────────────────────── */}
      {isLost && (
        <div style={{ backgroundColor: "var(--color-danger)", color: "white", padding: "1rem 1.5rem", fontWeight: 800, fontSize: "1.125rem", letterSpacing: "0.08em", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
          <AlertTriangle size={22} />
          THIS PET IS REPORTED LOST
        </div>
      )}

      {/* ── HEADER CARD ─────────────────────────────────────────────── */}
      <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)", padding: "2rem", marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", alignItems: "flex-start" }}>
          {/* Photo */}
          {pet.photoS3Key ? (
            <div style={{ position: "relative", width: 180, height: 180, flexShrink: 0, overflow: "hidden" }}>
              <Image src={pet.photoS3Key} alt={pet.name} fill style={{ objectFit: "cover" }} />
            </div>
          ) : (
            <div style={{ width: 180, height: 180, backgroundColor: "var(--color-bg)", border: "1px solid var(--color-border)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <PawPrint size={56} color="var(--color-border-strong)" />
            </div>
          )}

          {/* Basic info */}
          <div style={{ flex: 1, minWidth: 220 }}>
            <h1 style={{ fontSize: "2.25rem", fontWeight: 900, lineHeight: 1, marginBottom: "0.5rem" }}>{pet.name}</h1>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
              <span className="badge badge-active" style={{ textTransform: "capitalize" }}>{pet.animalType.toLowerCase()}</span>
              <span className="badge" style={{ backgroundColor: "var(--color-info-bg)", color: "var(--color-info)", textTransform: "capitalize" }}>{pet.gender.toLowerCase()}</span>
              <span className={`badge badge-${pet.status.toLowerCase()}`}>{pet.status}</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {fieldRow("Age", pet.approxAge)}
              {fieldRow("Usual Area", pet.usualArea ? `Near ${pet.usualArea}` : null)}
              {fieldRow("Pet ID", pet.publicId)}
              {fieldRow("QR Tag", qr.shortId)}
            </div>
          </div>
        </div>

        {/* Report found */}
        {isLost && (
          <div style={{ marginTop: "1.5rem" }}>
            <ReportFoundForm petId={pet.id} petName={pet.name} />
          </div>
        )}
      </div>

      {/* ── GRID ─────────────────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.5rem" }}>

        {/* Medical History */}
        <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)", padding: "1.75rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 800, marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.5rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--color-primary)" }}>
            <HeartPulse size={18} /> Medical History
          </h2>

          {med ? (
            <>
              {vaccineRow("Rabies Vaccine", med.rabiesVaccinated, med.rabiesVaccinationDate)}
              {vaccineRow("9-in-1 Vaccine", med.nineInOneVaccinated, med.nineInOneDate)}

              {/* Sterilisation */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", padding: "0.75rem 0", borderBottom: "1px solid var(--color-border)" }}>
                <Info size={18} color={med.sterilised ? "var(--color-success)" : "var(--color-text-subtle)"} style={{ marginTop: 2, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: "0.9375rem" }}>Sterilisation</div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", marginTop: "0.2rem" }}>
                    {med.sterilised
                      ? `Sterilised${med.sterilisationDate ? ` on ${formatDate(med.sterilisationDate)}` : ""}`
                      : "Not sterilised / Unknown"}
                  </div>
                </div>
              </div>

              {/* Allergies */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", padding: "0.75rem 0", borderBottom: "1px solid var(--color-border)" }}>
                <FlaskConical size={18} color="var(--color-text-subtle)" style={{ marginTop: 2, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: "0.9375rem" }}>Allergies</div>
                  <div style={{ fontSize: "0.875rem", color: med.allergies ? "var(--color-text)" : "var(--color-text-subtle)", fontStyle: med.allergies ? "normal" : "italic", marginTop: "0.2rem" }}>
                    {med.allergies || "None recorded"}
                  </div>
                </div>
              </div>

              {/* Treatments */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", padding: "0.75rem 0", borderBottom: "1px solid var(--color-border)" }}>
                <Calendar size={18} color="var(--color-text-subtle)" style={{ marginTop: 2, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: "0.9375rem" }}>Past Treatments</div>
                  <div style={{ fontSize: "0.875rem", color: med.treatments ? "var(--color-text)" : "var(--color-text-subtle)", fontStyle: med.treatments ? "normal" : "italic", marginTop: "0.2rem" }}>
                    {med.treatments || "None recorded"}
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", padding: "0.75rem 0" }}>
                <FileText size={18} color="var(--color-text-subtle)" style={{ marginTop: 2, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: "0.9375rem" }}>Medical Notes</div>
                  <div style={{ fontSize: "0.875rem", color: med.notes ? "var(--color-text)" : "var(--color-text-subtle)", fontStyle: med.notes ? "normal" : "italic", marginTop: "0.2rem" }}>
                    {med.notes || "None recorded"}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <p style={{ color: "var(--color-text-subtle)", fontStyle: "italic", fontSize: "0.9rem" }}>No medical records have been added for this pet.</p>
          )}
        </div>

        {/* Contact Info */}
        <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)", padding: "1.75rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 800, marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.5rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--color-primary)" }}>
            <UserCircle size={18} /> Contact Information
          </h2>

          {pet.owner ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {fieldRow("Type", "Pet Parent")}
              {fieldRow("Name", pet.owner.name)}
              {/* Phone — always show row, but reveal number only if LOST */}
              <div style={{ display: "flex", gap: "0.5rem", padding: "0.625rem 0", borderBottom: "1px solid var(--color-border)" }}>
                <span style={{ flex: "0 0 160px", fontSize: "0.8125rem", color: "var(--color-text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>Phone</span>
                {pet.owner.phone ? (
                  isLost ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      <a href={`tel:${pet.owner.phone}`} style={{ fontWeight: 600, color: "var(--color-primary)", textDecoration: "none", fontSize: "0.9375rem" }}>
                        {pet.owner.phone}
                      </a>
                      <a href={`https://wa.me/${pet.owner.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer"
                        style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", backgroundColor: "#25D366", color: "white", padding: "0.4rem 0.875rem", borderRadius: "6px", fontWeight: 600, fontSize: "0.8125rem", textDecoration: "none", width: "fit-content" }}>
                        <MessageCircle size={15} /> WhatsApp
                      </a>
                    </div>
                  ) : (
                    <span style={{ fontSize: "0.875rem", color: "var(--color-text-subtle)", fontStyle: "italic" }}>Hidden — visible only if pet is reported lost</span>
                  )
                ) : (
                  <span style={{ fontSize: "0.875rem", color: "var(--color-text-subtle)", fontStyle: "italic" }}>—</span>
                )}
              </div>
            </div>
          ) : pet.organisation ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {fieldRow("Type", "NGO / Organisation")}
              {fieldRow("Organisation", pet.organisation.name)}
              {fieldRow("Address", pet.organisation.address)}
              {fieldRow("City", pet.organisation.city)}
              {fieldRow("State", pet.organisation.state)}
              {fieldRow("Pincode", pet.organisation.pincode)}
              <div style={{ display: "flex", gap: "0.5rem", padding: "0.625rem 0" }}>
                <span style={{ flex: "0 0 160px", fontSize: "0.8125rem", color: "var(--color-text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>Phone</span>
                {pet.organisation.phone ? (
                  isLost ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      <a href={`tel:${pet.organisation.phone}`} style={{ fontWeight: 600, color: "var(--color-primary)", textDecoration: "none", fontSize: "0.9375rem" }}>
                        {pet.organisation.phone}
                      </a>
                      <a href={`https://wa.me/${pet.organisation.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer"
                        style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", backgroundColor: "#25D366", color: "white", padding: "0.4rem 0.875rem", borderRadius: "6px", fontWeight: 600, fontSize: "0.8125rem", textDecoration: "none", width: "fit-content" }}>
                        <MessageCircle size={15} /> WhatsApp
                      </a>
                    </div>
                  ) : (
                    <span style={{ fontSize: "0.875rem", color: "var(--color-text-subtle)", fontStyle: "italic" }}>Hidden — visible only if pet is reported lost</span>
                  )
                ) : (
                  <span style={{ fontSize: "0.875rem", color: "var(--color-text-subtle)", fontStyle: "italic" }}>—</span>
                )}
              </div>
            </div>
          ) : (
            <p style={{ color: "var(--color-text-subtle)", fontStyle: "italic", fontSize: "0.9rem" }}>No contact information available for this pet.</p>
          )}
        </div>

      </div>
    </div>
  );
}
