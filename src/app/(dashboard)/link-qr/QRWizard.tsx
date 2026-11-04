"use client";

import { useActionState, useState, useTransition } from "react";
import { validateQRAction, assignQRToPetAction, type QRLinkResult } from "@/app/actions/qr";
import Link from "next/link";
import { QrCode, ArrowRight, CheckCircle2, PawPrint } from "lucide-react";
import { useRouter } from "next/navigation";

interface PetOption {
  id: string;
  name: string;
  photoS3Key: string | null;
}

interface QRWizardProps {
  pets: PetOption[];
  initialTag?: string;
}

const initialValidateState: QRLinkResult = { success: false, error: "" };

export function QRWizard({ pets, initialTag }: QRWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [qrId, setQrId] = useState<string | null>(null);
  const [isAssigning, startAssigning] = useTransition();
  const [assignError, setAssignError] = useState<string | null>(null);

  const [validateState, validateAction, isValidating] = useActionState(
    async (prev: QRLinkResult | null, formData: FormData) => {
      const res = await validateQRAction(prev, formData);
      if (res.success && res.qrId) {
        setQrId(res.qrId);
        setStep(2);
      }
      return res;
    },
    initialValidateState
  );

  const handleAssign = (petId: string) => {
    if (!qrId) return;
    startAssigning(async () => {
      const res = await assignQRToPetAction(qrId, petId);
      if (!res.success) {
        setAssignError(res.error || "Failed to link QR tag.");
      } else {
        router.push(`/pets/${petId}`);
      }
    });
  };

  return (
    <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)", overflow: "hidden" }}>
      
      {/* Stepper Header */}
      <div style={{ display: "flex", borderBottom: "1px solid var(--color-border)", backgroundColor: "var(--color-bg)" }}>
        <div style={{ flex: 1, padding: "1rem 1.5rem", display: "flex", alignItems: "center", gap: "0.75rem", opacity: step === 1 ? 1 : 0.5, borderRight: "1px solid var(--color-border)" }}>
          <div style={{ width: 28, height: 28, backgroundColor: step === 1 ? "var(--color-primary)" : "var(--color-border-strong)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.875rem" }}>
            1
          </div>
          <span style={{ fontWeight: 600, fontSize: "0.9375rem" }}>Validate Tag</span>
        </div>
        <div style={{ flex: 1, padding: "1rem 1.5rem", display: "flex", alignItems: "center", gap: "0.75rem", opacity: step === 2 ? 1 : 0.5 }}>
          <div style={{ width: 28, height: 28, backgroundColor: step === 2 ? "var(--color-primary)" : "var(--color-border-strong)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.875rem" }}>
            2
          </div>
          <span style={{ fontWeight: 600, fontSize: "0.9375rem" }}>Assign to Pet</span>
        </div>
      </div>

      {/* Step 1: Validate */}
      {step === 1 && (
        <form action={validateAction} style={{ padding: "2rem" }}>
          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            <QrCode size={48} color="var(--color-primary)" style={{ margin: "0 auto 1rem" }} />
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem" }}>Enter QR Details</h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.9375rem" }}>
              Find the 6-character Short ID and 8-character Passcode on your physical Fetchr tag.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", maxWidth: 400, margin: "0 auto" }}>
            {initialTag ? (
              <div className="form-group" style={{ textAlign: "center", marginBottom: "1rem" }}>
                <span style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.05em" }}>Linking Tag</span>
                <div style={{ fontSize: "1.5rem", fontWeight: 900, fontFamily: "monospace", letterSpacing: "0.2em" }}>{initialTag}</div>
                <input type="hidden" name="shortId" value={initialTag} />
              </div>
            ) : (
              <div className="form-group">
                <label htmlFor="shortId" className="form-label">Short ID</label>
                <input type="text" id="shortId" name="shortId" className="form-input mono" placeholder="e.g. A1B2C3" maxLength={6} required style={{ textTransform: "uppercase", fontSize: "1.25rem", textAlign: "center", letterSpacing: "0.2em" }} />
              </div>
            )}
            
            <div className="form-group">
              <label htmlFor="passcode" className="form-label">Passcode</label>
              <input type="text" id="passcode" name="passcode" className="form-input mono" placeholder="Enter tag password / passcode" maxLength={64} required style={{ fontSize: "1.25rem", textAlign: "center", letterSpacing: "0.15em" }} />
            </div>

            {validateState.error && (
              <div style={{ padding: "0.75rem", backgroundColor: "var(--color-danger-bg)", color: "var(--color-danger)", fontSize: "0.875rem", fontWeight: 500, textAlign: "center" }}>
                {validateState.error}
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ marginTop: "1rem", justifyContent: "center", padding: "1rem" }} disabled={isValidating}>
              {isValidating ? "Verifying..." : <>Verify Tag <ArrowRight size={16} /></>}
            </button>
          </div>
        </form>
      )}

      {/* Step 2: Assign */}
      {step === 2 && (
        <div style={{ padding: "2rem" }}>
          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            <CheckCircle2 size={48} color="var(--color-success)" style={{ margin: "0 auto 1rem" }} />
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem" }}>Tag Verified!</h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.9375rem" }}>
              Which pet would you like to link this tag to?
            </p>
          </div>

          {assignError && (
            <div style={{ padding: "0.75rem", backgroundColor: "var(--color-danger-bg)", color: "var(--color-danger)", fontSize: "0.875rem", fontWeight: 500, marginBottom: "1.5rem", textAlign: "center" }}>
              {assignError}
            </div>
          )}

          {pets.length === 0 ? (
            <div style={{ textAlign: "center", padding: "2rem", border: "1px dashed var(--color-border-strong)" }}>
              <p style={{ marginBottom: "1rem", color: "var(--color-text-muted)" }}>You don&apos;t have any pets yet.</p>
              <Link href="/pets/new" className="btn btn-primary">
                Add a Pet First
              </Link>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "1rem" }}>
              {pets.map((pet) => (
                <div key={pet.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem", border: "1px solid var(--color-border)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div className="avatar" style={{ width: "3rem", height: "3rem" }}>
                      {pet.photoS3Key ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={pet.photoS3Key} alt={pet.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <PawPrint size={24} color="var(--color-text-subtle)" />
                      )}
                    </div>
                    <span style={{ fontWeight: 600, fontSize: "1.125rem" }}>{pet.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAssign(pet.id)}
                    disabled={isAssigning}
                    className="btn btn-primary btn-sm"
                  >
                    Link to {pet.name}
                  </button>
                </div>
              ))}
              
              <div style={{ marginTop: "1rem", textAlign: "center", paddingTop: "1rem", borderTop: "1px solid var(--color-border)" }}>
                <Link href="/pets/new" style={{ color: "var(--color-primary)", fontWeight: 600, fontSize: "0.9375rem", textDecoration: "none" }}>
                  + Or add a new pet
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
