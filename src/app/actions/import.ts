"use server";

import { getSession } from "@/lib/auth";
import { db } from "@/lib/prisma";
import type { AnimalType, PetGender, PetStatus, QrStatus } from "@prisma/client";
import * as XLSX from "xlsx";
import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";
import { generateBrandedQrSvg } from "@/lib/qr-card";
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
    const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);

    if (jsonData.length === 0) {
      return { success: false, error: "File is empty or invalid format." };
    }

    if (jsonData.length > 500) {
      return { success: false, error: "Maximum 500 pets can be imported at once." };
    }

    const petsData = jsonData.map((row) => {
      // Map row keys to our schema. Ensure you handle missing fields
      const gender = String(row.Gender || "UNKNOWN").toUpperCase();
      const validGenders = ["MALE", "FEMALE", "UNKNOWN"];
      const rawType = String(row.AnimalType || row.Type || "DOG").toUpperCase();
      const validTypes = ["DOG", "CAT", "OTHER"];

      return {
        id: nanoid(),
        name: String(row.Name || "Unknown Pet"),
        animalType: (validTypes.includes(rawType) ? rawType : "DOG") as AnimalType,
        gender: (validGenders.includes(gender) ? gender : "UNKNOWN") as PetGender,
        approxAge: row.Age ? String(row.Age) : null,
        usualArea: row.Area ? String(row.Area) : null,
        status: "ACTIVE" as PetStatus,
        publicId: nanoid(12),
        organisationId: session.organisationId,
      };
    });

    const qrsData: {
      petId: string;
      shortId: string;
      code: string;
      passcode: string;
      s3Key: string;
      status: QrStatus;
    }[] = [];
    for (const pet of petsData) {
      const shortId = nanoid(6).toUpperCase();
      const code = nanoid();
      const passcode = nanoid(6).toUpperCase();

      const baseUrl = process.env.PUBLIC_APP_URL || "http://localhost:3000";
      const svg = await generateBrandedQrSvg(shortId, baseUrl);
      
      const s3Key = `qrcodes/${shortId}.svg`;
      const buffer = Buffer.from(svg);
      const s3Url = await uploadToS3(s3Key, buffer, "image/svg+xml");

      qrsData.push({
        petId: pet.id,
        shortId,
        code,
        passcode,
        s3Key: s3Url,
        status: "ACTIVE" as QrStatus,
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
  } catch (error: unknown) {
    console.error("Bulk import error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to process the import file.",
    };
  }
}
