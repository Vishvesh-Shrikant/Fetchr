import { requireSuperAdmin } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Activity } from "lucide-react";

export default async function ActivityLogsPage() {
  await requireSuperAdmin();

  // Fetch the latest 100 activity logs
  const logs = await db.activityLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      user: {
        select: {
          name: true,
          email: true,
          role: true,
          userType: true,
        }
      }
    }
  });

  return (
    <div className="p-6 md:p-8 max-w-[1200px] mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
          <Activity size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Activity Logs</h1>
          <p className="text-sm text-gray-500 font-medium">Tracking system-wide actions and updates</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-500 uppercase font-bold text-xs tracking-wider border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {formatDate(log.createdAt)}
                  </td>
                  <td className="px-6 py-4">
                    {log.user ? (
                      <div>
                        <div className="font-semibold text-gray-900">{log.user.name}</div>
                        <div className="text-xs text-gray-500">{log.user.email}</div>
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 px-2 py-0.5 rounded mt-1 inline-block">
                          {log.user.userType.replace("_USER", "")}
                        </span>
                      </div>
                    ) : (
                      <span className="text-gray-400 italic">System / Unknown</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-mono text-xs font-semibold px-2 py-1 bg-indigo-50 text-indigo-700 rounded border border-indigo-100">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <pre className="text-xs bg-gray-50 p-2 rounded text-gray-700 max-w-xs overflow-x-auto">
                      {log.details ? JSON.stringify(log.details, null, 2) : "{}"}
                    </pre>
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500 font-medium">
                    No activity logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
