import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDoctors } from "../Slices/doctorSlice";
import DoctorProfileCard from "../Components/DoctorProfileCard";

const DoctorsPage = () => {
  const dispatch = useDispatch();

  const { doctors, loading, error } = useSelector((state) => state.doctor);
  const [specialization, setSpecialization] = useState("All");

  useEffect(() => {
    dispatch(fetchDoctors(specialization));
  }, [dispatch, specialization]);

  return (
    <div>
      {/* Header Section */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Find a Doctor</h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm">
            Browse our network of specialized medical professionals.
          </p>
        </div>

        {/* Filter */}
        <div className="w-full md:w-64">
          <label className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1.5">
            Filter by Specialty
          </label>
          <div className="relative">
            <select
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-700 focus:border-transparent transition appearance-none cursor-pointer shadow-sm"
            >
              <option value="All">All Specialists</option>
              <option value="General Physician">General Physician</option>
              <option value="Cardiologist">Cardiologist</option>
              <option value="Dermatologist">Dermatologist</option>
              <option value="Neurologist">Neurologist</option>
              <option value="Orthopedic">Orthopedic</option>
              <option value="Pediatrician">Pediatrician</option>
              <option value="ENT Specialist">ENT Specialist</option>
            </select>
            {/* Custom dropdown arrow */}
            <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-gray-500 dark:text-gray-400">
              ▼
            </div>
          </div>
        </div>
      </div>

      {/* Loading & Error States */}
      {loading && (
        <div className="flex items-center justify-center h-64 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-violet-100 border-t-violet-700 rounded-full animate-spin"></div>
            <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">Loading specialists...</p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg text-red-600 dark:text-red-400 text-sm">
          {error.message || error.error || error}
        </div>
      )}

      {/* Doctors Grid */}
      {!loading && !error && (
        <>
          {doctors.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 text-center px-6">
              <span className="text-4xl mb-3">👨‍⚕️</span>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">No doctors found</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Try adjusting your filter to see more results.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {doctors.map((doctor) => (
                <DoctorProfileCard key={doctor._id} doctor={doctor} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DoctorsPage;