const mongoose = require("mongoose");

const ChunkSchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doc",
    required: true
  },
  text: {
    type: String,
    required: true
  },
  embedding: {
    type: [Number], 
    required: true
  }
});

module.exports = mongoose.model("Chunk", ChunkSchema);