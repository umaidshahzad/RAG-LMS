const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.LogIn = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Enter all credentials"
            });
        }
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            });
        }

        const isPasswordMatch = await bcrypt.compare(password, user.password);
        
        if (isPasswordMatch) {
            const payload = {
                id: user._id,
                email: user.email
            };

            const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "2d" });
            
            res.cookie("token", token, { httpOnly: true });
            
            return res.status(200).json({
                success: true,
                token
            });
        } else {
            return res.status(401).json({
                success: false,
                message: "Incorrect password"
            });
        }
        
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "An unexpected error occurred during login"
        });
    }
};