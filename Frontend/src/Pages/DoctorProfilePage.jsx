import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { fetchDoctorById } from "../Slices/doctorSlice";
import { fetchAvailableSlots } from "../Slices/appointmentSlice";
import BookingModal from "../Components/BookingModal";

const DoctorProfilePage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const [selectedDate, setSelectedDate] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDate, setModalDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [symptoms, setSymptoms] = useState("");

  const { selectedDoctor, loading, error } = useSelector((state) => state.doctor);
  const { slots, slotsLoading, slotsError } = useSelector((state) => state.appointment);

  useEffect(() => {
    dispatch(fetchDoctorById(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (!selectedDate) return;
    dispatch(fetchAvailableSlots({ doctorId: id, date: selectedDate }));
  }, [dispatch, id, selectedDate]);

  useEffect(() => {
    if (!isModalOpen || !modalDate) return;
    dispatch(fetchAvailableSlots({ doctorId: id, date: modalDate }));
  }, [dispatch, id, isModalOpen, modalDate]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh]">
        <div className="w-10 h-10 border-4 border-violet-100 border-t-violet-700 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 font-medium">Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
        {error.message || error.error || error}
      </div>
    );
  }

  if (!selectedDoctor) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh]">
        <span className="text-4xl mb-4">🔍</span>
        <h2 className="text-xl font-bold text-gray-900">Doctor not found</h2>
        <button 
          onClick={() => navigate('/user/doctors')}
          className="mt-4 px-6 py-2 text-violet-700 font-medium hover:bg-violet-50 rounded-lg transition-colors"
        >
          ← Back to Doctors
        </button>
      </div>
    );
  }

  const handleBookAppointment = () => {
    setIsModalOpen(true);
    setModalDate(selectedDate || ""); // Pre-fill with page's selected date if any
    setSelectedSlot("");
  };

  return (
    <div className="max-w-6xl mx-auto">
      
      {/* Back Button */}
      <button 
        onClick={() => navigate('/user/doctors')}
        className="mb-6 flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-violet-700 dark:hover:text-violet-400 font-medium text-sm transition-colors cursor-pointer"
      >
        <span>←</span> Back to Doctors List
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Doctor Profile Card */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
            
            {/* Header Banner */}
            <div className="h-32 bg-violet-700"></div>
            
            <div className="px-8 pb-8 relative">
              {/* Floating Avatar */}
              <div className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-900 shadow-md bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 text-5xl flex items-center justify-center absolute -top-16">
                {selectedDoctor.name.charAt(0).toUpperCase()}
              </div>
              
              <div className="pt-20 flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    {selectedDoctor.name.startsWith("Dr.") ? selectedDoctor.name : `Dr. ${selectedDoctor.name}`}
                  </h1>
                  <p className="text-lg font-medium text-violet-700 dark:text-violet-400 mt-1">
                    {selectedDoctor.specialization}
                  </p>
                </div>
                {selectedDoctor.rating !== undefined && (
                  <div className="bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900 px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 font-bold shadow-xs text-sm">
                    <span className="text-amber-500">★</span> {selectedDoctor.rating}
                    {selectedDoctor.totalReviews > 0 && (
                      <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">({selectedDoctor.totalReviews} {selectedDoctor.totalReviews === 1 ? 'review' : 'reviews'})</span>
                    )}
                  </div>
                )}
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 pt-8 border-t border-gray-100 dark:border-gray-800">
                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-xl text-gray-400 dark:text-gray-500">🏥</div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Hospital / Clinic</p>
                    <p className="text-gray-900 dark:text-white font-medium mt-1">{selectedDoctor.hospital}</p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">{selectedDoctor.address}</p>
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${selectedDoctor.hospital}, ${selectedDoctor.address}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-violet-700 dark:text-violet-400 text-sm font-semibold hover:underline mt-1 inline-block"
                    >
                      📍 Open in Maps
                    </a>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-xl text-gray-400 dark:text-gray-500">💼</div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Experience</p>
                    <p className="text-gray-900 dark:text-white font-medium mt-1">{selectedDoctor.experience} Years</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-xl text-gray-400 dark:text-gray-500">💳</div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Consultation Fee</p>
                    <p className="text-gray-900 dark:text-white font-medium mt-1">₹{selectedDoctor.fee}</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-xl text-gray-400 dark:text-gray-500">🗣️</div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Languages</p>
                    <p className="text-gray-900 dark:text-white font-medium mt-1">{selectedDoctor.languages?.join(", ") || "English"}</p>
                  </div>
                </div>
              </div>

              {/* Bio */}
              {selectedDoctor.bio && (
                <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-800">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">About Doctor</h3>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm">
                    {selectedDoctor.bio}
                  </p>
                </div>
              )}

            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Booking & Slots Quick View */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6 sticky top-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Check Availability</h3>
            
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Select Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-700 transition"
              />
            </div>

            <div className="mb-8">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Available Slots</h4>
              
              {!selectedDate && (
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 text-center">
                  <p className="text-gray-500 dark:text-gray-400 text-sm">Select a date to view slots.</p>
                </div>
              )}

              {selectedDate && slotsLoading && (
                <div className="flex justify-center p-4">
                  <div className="w-6 h-6 border-2 border-violet-100 border-t-violet-700 rounded-full animate-spin"></div>
                </div>
              )}

              {selectedDate && slotsError && (
                <p className="text-red-500 text-sm text-center">Error loading slots.</p>
              )}

              {selectedDate && !slotsLoading && !slotsError && slots.length === 0 && (
                <div className="p-4 bg-orange-50 dark:bg-orange-950/50 rounded-lg border border-orange-100 dark:border-orange-900 text-center">
                  <p className="text-orange-700 dark:text-orange-300 text-sm font-medium">No slots available.</p>
                </div>
              )}

              {selectedDate && !slotsLoading && slots.length > 0 && (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                  {slots.map((slot) => (
                    <div 
                      key={slot.timeSlot} 
                      className={`flex items-center justify-between p-3 rounded-lg border ${slot.isBooked ? 'bg-gray-50 dark:bg-gray-800/50 border-gray-100 dark:border-gray-800 text-gray-400 dark:text-gray-500' : 'bg-white dark:bg-gray-800 border-emerald-200 dark:border-emerald-800 text-gray-900 dark:text-white'}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${slot.isBooked ? 'bg-gray-300 dark:bg-gray-600' : 'bg-emerald-500'}`}></span>
                        <span className="font-medium text-sm">{slot.timeSlot}</span>
                      </div>
                      <span className={`text-xs font-bold uppercase tracking-wider ${slot.isBooked ? 'text-gray-400 dark:text-gray-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                        {slot.isBooked ? 'Full' : 'Available'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button 
              onClick={handleBookAppointment}
              className="w-full py-3.5 bg-violet-700 text-white rounded-lg font-bold text-lg hover:bg-violet-800 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Book Appointment</span> <span>→</span>
            </button>

          </div>
        </div>
      </div>

      <BookingModal
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        selectedDoctor={selectedDoctor}
        modalDate={modalDate}
        setModalDate={setModalDate}
        slots={slots}
        slotsLoading={slotsLoading}
        slotsError={slotsError}
        selectedSlot={selectedSlot}
        setSelectedSlot={setSelectedSlot}
        setSymptoms={setSymptoms}
        symptoms={symptoms}
      />
    </div>
  );
};

export default DoctorProfilePage;