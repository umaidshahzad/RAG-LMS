const Chunk = require("../models/chunk");
const Doc = require("../models/doc");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const getDocumentContext = async (documentId) => {
  const chunks = await Chunk.find({ documentId }).select("text -_id");
  if (!chunks || chunks.length === 0) return null;
  return chunks.map(c => c.text).join("\n\n");
};

exports.generateSummary = async (req, res) => {
  try {
    const { documentId } = req.body;
    const doc = await Doc.findById(documentId);
    
    if (!doc) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }

    if (doc.summary && doc.summary.length > 0) {
      return res.status(200).json({
        success: true,
        summary: doc.summary
      });
    }

    const contextText = await getDocumentContext(documentId);
    if (!contextText) {
      return res.status(404).json({ success: false, message: "Document chunks not found" });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `
    Analyze the following educational text and summarize it in 5 to 10 clear, easy-to-understand bullet points.
    Return the response strictly as a JSON object with a single key named "summary" which contains an array of strings (the bullet points).

    Context:
    ${contextText}
    `;

    const result = await model.generateContent(prompt);
    const parsedResponse = JSON.parse(result.response.text());

    doc.summary = parsedResponse.summary;
    await doc.save();

    return res.status(200).json({
      success: true,
      summary: parsedResponse.summary
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.generateMCQs = async (req, res) => {
  try {
    const { documentId } = req.body;
    const doc = await Doc.findById(documentId);

    if (!doc) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }

    if (doc.mcqs && doc.mcqs.length > 0) {
      return res.status(200).json({
        success: true,
        mcqs: doc.mcqs
      });
    }

    const contextText = await getDocumentContext(documentId);
    if (!contextText) {
      return res.status(404).json({ success: false, message: "Document chunks not found" });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: { responseMimeType: "application/json" }
    });

 
    const prompt = `
    Create exactly 5 Multiple Choice Questions (MCQs) based on the key concepts in the following text.
    Return the response strictly as a JSON object with a single key named "mcqs" containing an array of objects.
    Each object in the array must have the following keys:
    - "question" (string)
    - "options" (array of 4 strings representing the options)
    - "correctAnswer" (string matching exactly one of the options inside the options array)
    - "correctAnswerIndex" (integer 0, 1, 2, or 3 representing the index of the correct option in the options array)

    Context:
    ${contextText}
    `;

    const result = await model.generateContent(prompt);
    const parsedResponse = JSON.parse(result.response.text());

    doc.mcqs = parsedResponse.mcqs;
    await doc.save();

    return res.status(200).json({
      success: true,
      mcqs: parsedResponse.mcqs
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.generateFlashcards = async (req, res) => {
  try {
    const { documentId } = req.body;
    const doc = await Doc.findById(documentId);

    if (!doc) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }

    if (doc.flashcards && doc.flashcards.length > 0) {
      return res.status(200).json({
        success: true,
        flashcards: doc.flashcards
      });
    }

    const contextText = await getDocumentContext(documentId);
    if (!contextText) {
      return res.status(404).json({ success: false, message: "Document chunks not found" });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `
    Create exactly 5 study flashcards representing key vocabulary, formulas, or concepts in the following text.
    Return the response strictly as a JSON object with a single key named "flashcards" containing an array of objects.
    Each object in the array must have the following keys:
    - "front" (string containing the question or key concept)
    - "back" (string containing the answer or detailed explanation)

    Context:
    ${contextText}
    `;

    const result = await model.generateContent(prompt);
    const parsedResponse = JSON.parse(result.response.text());

    doc.flashcards = parsedResponse.flashcards;
    await doc.save();

    return res.status(200).json({
      success: true,
      flashcards: parsedResponse.flashcards
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};