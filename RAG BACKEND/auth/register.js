const User = require("../models/User");
const bcrypt = require("bcrypt");

exports.SignUp = async (req, res) => {
    try {
        const { email, password, name } = req.body;
        
        if (!email || !password || !name) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Enter valid email syntax"
            });
        }

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#])[A-Za-z\d@$!%*?&.#]{8,}$/;
        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                success: false,
                message: "Enter valid password syntax"
            });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User already exists"
            });
        }

        const hash_password = await bcrypt.hash(password, 10);

        await User.create({ name, email, password: hash_password });
        
        return res.status(201).json({
            success: true,
            message: "User Created"
        });
        
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "An error occurred during sign up"
        });
    }
};