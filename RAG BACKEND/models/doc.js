const mongoose = require("mongoose");

const Documents = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    doc_name: {
        type: String,
        required: true
    },
    uploadDate: {
        type: Date,
        default: Date.now
    },
    summary: {
        type: [String],
        default: []
    },
    mcqs: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
    },
    flashcards: {
        type: [mongoose.Schema.Types.Mixed], 
        default: []
    },
    slides: {
        type: [mongoose.Schema.Types.Mixed], 
        default: []
    }
});

module.exports = mongoose.model("Doc", Documents);