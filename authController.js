const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const registerUser = async (req, res) => {

     console.log("🔥 REGISTER CONTROLLER HIT");

    try {

        const { fullName, email, password, phone } = req.body;

        // 1. Check required fields
        if (!fullName || !email || !password || !phone) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        // 2. Check existing user
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists with this email."
            });
        }

        // 3. Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 4. Create user in MongoDB
        const newUser = await User.create({
            fullName,
            email,
            password: hashedPassword,
            phone
        });

        // 5. Send response
        return res.status(201).json({
            success: true,
            message: "User registered successfully.",
            data: {
                id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                phone: newUser.phone
            }
        });

    } catch (error) {

        console.error("Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


const loginUser = async (req, res) => {

    try {

        let { email, password } = req.body;

        // 1. Check required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        // 2. Normalize email
        email = email.trim().toLowerCase();

        console.log("Login Email:", email);

        // 3. Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // 4. Check if user is active
        if (!user.isActive) {
            return res.status(403).json({
            success: false,
            message: "Your account has been deactivated by admin."
        });
        }

        // 4. Compare password
        const isPasswordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // 5. Generate JWT token
        const token = jwt.sign(
        {
            userId: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
        );

        // 6. Send response
        res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {

        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const getMe = async (req, res) => {
    try {

        const user = req.user;

        return res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {

        console.error("Get Me Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


module.exports = {
    registerUser,
    loginUser,
    getMe
};