import Doctor from '../models/Doctor.js';
import bcrypt from 'bcryptjs';

// @desc    Register a new doctor
// @route   POST /api/doctors/register
export const registerDoctor = async (req, res) => {
    try {
        const { name, specialization, email, password, phone, hospital, experience, availableTime, address, fee, bio, languages } = req.body;

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create the doctor (status defaults to 'pending')
        const newDoctor = await Doctor.create({
            name,
            specialization,
            email,
            password: hashedPassword,
            phone,
            hospital,
            experience,
            availableTime,
            address,
            fee,
            bio,
            languages
        });

        res.status(201).json({
            message: 'Doctor registration submitted successfully and is pending approval',
            doctor: {
                _id: newDoctor._id,
                name: newDoctor.name,
                specialization: newDoctor.specialization,
                email: newDoctor.email,
                phone: newDoctor.phone,
                hospital: newDoctor.hospital,
                experience: newDoctor.experience,
                availableTime: newDoctor.availableTime,
                address: newDoctor.address,
                fee: newDoctor.fee,
                bio: newDoctor.bio,
                languages: newDoctor.languages,
                status: newDoctor.status
            }
        });
    } catch (error) {
        console.error('Doctor Registration Error:', error);
        res.status(500).json({ error: 'Failed to register doctor' });
    }
};

// @desc    Update doctor profile (e.g. available time slots, hospital, phone)
// @route   PATCH /api/doctors/profile
// @access  Private (Doctor only)
export const updateDoctorProfile = async (req, res) => {
    try {
        const doctorId = req.user.id; // securely retrieved from the decoded JWT token

        const { name, phone, specialization, hospital, experience, availableTime, address, fee, bio, languages } = req.body;

        // Create a dynamic update object of changed fields
        const updateFields = {};
        if (name !== undefined) updateFields.name = name;
        if (phone !== undefined) updateFields.phone = phone;
        if (specialization !== undefined) updateFields.specialization = specialization;
        if (hospital !== undefined) updateFields.hospital = hospital;
        if (experience !== undefined) updateFields.experience = experience;
        if (availableTime !== undefined) updateFields.availableTime = availableTime;
        if (address !== undefined) updateFields.address = address;
        if (fee !== undefined) updateFields.fee = fee;
        if (bio !== undefined) updateFields.bio = bio;
        if (languages !== undefined) updateFields.languages = languages;

        // Perform the update
        const updatedDoctor = await Doctor.findByIdAndUpdate(
            doctorId,
            { $set: updateFields },
            { new: true, runValidators: true }
        );

        if (!updatedDoctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        res.json({
            message: 'Doctor profile updated successfully',
            doctor: {
                _id: updatedDoctor._id,
                name: updatedDoctor.name,
                specialization: updatedDoctor.specialization,
                email: updatedDoctor.email,
                phone: updatedDoctor.phone,
                hospital: updatedDoctor.hospital,
                experience: updatedDoctor.experience,
                availableTime: updatedDoctor.availableTime,
                address: updatedDoctor.address,
                fee: updatedDoctor.fee,
                bio: updatedDoctor.bio,
                languages: updatedDoctor.languages,
                status: updatedDoctor.status
            }
        });
    } catch (error) {
        console.error('Doctor Profile Update Error:', error);
        res.status(500).json({ error: 'Failed to update doctor profile' });
    }
};

// @desc    Get all approved doctors (Optional filter by specialization)
// @route   GET /api/doctors
// @access  Public
export const getApprovedDoctors = async (req, res) => {
    try {
        const { specialization } = req.query;
        const query = { status: 'approved' };

        if (specialization && specialization !== 'All') {
            query.specialization = specialization;
        }

        const doctors = await Doctor.find(query).select('-password');

        res.json({
            count: doctors.length,
            doctors
        });
    } catch (error) {
        console.error('Error fetching approved doctors:', error);
        res.status(500).json({ error: 'Failed to fetch doctors' });
    }
};

// @desc    Get the logged-in doctor's own profile
// @route   GET /api/doctors/me
// @access  Private (Doctor only)
export const getMyDoctorProfile = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.user.id).select('-password');
        if (!doctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }
        res.json({ doctor });
    } catch (error) {
        console.error('Error fetching doctor profile:', error);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
};

// @desc    Get a single doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
export const getDoctorById = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id).select('-password');

        if (!doctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        res.json({ doctor });
    } catch (error) {
        console.error('Error fetching doctor by ID:', error);
        
        // Handle invalid MongoDB ObjectIds
        if (error.kind === 'ObjectId') {
            return res.status(404).json({ error: 'Doctor not found' });
        }
        
        res.status(500).json({ error: 'Failed to fetch doctor' });
    }
};

// @desc    Block a date (mark as leave)
// @route   POST /api/doctors/block-date
// @access  Private (Doctor only)
export const blockDate = async (req, res) => {
    try {
        const doctorId = req.user.id;
        const { date } = req.body;

        if (!date) {
            return res.status(400).json({ error: 'Date is required (YYYY-MM-DD format)' });
        }

        const doctor = await Doctor.findById(doctorId);
        if (!doctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        // Prevent duplicate entries
        if (doctor.blockedDates.includes(date)) {
            return res.status(400).json({ error: 'This date is already blocked' });
        }

        doctor.blockedDates.push(date);
        await doctor.save();

        res.json({
            message: `Date ${date} blocked successfully`,
            blockedDates: doctor.blockedDates
        });
    } catch (error) {
        console.error('Error blocking date:', error);
        res.status(500).json({ error: 'Failed to block date' });
    }
};

// @desc    Unblock a date (remove from leave)
// @route   DELETE /api/doctors/unblock-date
// @access  Private (Doctor only)
export const unblockDate = async (req, res) => {
    try {
        const doctorId = req.user.id;
        const { date } = req.body;

        if (!date) {
            return res.status(400).json({ error: 'Date is required (YYYY-MM-DD format)' });
        }

        const doctor = await Doctor.findById(doctorId);
        if (!doctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        if (!doctor.blockedDates.includes(date)) {
            return res.status(400).json({ error: 'This date is not blocked' });
        }

        doctor.blockedDates = doctor.blockedDates.filter(d => d !== date);
        await doctor.save();

        res.json({
            message: `Date ${date} unblocked successfully`,
            blockedDates: doctor.blockedDates
        });
    } catch (error) {
        console.error('Error unblocking date:', error);
        res.status(500).json({ error: 'Failed to unblock date' });
    }
};

