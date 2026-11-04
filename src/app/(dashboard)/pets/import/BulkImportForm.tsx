"use client";

import { useState } from "react";
import { Upload, FileText, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import * as XLSX from "xlsx";
import { bulkImportPets } from "@/app/actions/import";
import { useRouter } from "next/navigation";

export function BulkImportForm() {
  const [file, setFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<Record<string, unknown>[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    if (e.target.files && e.target.files.length > 0) {
      const selected = e.target.files[0];
      setFile(selected);
      parseExcel(selected);
    }
  };

  const parseExcel = async (f: File) => {
    setIsParsing(true);
    try {
      const data = await f.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array" });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);
      setPreviewData(jsonData);
    } catch {
      setError("Failed to parse Excel file. Please ensure it's a valid .xlsx file.");
    } finally {
      setIsParsing(false);
    }
  };

  const downloadTemplate = (e: React.MouseEvent) => {
    e.stopPropagation();
    const templateData = [
      { Name: "Milo", AnimalType: "DOG", Gender: "MALE", Age: "2 years", Area: "South Extension Park" },
      { Name: "Luna", AnimalType: "CAT", Gender: "FEMALE", Age: "1 year", Area: "Defence Colony" },
      { Name: "Bruno", AnimalType: "DOG", Gender: "MALE", Age: "6 months", Area: "Connaught Place" },
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "PetsTemplate");
    XLSX.writeFile(wb, "fetchr_pet_import_template.xlsx");
  };

  const handleSubmit = async () => {
    if (previewData.length === 0) {
      setError("No data found in the selected file.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append("file", file!);
      
      const result = await bulkImportPets(formData);
      
      if (!result.success) {
        setError(result.error || "An error occurred during import.");
      } else {
        setSuccess(true);
        setTimeout(() => {
          router.push("/pets");
          router.refresh();
        }, 2000);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div style={{ backgroundColor: "var(--color-surface)", padding: "3rem", textAlign: "center", border: "1px solid var(--color-border)" }}>
        <CheckCircle2 size={48} color="var(--color-success)" style={{ margin: "0 auto 1.5rem" }} />
        <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem" }}>Import Successful!</h2>
        <p style={{ color: "var(--color-text-muted)" }}>Successfully imported {previewData.length} pets.</p>
        <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem", marginTop: "1rem" }}>Redirecting to pets list...</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {/* File Upload Zone */}
      <div 
        style={{
          border: "2px dashed var(--color-border-strong)",
          backgroundColor: "var(--color-surface)",
          padding: "3rem 2rem",
          textAlign: "center",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <input 
          type="file" 
          accept=".xlsx, .xls"
          onChange={handleFileChange}
          style={{
            position: "absolute",
            top: 0, left: 0, right: 0, bottom: 0,
            opacity: 0,
            cursor: "pointer"
          }}
          disabled={isSubmitting || isParsing}
        />
        {file ? (
          <>
            <FileText size={40} color="var(--color-primary)" />
            <div>
              <p style={{ fontWeight: 600 }}>{file.name}</p>
              <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => { setFile(null); setPreviewData([]); }}>
              Choose different file
            </button>
          </>
        ) : (
          <>
            <div style={{ width: 64, height: 64, backgroundColor: "var(--color-primary-light)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-primary)" }}>
              <Upload size={28} />
            </div>
            <div>
              <p style={{ fontWeight: 600, fontSize: "1.125rem", marginBottom: "0.25rem" }}>Click or drag file to upload</p>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem" }}>XLSX or XLS files up to 5MB</p>
            </div>
            <button
              type="button"
              onClick={downloadTemplate}
              style={{
                color: "var(--color-primary)",
                fontWeight: 600,
                fontSize: "0.875rem",
                marginTop: "0.5rem",
                background: "none",
                border: "none",
                cursor: "pointer",
                textDecoration: "underline",
                zIndex: 10,
                position: "relative"
              }}
            >
              Download Sample Template (.xlsx)
            </button>
          </>
        )}
      </div>

      {error && (
        <div style={{ backgroundColor: "var(--color-danger-bg)", color: "var(--color-danger)", padding: "1rem", display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", fontWeight: 500 }}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Preview Table */}
      {previewData.length > 0 && (
        <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
          <div style={{ padding: "1.25rem", borderBottom: "1px solid var(--color-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h3 style={{ fontWeight: 700 }}>Data Preview ({previewData.length} records)</h3>
            <button 
              className="btn btn-primary" 
              onClick={handleSubmit}
              disabled={isSubmitting || previewData.length === 0}
            >
              {isSubmitting ? (
                <>
                  <RefreshCw size={18} className="spin" />
                  Importing...
                </>
              ) : (
                "Import Pets"
              )}
            </button>
          </div>
          <div style={{ overflowX: "auto", maxHeight: 400 }}>
            <table className="data-table">
              <thead style={{ position: "sticky", top: 0, backgroundColor: "var(--color-surface)", zIndex: 10 }}>
                <tr>
                  {Object.keys(previewData[0] || {}).map((key) => (
                    <th key={key} style={{ whiteSpace: "nowrap" }}>{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewData.slice(0, 10).map((row, idx) => (
                  <tr key={idx}>
                    {Object.values(row).map((val: unknown, vIdx) => (
                      <td key={vIdx} style={{ whiteSpace: "nowrap" }}>{String(val)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {previewData.length > 10 && (
              <div style={{ padding: "1rem", textAlign: "center", color: "var(--color-text-muted)", fontSize: "0.875rem", borderTop: "1px solid var(--color-border)" }}>
                Showing first 10 records...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
