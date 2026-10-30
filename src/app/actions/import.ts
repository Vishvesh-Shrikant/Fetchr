"use server";

import { getSession } from "@/lib/auth";
import { db } from "@/lib/prisma";
import * as XLSX from "xlsx";
import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";
import QRCode from "qrcode";
import { uploadToS3 } from "@/lib/s3";

export async function bulkImportPets(formData: FormData) {
  const session = await getSession();
  if (!session) {
    return { success: false, error: "Not authenticated" };
  }

  if (session.userType !== "ORGANISATION_USER" || !session.organisationId) {
    return { success: false, error: "Only organisations can perform bulk imports." };
  }

  const file = formData.get("file") as File;
  if (!file) {
    return { success: false, error: "No file provided" };
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: "array" });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    
    // Convert to JSON
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    if (jsonData.length === 0) {
      return { success: false, error: "File is empty or invalid format." };
    }

    if (jsonData.length > 500) {
      return { success: false, error: "Maximum 500 pets can be imported at once." };
    }

    const petsData = jsonData.map((row: any) => {
      // Map row keys to our schema. Ensure you handle missing fields
      const gender = String(row.Gender || "UNKNOWN").toUpperCase();
      const validGenders = ["MALE", "FEMALE", "UNKNOWN"];
      const rawType = String(row.AnimalType || row.Type || "DOG").toUpperCase();
      const validTypes = ["DOG", "CAT", "OTHER"];

      return {
        id: nanoid(),
        name: String(row.Name || "Unknown Pet"),
        animalType: validTypes.includes(rawType) ? (rawType as any) : "DOG",
        gender: validGenders.includes(gender) ? (gender as any) : "UNKNOWN",
        approxAge: row.Age ? String(row.Age) : null,
        usualArea: row.Area ? String(row.Area) : null,
        status: "ACTIVE" as any,
        publicId: nanoid(12),
        organisationId: session.organisationId,
      };
    });

    const qrsData: any[] = [];
    for (const pet of petsData) {
      const shortId = nanoid(6).toUpperCase();
      const code = nanoid();
      const passcode = nanoid(6).toUpperCase();

      const url = `${process.env.PUBLIC_APP_URL || "http://localhost:3000"}/tag/${shortId}`;
      let svg = await QRCode.toString(url, { type: "svg", margin: 2 });
      
      let svgWidth = 37;
      let svgHeight = 37;
      svg = svg.replace(/viewBox="0 0 (\d+) (\d+)"/, (match, w, h) => {
        svgWidth = parseInt(w);
        svgHeight = parseInt(h);
        const newH = svgHeight + 8;
        return `viewBox="0 0 ${w} ${newH}"`;
      });
      svg = svg.replace(/(<svg[^>]*>)/i, `$1<rect width="100%" height="100%" fill="#ffffff"/>`);
      svg = svg.replace("</svg>", `<text x="50%" y="95%" dominant-baseline="middle" text-anchor="middle" font-family="monospace, sans-serif" font-size="4.5" font-weight="bold" fill="#000000">${shortId}</text></svg>`);
      
      const s3Key = `qrcodes/${shortId}.svg`;
      const buffer = Buffer.from(svg);
      const s3Url = await uploadToS3(s3Key, buffer, "image/svg+xml");

      qrsData.push({
        petId: pet.id,
        shortId,
        code,
        passcode,
        s3Key: s3Url,
        status: "PENDING_PRINT" as any,
      });
    }

    const result = await db.$transaction(async (tx) => {
      const petsResult = await tx.pet.createMany({
        data: petsData,
        skipDuplicates: true,
      });

      await tx.qrCode.createMany({
        data: qrsData,
        skipDuplicates: true,
      });

      return petsResult;
    });

    revalidatePath("/pets");
    revalidatePath("/dashboard");

    return { success: true, count: result.count };
  } catch (error: any) {
    console.error("Bulk import error:", error);
    return { success: false, error: error.message || "Failed to process the import file." };
  }
}
