import { Link } from "react-router-dom";

const DoctorProfileCard = ({ doctor }) => {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full group">
      
      {/* Top Banner / Avatar Area */}
      <div className="relative pt-6 pb-4 px-6 flex flex-col items-center border-b border-gray-100 dark:border-gray-800 bg-gradient-to-b from-gray-50 dark:from-gray-800/50 to-white dark:to-gray-900">
        
        {/* Rating Badge */}
        {doctor.rating !== undefined && (
          <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-xs px-2 py-1 rounded-full flex items-center gap-1">
            <span className="text-xs text-amber-500">★</span>
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{doctor.rating}</span>
            {doctor.totalReviews > 0 && (
              <span className="text-[10px] text-gray-400 dark:text-gray-500">({doctor.totalReviews})</span>
            )}
          </div>
        )}

        <div className="w-20 h-20 rounded-full bg-violet-100 dark:bg-violet-950/70 border-4 border-white dark:border-gray-900 shadow-sm flex items-center justify-center text-3xl mb-4 text-violet-700 dark:text-violet-300 group-hover:scale-105 transition-transform">
          {/* Use a generic avatar or the first letter of their name if no image exists */}
          {doctor.name ? doctor.name.charAt(0).toUpperCase() : "👨‍⚕️"}
        </div>
        
        <h2 className="text-lg font-bold text-gray-900 dark:text-white text-center line-clamp-1">
          {doctor.name.startsWith("Dr.") ? doctor.name : `Dr. ${doctor.name}`}
        </h2>
        <p className="text-sm font-medium text-violet-700 dark:text-violet-400 mt-0.5 text-center">
          {doctor.specialization}
        </p>
      </div>

      {/* Details Area */}
      <div className="p-6 flex-1 flex flex-col gap-3 text-sm">
        
        <div className="flex items-start gap-3">
          <span className="text-gray-400 dark:text-gray-500 mt-0.5">🏥</span>
          <div className="flex-1">
            <p className="font-semibold text-gray-900 dark:text-white">Hospital/Clinic</p>
            <p className="text-gray-500 dark:text-gray-400 line-clamp-1">{doctor.hospital || "Not specified"}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="text-gray-400 dark:text-gray-500 mt-0.5">💼</span>
          <div className="flex-1">
            <p className="font-semibold text-gray-900 dark:text-white">Experience</p>
            <p className="text-gray-500 dark:text-gray-400">{doctor.experience ? `${doctor.experience} Years` : "N/A"}</p>
          </div>
        </div>

      </div>

      {/* Action Footer */}
      <div className="p-4 bg-gray-50 dark:bg-gray-800/60 mt-auto border-t border-gray-100 dark:border-gray-800">
        <Link 
          to={`/user/doctors/${doctor._id}`}
          className="w-full flex items-center justify-center py-2.5 bg-white dark:bg-gray-800 border-2 border-violet-700 text-violet-700 dark:text-violet-400 rounded-lg font-bold hover:bg-violet-700 hover:text-white dark:hover:bg-violet-700 dark:hover:text-white transition-colors"
        >
          View Profile
        </Link>
      </div>

    </div>
  );
};

export default DoctorProfileCard;