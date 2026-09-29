import { db } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import { 
  AlertTriangle, 
  MapPin, 
  Syringe, 
  HeartPulse, 
  UserCircle, 
  Share2,
  Calendar,
  PawPrint,
  Info,
  MessageCircle
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { ReportFoundForm } from "./ReportFoundForm";

export default async function PublicPetProfile({ params }: { params: { shortId: string } }) {
  const { shortId } = params;
  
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

  if (!qr) {
    return notFound();
  }

  // If the tag exists but has no pet yet, redirect to the linking flow
  if (!qr.pet || qr.status === "UNASSIGNED" || qr.status === "PENDING_PRINT") {
    redirect(`/link-qr?tag=${shortId}`);
  }

  const pet = qr.pet;
  const isLost = pet.status === "LOST";

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "2rem 1.5rem" }}>
      
      {/* LOST BANNER */}
      {isLost && (
        <div style={{ backgroundColor: "var(--color-danger)", color: "white", padding: "1rem", textAlign: "center", fontWeight: 800, fontSize: "1.25rem", letterSpacing: "0.1em", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", marginBottom: "2rem" }}>
          <AlertTriangle size={24} />
          REPORTED LOST
        </div>
      )}

      {/* HEADER: Photo and Basic Info */}
      <div style={{ display: "flex", flexDirection: "column", gap: "2rem", backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)", padding: "2rem" }}>
        
        <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", alignItems: "flex-start" }}>
          {pet.photoS3Key ? (
            <div style={{ position: "relative", width: 200, height: 200, backgroundColor: "var(--color-bg)", flexShrink: 0 }}>
              <Image 
                src={pet.photoS3Key} 
                alt={pet.name} 
                fill 
                style={{ objectFit: "cover" }} 
              />
            </div>
          ) : (
            <div style={{ width: 200, height: 200, backgroundColor: "var(--color-bg)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-text-subtle)", flexShrink: 0 }}>
              <PawPrint size={64} />
            </div>
          )}

          <div style={{ flex: 1, minWidth: 250 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <h1 style={{ fontSize: "2.5rem", fontWeight: 900, marginBottom: "0.5rem", lineHeight: 1 }}>{pet.name}</h1>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--color-text-muted)", marginBottom: "1rem", fontWeight: 600 }}>
                  <span style={{ textTransform: "uppercase" }}>{pet.animalType}</span>
                  <span>•</span>
                  <span style={{ textTransform: "uppercase" }}>{pet.gender}</span>
                  {pet.approxAge && (
                    <>
                      <span>•</span>
                      <span>{pet.approxAge}</span>
                    </>
                  )}
                </div>
              </div>
              <button className="btn btn-secondary btn-sm" style={{ padding: "0.5rem" }} title="Share Profile">
                <Share2 size={18} />
              </button>
            </div>

            {pet.usualArea && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--color-text-muted)", marginBottom: "1.5rem" }}>
                <MapPin size={18} />
                <span>Usually wanders near: <strong>{pet.usualArea}</strong></span>
              </div>
            )}
            
            {/* Status Badge */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1rem", backgroundColor: "var(--color-bg)", border: "1px solid var(--color-border)" }}>
              <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", fontWeight: 700, textTransform: "uppercase" }}>Current Status:</span>
              <span className={`badge badge-${pet.status.toLowerCase()}`}>{pet.status}</span>
            </div>
          </div>
        </div>
        
        {/* REPORT FOUND BUTTON */}
        {isLost && (
          <div style={{ marginTop: "1rem" }}>
            <ReportFoundForm petId={pet.id} petName={pet.name} />
          </div>
        )}
      </div>

      {/* GRID: Medical & Owner Info */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem", marginTop: "2rem" }}>
        
        {/* Medical Records */}
        <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)", padding: "2rem" }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <HeartPulse size={20} color="var(--color-primary)" />
            Medical History
          </h2>
          
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <li style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
              <Syringe size={20} color={pet.medicalRecord?.rabiesVaccinated ? "var(--color-success)" : "var(--color-text-subtle)"} />
              <div>
                <div style={{ fontWeight: 600 }}>Rabies Vaccine</div>
                <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                  {pet.medicalRecord?.rabiesVaccinated 
                    ? `Vaccinated ${pet.medicalRecord.rabiesVaccinationDate ? `on ${formatDate(pet.medicalRecord.rabiesVaccinationDate)}` : ""}`
                    : "Not Vaccinated / Unknown"}
                </div>
              </div>
            </li>
            
            <li style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
              <Syringe size={20} color={pet.medicalRecord?.nineInOneVaccinated ? "var(--color-success)" : "var(--color-text-subtle)"} />
              <div>
                <div style={{ fontWeight: 600 }}>9-in-1 Vaccine</div>
                <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                  {pet.medicalRecord?.nineInOneVaccinated 
                    ? `Vaccinated ${pet.medicalRecord.nineInOneDate ? `on ${formatDate(pet.medicalRecord.nineInOneDate)}` : ""}`
                    : "Not Vaccinated / Unknown"}
                </div>
              </div>
            </li>

            <li style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
              <Info size={20} color={pet.medicalRecord?.sterilised ? "var(--color-success)" : "var(--color-text-subtle)"} />
              <div>
                <div style={{ fontWeight: 600 }}>Sterilisation</div>
                <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                  {pet.medicalRecord?.sterilised 
                    ? `Sterilised ${pet.medicalRecord.sterilisationDate ? `on ${formatDate(pet.medicalRecord.sterilisationDate)}` : ""}`
                    : "Not Sterilised / Unknown"}
                </div>
              </div>
            </li>
          </ul>

          {(pet.medicalRecord?.allergies || pet.medicalRecord?.notes) && (
            <div style={{ marginTop: "1.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--color-border)" }}>
              {pet.medicalRecord.allergies && (
                <div style={{ marginBottom: "1rem" }}>
                  <strong style={{ display: "block", fontSize: "0.875rem", marginBottom: "0.25rem" }}>Allergies:</strong>
                  <span style={{ fontSize: "0.9375rem" }}>{pet.medicalRecord.allergies}</span>
                </div>
              )}
              {pet.medicalRecord.notes && (
                <div>
                  <strong style={{ display: "block", fontSize: "0.875rem", marginBottom: "0.25rem" }}>Notes:</strong>
                  <span style={{ fontSize: "0.9375rem" }}>{pet.medicalRecord.notes}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Contact Info */}
        <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)", padding: "2rem" }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <UserCircle size={20} color="var(--color-primary)" />
            Contact Information
          </h2>

          {pet.owner ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.25rem" }}>Pet Parent</div>
                <div style={{ fontWeight: 600, fontSize: "1.125rem" }}>{pet.owner.name}</div>
              </div>
              {pet.owner.phone && isLost && (
                <div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.5rem" }}>Contact Options</div>
                  <div className="flex flex-col gap-3">
                    <a href={`tel:${pet.owner.phone}`} className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold px-4 py-2 rounded-lg transition-colors w-fit">
                      {pet.owner.phone}
                    </a>
                    <a href={`https://wa.me/${pet.owner.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2 rounded-lg transition-colors w-fit">
                      <MessageCircle size={18} />
                      WhatsApp Owner
                    </a>
                  </div>
                </div>
              )}
              {pet.owner.phone && !isLost && (
                <div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.25rem" }}>Phone</div>
                  <div style={{ color: "var(--color-text-muted)", fontStyle: "italic", fontSize: "0.875rem" }}>
                    Hidden for privacy (visible only if reported lost)
                  </div>
                </div>
              )}
            </div>
          ) : pet.organisation ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.25rem" }}>Managed By NGO</div>
                <div style={{ fontWeight: 600, fontSize: "1.125rem" }}>{pet.organisation.name}</div>
              </div>
              {pet.organisation.phone && isLost && (
                <div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.5rem" }}>Contact Options</div>
                  <div className="flex flex-col gap-3">
                    <a href={`tel:${pet.organisation.phone}`} className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold px-4 py-2 rounded-lg transition-colors w-fit">
                      {pet.organisation.phone}
                    </a>
                    <a href={`https://wa.me/${pet.organisation.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2 rounded-lg transition-colors w-fit">
                      <MessageCircle size={18} />
                      WhatsApp NGO
                    </a>
                  </div>
                </div>
              )}
              {pet.organisation.phone && !isLost && (
                <div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.25rem" }}>Helpline</div>
                  <div style={{ color: "var(--color-text-muted)", fontStyle: "italic", fontSize: "0.875rem" }}>
                    Hidden for privacy (visible only if reported lost)
                  </div>
                </div>
              )}
              {pet.organisation.address && (
                <div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.25rem" }}>Address</div>
                  <div style={{ fontWeight: 500, fontSize: "0.9375rem", lineHeight: 1.5 }}>
                    {pet.organisation.address}<br />
                    {pet.organisation.city}, {pet.organisation.state} {pet.organisation.pincode}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ color: "var(--color-text-muted)" }}>Contact information is unavailable.</div>
          )}
        </div>

      </div>
    </div>
  );
}
