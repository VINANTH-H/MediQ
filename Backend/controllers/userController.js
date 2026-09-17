import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// @desc    Register a new user
// @route   POST /api/users/register
export const registerUser = async (req, res) => {
    try {
        const { name, email, password, phno, age, gender, bloodGroup } = req.body;

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create the user
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            phno,
            age,
            gender,
            bloodGroup
        });

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                phno: newUser.phno,
                age: newUser.age,
                gender: newUser.gender,
                bloodGroup: newUser.bloodGroup
            }
        });
    } catch (error) {
        console.error('Registration Error:', error);
        res.status(500).json({ error: 'Failed to register user' });
    }
};

// @desc    Authenticate a user (unified login for Users and Doctors)
// @route   POST /api/users/login
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 0. Check for Hardcoded Admin Account
        if (email === 'admin@bookmydoc.com' && password === 'admin123') {
            const token = jwt.sign(
                { id: 'admin_master_id', email: 'admin@bookmydoc.com', role: 'admin' },
                process.env.JWT_SECRET,
                { expiresIn: '7d' }
            );

            return res.json({
                message: 'Admin login successful',
                token,
                role: 'admin',
                user: {
                    _id: 'admin_master_id',
                    name: 'System Admin',
                    email: 'admin@bookmydoc.com',
                }
            });
        }

        // 1. Search in User collection
        let account = await User.findOne({ email });
        let role = 'user';

        // 2. If not found in User, search in Doctor collection
        if (!account) {
            account = await Doctor.findOne({ email });
            role = 'doctor';
        }

        // 3. If still not found, deny access
        if (!account) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // 4. If the doctor's application is not approved yet, deny login
        if (role === 'doctor' && account.status !== 'approved') {
            return res.status(403).json({ error: `Your account status is currently ${account.status}. Access is restricted until approved.` });
        }

        // 5. Compare password
        const isMatch = await bcrypt.compare(password, account.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // 6. Generate JWT token (embedding role)
        const token = jwt.sign(
            { id: account._id, email: account.email, role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            role,
            user: {
                _id: account._id,
                name: account.name,
                email: account.email,
                phno: account.phone || account.phno
            }
        });
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ error: 'Failed to login' });
    }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({ user });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch user profile' });
    }
};

// @desc    Update user profile
// @route   PATCH /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const { name, phno, age, gender, bloodGroup, oldPassword, newPassword } = req.body;

        if (name !== undefined) user.name = name;
        if (phno !== undefined) user.phno = phno;
        if (age !== undefined) user.age = age;
        if (gender !== undefined) user.gender = gender;
        if (bloodGroup !== undefined) user.bloodGroup = bloodGroup;

        // Handle password update
        if (newPassword && newPassword.trim().length > 0) {
            if (!oldPassword) {
                return res.status(400).json({ error: 'Please provide your current password to set a new one.' });
            }
            
            const isMatch = await bcrypt.compare(oldPassword, user.password);
            if (!isMatch) {
                return res.status(400).json({ error: 'Current password is incorrect.' });
            }

            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(newPassword, salt);
        }

        const updatedUser = await user.save();

        res.json({
            message: 'Profile updated successfully',
            user: {
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                phno: updatedUser.phno,
                age: updatedUser.age,
                gender: updatedUser.gender,
                bloodGroup: updatedUser.bloodGroup
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update user profile' });
    }
};
