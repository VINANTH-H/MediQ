import { Link } from "react-router-dom";

const DoctorProfileCard = ({ doctor }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full group">
      
      {/* Top Banner / Avatar Area */}
      <div className="relative pt-6 pb-4 px-6 flex flex-col items-center border-b border-gray-100 bg-gradient-to-b from-gray-50 to-white">
        
        {/* Rating Badge */}
        {doctor.rating !== undefined && (
          <div className="absolute top-4 right-4 bg-white border border-gray-100 shadow-xs px-2 py-1 rounded-full flex items-center gap-1">
            <span className="text-xs text-amber-500">★</span>
            <span className="text-xs font-bold text-gray-700">{doctor.rating}</span>
            {doctor.totalReviews > 0 && (
              <span className="text-[10px] text-gray-400">({doctor.totalReviews})</span>
            )}
          </div>
        )}

        <div className="w-20 h-20 rounded-full bg-violet-100 border-4 border-white shadow-sm flex items-center justify-center text-3xl mb-4 text-violet-700 group-hover:scale-105 transition-transform">
          {/* Use a generic avatar or the first letter of their name if no image exists */}
          {doctor.name ? doctor.name.charAt(0).toUpperCase() : "👨‍⚕️"}
        </div>
        
        <h2 className="text-lg font-bold text-gray-900 text-center line-clamp-1">
          {doctor.name.startsWith("Dr.") ? doctor.name : `Dr. ${doctor.name}`}
        </h2>
        <p className="text-sm font-medium text-violet-700 mt-0.5 text-center">
          {doctor.specialization}
        </p>
      </div>

      {/* Details Area */}
      <div className="p-6 flex-1 flex flex-col gap-3 text-sm">
        
        <div className="flex items-start gap-3">
          <span className="text-gray-400 mt-0.5">🏥</span>
          <div className="flex-1">
            <p className="font-semibold text-gray-900">Hospital/Clinic</p>
            <p className="text-gray-500 line-clamp-1">{doctor.hospital || "Not specified"}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="text-gray-400 mt-0.5">💼</span>
          <div className="flex-1">
            <p className="font-semibold text-gray-900">Experience</p>
            <p className="text-gray-500">{doctor.experience ? `${doctor.experience} Years` : "N/A"}</p>
          </div>
        </div>

      </div>

      {/* Action Footer */}
      <div className="p-4 bg-gray-50 mt-auto">
        <Link 
          to={`/user/doctors/${doctor._id}`}
          className="w-full flex items-center justify-center py-2.5 bg-white border-2 border-violet-700 text-violet-700 rounded-lg font-bold hover:bg-violet-700 hover:text-white transition-colors"
        >
          View Profile
        </Link>
      </div>

    </div>
  );
};

export default DoctorProfileCard;