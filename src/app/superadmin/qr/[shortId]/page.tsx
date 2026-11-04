import { db } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { QrCode, ArrowLeft, Info, CheckCircle2, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { PasscodeEditor } from "./PasscodeEditor";

export default async function QRDetailsPage({ params }: { params: Promise<{ shortId: string }> }) {
  const { shortId } = await params;

  const qr = await db.qrCode.findUnique({
    where: { shortId },
    include: {
      pet: {
        include: {
          owner: true,
          organisation: true,
        },
      },
    },
  });

  if (!qr) {
    notFound();
  }

  const { pet } = qr;

  return (
    <div className="p-6 md:p-8 max-w-[1200px] mx-auto">
      <div className="mb-8">
        <Link href="/superadmin" className="text-gray-500 hover:text-gray-900 inline-flex items-center gap-2 mb-4 font-medium transition-colors">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <div className="flex items-center gap-3">
          <QrCode size={32} className="text-[#fb5e29]" />
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">QR Tag Details: {qr.shortId}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* QR Core Info */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Info size={20} className="text-blue-500" /> Core Information
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between border-b pb-4">
              <span className="text-gray-500 font-medium">Short ID</span>
              <span className="font-bold text-gray-900">{qr.shortId}</span>
            </div>
            <div className="flex justify-between items-center border-b pb-4">
              <span className="text-gray-500 font-medium">Passcode</span>
              <PasscodeEditor
                qrId={qr.id}
                initialPasscode={qr.passcode}
                isAssigned={qr.petId !== null || qr.status === "ACTIVE"}
              />
            </div>
            <div className="flex justify-between border-b pb-4">
              <span className="text-gray-500 font-medium">Status</span>
              <span className={`badge badge-${qr.status.toLowerCase()}`}>{qr.status}</span>
            </div>
            <div className="flex justify-between border-b pb-4">
              <span className="text-gray-500 font-medium">Created On</span>
              <span className="text-gray-900">{formatDate(qr.createdAt)}</span>
            </div>
            <div className="flex justify-between pb-2">
              <span className="text-gray-500 font-medium">QR Link</span>
              <a href={`/tag/${qr.shortId}`} target="_blank" rel="noreferrer" className="text-[#fb5e29] hover:underline font-semibold">
                Visit Tag URL
              </a>
            </div>
          </div>
        </div>

        {/* Linked Pet & Owner Info */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            {pet ? <CheckCircle2 size={20} className="text-green-500" /> : <ShieldAlert size={20} className="text-orange-500" />}
            {pet ? "Linked Pet & Owner" : "Unassigned"}
          </h2>
          
          {pet ? (
            <div className="space-y-6">
              {/* Pet Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Pet Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Name</div>
                    <div className="font-semibold">{pet.name}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Animal Type</div>
                    <div className="font-semibold capitalize">{pet.animalType.toLowerCase()}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Gender</div>
                    <div className="font-semibold">{pet.gender}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Status</div>
                    <span className={`badge badge-${pet.status.toLowerCase()}`}>{pet.status}</span>
                  </div>
                </div>
              </div>

              {/* Owner Info */}
              {(pet.owner || pet.organisation) && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
                    {pet.owner ? "Pet Parent Info" : "Organisation Info"}
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-500 text-sm">Name</span>
                      <span className="font-medium text-sm">{pet.owner ? pet.owner.name : pet.organisation?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 text-sm">Email</span>
                      <span className="font-medium text-sm">{pet.owner ? pet.owner.email : pet.organisation?.email}</span>
                    </div>
                    {(pet.owner?.phone || pet.organisation?.phone) && (
                      <div className="flex justify-between">
                        <span className="text-gray-500 text-sm">Phone</span>
                        <span className="font-medium text-sm">{pet.owner?.phone || pet.organisation?.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 font-medium">This QR tag has not been assigned to a pet yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
