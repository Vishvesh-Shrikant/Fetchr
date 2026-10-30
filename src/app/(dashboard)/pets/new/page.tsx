"use client";

import { useActionState } from "react";
import { createPetAction } from "@/app/actions/pets";
import Link from "next/link";
import { ArrowLeft, Save, UploadCloud } from "lucide-react";
import { useState } from "react";

const initialState = { success: false, error: "" };

export default function NewPetPage() {
  const [state, formAction, isPending] = useActionState(createPetAction, initialState);
  const [hasRabies, setHasRabies] = useState(false);
  const [hasNineInOne, setHasNineInOne] = useState(false);
  const [isSterilised, setIsSterilised] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreview(url);
    } else {
      setPreview(null);
    }
  };

  return (
    <>
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link href="/pets" className="btn btn-ghost btn-sm btn-icon" id="new-pet-back" aria-label="Back">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>Add a Pet</h1>
            <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
              Register a new pet to your account.
            </p>
          </div>
        </div>
      </div>

      <div style={{ padding: "2rem", maxWidth: 800 }}>
        <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
          
          {/* Basic Info */}
          <section>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "1.5rem", borderBottom: "1px solid var(--color-border)", paddingBottom: "0.5rem" }}>
              Basic Information
            </h2>
            <div className="form-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label htmlFor="name" className="form-label">Pet Name *</label>
                <input type="text" id="name" name="name" className="form-input" required placeholder="e.g. Bella" />
              </div>

              <div className="form-group">
                <label htmlFor="animalType" className="form-label">Type</label>
                <select id="animalType" name="animalType" className="form-select">
                  <option value="DOG">Dog</option>
                  <option value="CAT">Cat</option>
                  <option value="BIRD">Bird</option>
                  <option value="RABBIT">Rabbit</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="gender" className="form-label">Gender</label>
                <select id="gender" name="gender" className="form-select">
                  <option value="UNKNOWN">Unknown</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="approxAge" className="form-label">Approximate Age</label>
                <input type="text" id="approxAge" name="approxAge" className="form-input" placeholder="e.g. 2 years" />
              </div>

              <div className="form-group">
                <label htmlFor="usualArea" className="form-label">Usual Area (if applicable)</label>
                <input type="text" id="usualArea" name="usualArea" className="form-input" placeholder="e.g. Indiranagar Park" />
              </div>
            </div>
          </section>

          {/* Photo */}
          <section>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "1.5rem", borderBottom: "1px solid var(--color-border)", paddingBottom: "0.5rem" }}>
              Photo
            </h2>
            <div
              style={{
                border: "2px dashed var(--color-border-strong)",
                padding: "2rem",
                textAlign: "center",
                backgroundColor: "var(--color-surface)",
                cursor: "pointer",
                position: "relative"
              }}
              onClick={() => document.getElementById("photo")?.click()}
            >
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Preview" style={{ maxWidth: 200, margin: "0 auto", objectFit: "cover", aspectRatio: "1" }} />
              ) : (
                <>
                  <UploadCloud size={32} color="var(--color-text-subtle)" style={{ margin: "0 auto 1rem" }} />
                  <p style={{ fontWeight: 500 }}>Click to upload a photo</p>
                  <p style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>JPG, PNG, WebP up to 5MB</p>
                </>
              )}
              <input type="file" id="photo" name="photo" accept="image/*" style={{ display: "none" }} onChange={handlePhotoChange} />
            </div>
          </section>

          {/* Medical History */}
          <section>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "1.5rem", borderBottom: "1px solid var(--color-border)", paddingBottom: "0.5rem" }}>
              Medical History
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              
              <div style={{ padding: "1.25rem", border: "1px solid var(--color-border)", backgroundColor: "var(--color-surface)" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontWeight: 600, cursor: "pointer" }}>
                  <input type="checkbox" name="rabiesVaccinated" checked={hasRabies} onChange={(e) => setHasRabies(e.target.checked)} style={{ width: 18, height: 18 }} />
                  Rabies Vaccinated
                </label>
                {hasRabies && (
                  <div style={{ marginTop: "1rem", marginLeft: "2rem" }}>
                    <label className="form-label">Vaccination Date</label>
                    <input type="date" name="rabiesVaccinationDate" className="form-input" style={{ maxWidth: 200 }} />
                  </div>
                )}
              </div>

              <div style={{ padding: "1.25rem", border: "1px solid var(--color-border)", backgroundColor: "var(--color-surface)" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontWeight: 600, cursor: "pointer" }}>
                  <input type="checkbox" name="nineInOneVaccinated" checked={hasNineInOne} onChange={(e) => setHasNineInOne(e.target.checked)} style={{ width: 18, height: 18 }} />
                  9-in-1 Vaccinated
                </label>
                {hasNineInOne && (
                  <div style={{ marginTop: "1rem", marginLeft: "2rem" }}>
                    <label className="form-label">Vaccination Date</label>
                    <input type="date" name="nineInOneDate" className="form-input" style={{ maxWidth: 200 }} />
                  </div>
                )}
              </div>

              <div style={{ padding: "1.25rem", border: "1px solid var(--color-border)", backgroundColor: "var(--color-surface)" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontWeight: 600, cursor: "pointer" }}>
                  <input type="checkbox" name="sterilised" checked={isSterilised} onChange={(e) => setIsSterilised(e.target.checked)} style={{ width: 18, height: 18 }} />
                  Sterilised / Neutered
                </label>
                {isSterilised && (
                  <div style={{ marginTop: "1rem", marginLeft: "2rem" }}>
                    <label className="form-label">Procedure Date</label>
                    <input type="date" name="sterilisationDate" className="form-input" style={{ maxWidth: 200 }} />
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="pet-allergies" className="form-label">Known Allergies</label>
                <input id="pet-allergies" type="text" name="allergies" placeholder="e.g. Pollen, Chicken, Dust mites" className="form-input" />
              </div>

              <div className="form-group">
                <label htmlFor="pet-treatments" className="form-label">Ongoing Treatments / Medications</label>
                <input id="pet-treatments" type="text" name="treatments" placeholder="e.g. Daily insulin, Monthly flea medication" className="form-input" />
              </div>

              <div className="form-group">
                <label htmlFor="pet-notes" className="form-label">Medical &amp; Behaviour Notes</label>
                <textarea id="pet-notes" name="notes" rows={3} placeholder="e.g. Friendly with kids, shy around loud noises, needs medication daily." className="form-input" style={{ height: "auto", padding: "0.75rem" }} />
              </div>

            </div>
          </section>

          {state?.error && (
            <div style={{ padding: "1rem", backgroundColor: "var(--color-danger-bg)", color: "var(--color-danger)", fontWeight: 500, fontSize: "0.875rem" }}>
              {state.error}
            </div>
          )}

          <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: "1.5rem", display: "flex", justifyContent: "flex-end", gap: "1rem" }}>
            <Link href="/pets" className="btn btn-secondary">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={isPending}>
              {isPending ? "Saving..." : <><Save size={16} /> Save Pet</>}
            </button>
          </div>

        </form>
      </div>
    </>
  );
}
