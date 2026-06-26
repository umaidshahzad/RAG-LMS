const Doc = require("../models/doc");
const Chunk = require("../models/chunk");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const getDocumentContext = async (documentId) => {
    const chunks = await Chunk.find({ documentId }).select("text -_id");
    if (!chunks || chunks.length === 0) return null;
    return chunks.map(c => c.text).join("\n\n");
};

exports.generateLectureSlides = async (req, res) => {
    try {
        const { documentId } = req.body;
        const doc = await Doc.findById(documentId);

        if (!doc) {
            return res.status(404).json({ success: false, message: "Document not found" });
        }

        if (doc.slides && doc.slides.length > 0) {
            return res.status(200).json({
                success: true,
                slides: doc.slides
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
        You are an expert university professor. Convert the following study document into a structured lecture presentation containing exactly 5 slides.
        For each slide, generate a clear title, 3 key educational bullet points, and a detailed spoken script that you (the narrator) will say when this slide is shown.

        Return the response strictly as a JSON object containing a single key named "slides" which contains an array of objects.
        Each object in the array must have the following keys:
        - "slideNumber" (number)
        - "title" (string)
        - "bullets" (array of exactly 3 strings representing the points shown on screen)
        - "narratorScript" (string containing the detailed narration text to be spoken out loud)

        Context:
        ${contextText}
        `;

        const result = await model.generateContent(prompt);
        const parsedResponse = JSON.parse(result.response.text());

        
        doc.slides = parsedResponse.slides;
        await doc.save();

        return res.status(200).json({
            success: true,
            slides: parsedResponse.slides
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};