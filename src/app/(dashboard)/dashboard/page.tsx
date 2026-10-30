import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import type { Metadata } from "next";
import { PetParentDashboard, type DashboardPet, type VaccineItem } from "./PetParentDashboard";
import {
  NgoPortal,
  type RosterPet,
  type HandoffEntry,
  type Stage,
  type VaxFlag,
} from "./NgoPortal";

export const metadata: Metadata = {
  title: "Dashboard",
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** Days until `last + intervalDays`. Negative = overdue. null if no dated record. */
function daysUntilDue(last: Date | null | undefined, intervalDays: number): number | null {
  if (!last) return null;
  const due = last.getTime() + intervalDays * DAY_MS;
  return Math.ceil((due - Date.now()) / DAY_MS);
}

/* ───────────────────────── Pet Parent data ───────────────────────── */

async function getPetParentPets(userId: string): Promise<DashboardPet[]> {
  const pets = await db.pet.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
    take: 12,
    select: {
      id: true,
      name: true,
      animalType: true,
      status: true,
      photoS3Key: true,
      publicId: true,
      approxAge: true,
      createdAt: true,
      medicalRecord: {
        select: {
          rabiesVaccinated: true,
          rabiesVaccinationDate: true,
          nineInOneVaccinated: true,
          nineInOneDate: true,
        },
      },
      qrCode: { select: { shortId: true, status: true } },
      finderReports: { select: { createdAt: true }, orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return pets.map((p) => {
    const m = p.medicalRecord;
    const vaccines: VaccineItem[] = [
      { key: "rabies", label: "Rabies", daysLeft: m?.rabiesVaccinated ? daysUntilDue(m.rabiesVaccinationDate, 365) : null },
      { key: "dhpp", label: "DHPP (9-in-1)", daysLeft: m?.nineInOneVaccinated ? daysUntilDue(m.nineInOneDate, 365) : null },
      // Schema has no structured deworming date (only free-text `treatments`), so this shows "No record".
      { key: "deworming", label: "Deworming", daysLeft: null },
    ];
    return {
      id: p.id,
      name: p.name,
      animalType: p.animalType,
      status: p.status,
      photoS3Key: p.photoS3Key,
      publicId: p.publicId,
      approxAge: p.approxAge,
      createdAtLabel: formatDate(p.createdAt),
      vaccines,
      qr: p.qrCode ? { shortId: p.qrCode.shortId, status: p.qrCode.status } : null,
      lastScanLabel: p.finderReports[0] ? formatDate(p.finderReports[0].createdAt) : null,
    };
  });
}

/* ───────────────────────── NGO / Shelter data ───────────────────────── */

const ROSTER_LIMIT = 100;

async function getNgoData(organisationId: string) {
  const [org, pets, totalPets, tagsLinked, handoffLogs, handoffCount] = await Promise.all([
    db.organisation.findUnique({ where: { id: organisationId }, select: { name: true } }),
    db.pet.findMany({
      where: { organisationId },
      orderBy: { createdAt: "desc" },
      take: ROSTER_LIMIT,
      select: {
        id: true,
        name: true,
        animalType: true,
        gender: true,
        status: true,
        photoS3Key: true,
        publicId: true,
        createdAt: true,
        medicalRecord: {
          select: {
            rabiesVaccinated: true,
            rabiesVaccinationDate: true,
            nineInOneVaccinated: true,
            nineInOneDate: true,
            sterilised: true,
          },
        },
        qrCode: { select: { shortId: true } },
      },
    }),
    db.pet.count({ where: { organisationId } }),
    db.qrCode.count({ where: { pet: { organisationId } } }),
    db.activityLog.findMany({
      where: { action: "ADOPTION_HANDOFF", user: { organisationId } },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { id: true, details: true, createdAt: true },
    }),
    db.activityLog.count({ where: { action: "ADOPTION_HANDOFF", user: { organisationId } } }),
  ]);

  let vaccinesDue = 0;

  const roster: RosterPet[] = pets.map((p) => {
    const m = p.medicalRecord;

    // Stage is derived from existing data (there is no stage column yet):
    //  Adopted   -> status ADOPTED / TRANSFERRED
    //  Intake    -> no medical record yet
    //  Ready     -> rabies + 9-in-1 + sterilisation all done
    //  Treatment -> everything else
    let stage: Stage;
    if (p.status === "ADOPTED" || p.status === "TRANSFERRED") stage = "ADOPTED";
    else if (!m) stage = "INTAKE";
    else if (m.rabiesVaccinated && m.nineInOneVaccinated && m.sterilised) stage = "READY";
    else stage = "TREATMENT";

    const rabies = m?.rabiesVaccinated ? daysUntilDue(m.rabiesVaccinationDate, 365) : null;
    const dhpp = m?.nineInOneVaccinated ? daysUntilDue(m.nineInOneDate, 365) : null;
    const dated = [rabies, dhpp].filter((d): d is number => d !== null);

    let vax: VaxFlag = "none";
    if (dated.length) {
      const worst = Math.min(...dated);
      vax = worst < 0 ? "overdue" : worst <= 30 ? "soon" : "ok";
    }
    if (stage !== "ADOPTED" && (vax === "overdue" || vax === "soon")) vaccinesDue++;

    return {
      id: p.id,
      name: p.name,
      animalType: p.animalType,
      gender: p.gender,
      status: p.status,
      stage,
      photoS3Key: p.photoS3Key,
      publicId: p.publicId,
      createdAtLabel: formatDate(p.createdAt),
      vax,
      tagShortId: p.qrCode?.shortId ?? null,
    };
  });

  const handoffs: HandoffEntry[] = handoffLogs.map((l) => {
    const d = (l.details ?? {}) as { petName?: string; toEmail?: string; qrShortId?: string | null };
    return {
      id: l.id,
      petName: d.petName ?? "Pet",
      toEmail: d.toEmail ?? "—",
      dateLabel: formatDate(l.createdAt),
      qrShortId: d.qrShortId ?? null,
    };
  });

  const heldAdopted = roster.filter((p) => p.stage === "ADOPTED").length;

  return {
    orgName: org?.name ?? "Your Organisation",
    roster,
    totalPets,
    handoffs,
    kpis: {
      activeRescues: roster.filter((p) => p.stage !== "ADOPTED" && (p.status === "ACTIVE" || p.status === "LOST")).length,
      tagsLinked,
      petsWithoutTag: Math.max(0, totalPets - tagsLinked),
      vaccinesDue,
      adoptions: handoffCount + heldAdopted,
    },
  };
}

/* ───────────────────────── Shared stats (pet parents) ───────────────────────── */

async function getParentStats(userId: string) {
  const [total, active, lost] = await Promise.all([
    db.pet.count({ where: { ownerId: userId } }),
    db.pet.count({ where: { ownerId: userId, status: "ACTIVE" } }),
    db.pet.count({ where: { ownerId: userId, status: "LOST" } }),
  ]);
  return { total, active, lost, inactive: Math.max(0, total - active - lost) };
}

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/auth/login");

  // ── V2: NGO / Shelter portal ──
  if (session.userType === "ORGANISATION_USER") {
    if (!session.organisationId) redirect("/organisation");
    const ngo = await getNgoData(session.organisationId);
    return (
      <NgoPortal
        orgName={ngo.orgName}
        kpis={ngo.kpis}
        pets={ngo.roster}
        totalPets={ngo.totalPets}
        handoffs={ngo.handoffs}
      />
    );
  }

  // ── V2: Pet Parent dashboard (dark mode) ──
  const [pets, user, stats] = await Promise.all([
    getPetParentPets(session.userId),
    db.user.findUnique({ where: { id: session.userId }, select: { name: true } }),
    getParentStats(session.userId),
  ]);
  return (
    <PetParentDashboard
      userName={user?.name ?? "there"}
      pets={pets}
      stats={stats}
      appUrl={process.env.PUBLIC_APP_URL || "http://localhost:3000"}
    />
  );
}
