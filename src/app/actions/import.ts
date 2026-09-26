"use server";

import { getSession } from "@/lib/auth";
import { db } from "@/lib/prisma";
import * as XLSX from "xlsx";
import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";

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
      const animalType = String(row.Type || row.AnimalType || "DOG").toUpperCase();
      const gender = String(row.Gender || "UNKNOWN").toUpperCase();
      
      const validAnimalTypes = ["DOG", "CAT", "OTHER"];
      const validGenders = ["MALE", "FEMALE", "UNKNOWN"];

      return {
        name: String(row.Name || "Unknown Pet"),
        animalType: validAnimalTypes.includes(animalType) ? (animalType as any) : "OTHER",
        gender: validGenders.includes(gender) ? (gender as any) : "UNKNOWN",
        approxAge: row.Age ? String(row.Age) : null,
        usualArea: row.Area ? String(row.Area) : null,
        status: "ACTIVE" as any,
        publicId: nanoid(12),
        organisationId: session.organisationId,
      };
    });

    // Prisma 7 supports createMany
    const result = await db.pet.createMany({
      data: petsData,
      skipDuplicates: true,
    });

    revalidatePath("/pets");
    revalidatePath("/dashboard");

    return { success: true, count: result.count };
  } catch (error: any) {
    console.error("Bulk import error:", error);
    return { success: false, error: error.message || "Failed to process the import file." };
  }
}
