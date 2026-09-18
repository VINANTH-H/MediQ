import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAdminStats,
  fetchPendingDoctors,
  rejectDoctor,
  approveDoctor,
} from "../../Slices/adminSlice";

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { stats, pendingDoctors, loading } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchAdminStats());
    dispatch(fetchPendingDoctors());
  }, [dispatch]);


  if (loading && !stats) {
    return (
      <div className="flex flex-col items-center justify-center h-80">
        <div className="w-10 h-10 border-4 border-violet-100 border-t-violet-700 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 font-medium text-sm">Loading admin dashboard...</p>
      </div>
    );
  }

  const kpiCards = [
    {
      label: "Total Registered Patients",
      value: stats?.totalPatients || 0,
      icon: "👥",
      subtext: "Active user accounts",
      color: "text-violet-700 dark:text-violet-400",
      bg: "bg-violet-50 dark:bg-violet-950/60",
    },
    {
      label: "Verified Doctors",
      value: stats?.totalVerifiedDoctors || 0,
      icon: "👨‍⚕️",
      subtext: "Approved practitioners",
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-950/60",
    },
    {
      label: "Total Consultations Booked",
      value: stats?.totalAppointments || 0,
      icon: "📅",
      subtext: "Platform appointments",
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-950/60",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Platform Overview</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Real-time metrics, platform usage stats, and pending doctor verification requests.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {kpiCards.map(({ label, value, icon, subtext, color, bg }) => (
          <div
            key={label}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-xs hover:shadow-sm transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                {label}
              </span>
              <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center text-lg`}>
                {icon}
              </div>
            </div>
            <p className={`text-3xl font-black mt-3 ${color}`}>{value}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{subtext}</p>
          </div>
        ))}
      </div>

      {/* Pending Approvals Section */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xs overflow-hidden">
        {/* Table Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Pending Doctor Approvals</h2>
              {pendingDoctors.length > 0 && (
                <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-bold px-2.5 py-0.5 rounded-full">
                  {pendingDoctors.length} Pending
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Review credential submissions before doctors can accept patient consultations.
            </p>
          </div>
        </div>

        {/* Content */}
        {pendingDoctors.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3 text-xl">
              ✓
            </div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">All caught up!</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
              There are no pending doctor registration requests at the moment. All practitioners are verified.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/70 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Doctor Details</th>
                  <th className="py-3.5 px-6">Specialization</th>
                  <th className="py-3.5 px-6">Affiliated Hospital / Clinic</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {pendingDoctors.map((doc) => (
                  <tr key={doc._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 font-bold flex items-center justify-center text-sm">
                          {doc.name?.charAt(0) || "D"}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{doc.name}</p>
                          <p className="text-xs text-gray-400 dark:text-gray-500">{doc.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-100 dark:border-violet-900">
                        {doc.specialization || "General"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-300">
                      {doc.hospital || "Not specified"}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => dispatch(approveDoctor(doc._id))}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs px-3.5 py-1.5 rounded-lg shadow-xs transition flex items-center gap-1"
                        >
                          <span>✓</span> Approve
                        </button>
                        <button
                          onClick={() => dispatch(rejectDoctor(doc._id))}
                          className="bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 font-medium text-xs px-3.5 py-1.5 rounded-lg transition flex items-center gap-1"
                        >
                          <span>✕</span> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;


