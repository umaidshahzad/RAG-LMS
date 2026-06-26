require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const DB = require("./config/db");
const authRoutes = require("./routes/auth_route");
const docs_routes = require("./routes/Doc_routes");
const chatRoutes = require("./routes/chatRoutes"); 
const studyRoutes = require("./routes/studyRoutes");
const mongoose = require("mongoose");
const app = express();

DB();

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));
app.use(express.json());
app.use(cookieParser()); 

app.use("/api/auth", authRoutes);
app.use("/api/docs", docs_routes);
app.use("/api/chat", chatRoutes);
app.use("/api/study", studyRoutes);

app.get("/", (req, res) => {
    res.send("LMS RAG Backend is running");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
