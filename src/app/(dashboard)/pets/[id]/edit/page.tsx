import { getSession } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import { EditPetForm } from "./EditPetForm";

interface Props { params: Promise<{ id: string }> }

export default async function EditPetPage({ params }: Props) {
  const session = await getSession();
  if (!session) redirect("/auth/login");

  const { id } = await params;

  // Fetch pet with medical record
  const [pet, medicalRecord] = await Promise.all([
    db.pet.findUnique({ where: { id } }),
    db.medicalRecord.findUnique({ where: { petId: id } }),
  ]);

  if (!pet) notFound();

  // Check permissions: only the owner, or NGO staff if the pet has not yet been adopted
  const canEdit = (pet.ownerId !== null && pet.ownerId === session.userId) || (pet.ownerId === null && pet.organisationId === session.organisationId);
  if (!canEdit) {
    redirect("/pets");
  }

  // Formatting dates for input fields (YYYY-MM-DD)
  const toDateString = (d: Date | string | { epochMilliseconds?: number } | null | undefined) => {
    if (!d) return undefined;
    if (typeof d === "object" && "epochMilliseconds" in d && d.epochMilliseconds) {
      return new Date(d.epochMilliseconds).toISOString().split("T")[0];
    }
    return new Date(d as string | Date).toISOString().split("T")[0];
  };

  const initialData = {
    name: pet.name,
    animalType: pet.animalType,
    gender: pet.gender,
    approxAge: pet.approxAge || "",
    usualArea: pet.usualArea || "",
    status: pet.status,
    photoUrl: pet.photoS3Key,
    rabiesVaccinated: medicalRecord?.rabiesVaccinated || false,
    rabiesVaccinationDate: toDateString(medicalRecord?.rabiesVaccinationDate),
    nineInOneVaccinated: medicalRecord?.nineInOneVaccinated || false,
    nineInOneDate: toDateString(medicalRecord?.nineInOneDate),
    sterilised: medicalRecord?.sterilised || false,
    sterilisationDate: toDateString(medicalRecord?.sterilisationDate),
    allergies: medicalRecord?.allergies || "",
    treatments: medicalRecord?.treatments || "",
    notes: medicalRecord?.notes || "",
  };

  return <EditPetForm petId={id} initialData={initialData} />;
}
