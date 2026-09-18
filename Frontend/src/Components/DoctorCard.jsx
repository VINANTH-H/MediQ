import { useDispatch, useSelector } from "react-redux";
import { proceedWithDoctor } from "../Slices/chatSlice";

export default function DoctorCard({ doctor }) {
  const dispatch = useDispatch();
  const proceedLoading = useSelector((state) => state.chat.proceedLoading);

  const handleProceed = () => {
    dispatch(proceedWithDoctor(doctor.id || doctor._id));
  };

  const docName = doctor.name?.startsWith("Dr.") ? doctor.name : `Dr. ${doctor.name}`;

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between h-full min-w-[280px] max-w-[320px] shrink-0">
      <div>
        {/* Header: Avatar, Name & Specialization */}
        <div className="flex items-start gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400 text-xl font-bold flex items-center justify-center shrink-0">
            {doctor.name ? doctor.name.charAt(0).toUpperCase() : "👨‍⚕️"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <h4 className="text-base font-bold text-gray-900 dark:text-white truncate">{docName}</h4>
            </div>
            <span className="inline-block text-xs font-semibold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/50 px-2 py-0.5 rounded-md mt-0.5">
              {doctor.specialization}
            </span>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-2 text-xs text-gray-600 dark:text-gray-400 mb-5 border-t border-gray-100 dark:border-gray-800 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 dark:text-gray-500">🏥 Clinic/Hospital</span>
            <span className="font-semibold text-gray-800 dark:text-gray-200 truncate max-w-[150px]">
              {doctor.hospital || "Main Clinic"}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-gray-400 dark:text-gray-500">💼 Experience</span>
            <span className="font-semibold text-gray-800 dark:text-gray-200">
              {doctor.experience ? `${doctor.experience} Years` : "Experienced"}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-gray-400 dark:text-gray-500">⭐ Rating</span>
            <span className="font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-md">
              ★ {doctor.rating || 4.5}
            </span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-gray-400 dark:text-gray-500">💳 Fee</span>
            <span className="font-bold text-sm text-gray-900 dark:text-white">₹{doctor.fee || 500}</span>
          </div>
        </div>
      </div>

      {/* Action Area */}
      <div className="space-y-2">
        {doctor.hospital && (
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${doctor.hospital}, ${doctor.address || ""}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline py-1"
          >
            📍 View On Map
          </a>
        )}

        <button
          onClick={handleProceed}
          disabled={proceedLoading}
          className="w-full py-2.5 px-4 bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-700 text-white font-bold rounded-xl text-xs transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          {proceedLoading ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
              <span>Processing...</span>
            </>
          ) : (
            <span>Proceed with Doctor →</span>
          )}
        </button>
      </div>
    </div>
  );
}