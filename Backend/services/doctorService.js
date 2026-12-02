import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import { generateHourlySlots } from '../utils/timeUtils.js';

/**
 * Searches for approved doctors of a specialty who are actually free
 * on the requested date and 1-hour time slot range.
 */
// Helper to check if a doctor's hourly slot matches what the user requested
const isSlotMatchingTime = (slot, requestedTime) => {
    if (!requestedTime) return true;
    const lower = requestedTime.toLowerCase().trim();
    const startHour = parseInt(slot.split(':')[0], 10);

    // Broad time ranges
    if (lower.includes('morning')) {
        return startHour >= 6 && startHour < 12;
    }
    if (lower.includes('afternoon')) {
        return startHour >= 12 && startHour < 17;
    }
    if (lower.includes('evening') || lower.includes('night')) {
        return startHour >= 17 && startHour < 22;
    }

    // Specific time matching (e.g. "10:00", "10 AM", "10:00-11:00")
    const cleanTime = lower.replace(/\s*(am|pm)/i, '');
    return slot === requestedTime || 
           slot.startsWith(requestedTime) || 
           slot.startsWith(cleanTime) || 
           slot.startsWith(cleanTime.padStart(5, '0'));
};

const searchDoctors = async ({ specialty, date, time }) => {
    try {
        console.log(`🔎 [searchDoctors] Querying specialty: "${specialty}", date: "${date}", time: "${time}"`);

        const query = { status: 'approved' };

        if (specialty) {
            // Case-insensitive match, handles both "Orthopedic" and "Orthopedics"
            query.specialization = new RegExp(specialty.trim(), 'i');
        }

        // 1. Fetch all approved doctors matching the specialty
        const doctors = await Doctor.find(query);
        console.log(`🩺 [searchDoctors] Found ${doctors.length} approved doctors matching specialty: "${specialty}"`);

        // If no date or time is collected yet, just return matching doctors by specialty
        if (!date || !time) {
            return doctors;
        }

        const availableDoctors = [];

        // 2. Filter doctors based on their actual availability for the requested slot
        for (const doctor of doctors) {
            // A. Skip if the doctor has blocked this date (on leave)
            if (doctor.blockedDates && doctor.blockedDates.includes(date)) {
                console.log(`🚫 Doctor ${doctor.name} is on leave on ${date}`);
                continue;
            }

            // B. Generate all possible 1-hour slots for this doctor
            let allSlots = [];
            doctor.availableTime.forEach(range => {
                allSlots = allSlots.concat(generateHourlySlots(range));
            });

            // Find all slots of this doctor that match the requested time (e.g. morning, 10:00, etc.)
            const matchingSlots = allSlots.filter(slot => isSlotMatchingTime(slot, time));

            // C. Check if the doctor works during that time
            if (matchingSlots.length === 0) {
                console.log(`⏰ Doctor ${doctor.name} does not work during "${time}". Working slots:`, allSlots);
                continue;
            }

            // D. Check if at least one matching slot is free (not already booked)
            let hasFreeSlot = false;
            for (const slotToCheck of matchingSlots) {
                const existingBooking = await Appointment.findOne({
                    doctor: doctor._id,
                    date,
                    timeSlot: slotToCheck,
                    status: 'scheduled'
                });

                if (!existingBooking) {
                    hasFreeSlot = true;
                    break;
                }
            }

            // If a slot is free, the doctor is available!
            if (hasFreeSlot) {
                availableDoctors.push(doctor);
            } else {
                console.log(`📅 Doctor ${doctor.name} is completely booked during "${time}" on ${date}`);
            }
        }

        console.log(`✅ [searchDoctors] Available doctors for ${date} at "${time}": ${availableDoctors.length}`);
        return availableDoctors;
    } catch (error) {
        console.error('Error searching doctors:', error);
        return [];
    }
};

export { searchDoctors };
