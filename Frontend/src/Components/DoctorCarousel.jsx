import DoctorCard from "./DoctorCard";

function DoctorCarousel({ doctors }) {
  if (!doctors || doctors.length === 0) return null;

  return (
    <div className="my-4">
      <div className="flex items-center justify-between mb-2 px-1">
        <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          Recommended Specialists ({doctors.length})
        </p>
        <span className="text-[11px] text-gray-400 dark:text-gray-500">← Scroll to view all →</span>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-3 pt-1 px-1 custom-scrollbar snap-x">
        {doctors.map((doctor) => (
          <div key={doctor.id || doctor._id} className="snap-start">
            <DoctorCard doctor={doctor} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default DoctorCarousel;