const Doc = require("../models/doc");
const Chunk = require("../models/chunk");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const pdfParseModule = require("pdf-parse");

const extractTextFromPDF = async (buffer) => {
  if (typeof pdfParseModule === "function") {
    const data = await pdfParseModule(buffer);
    return data.text;
  }

  if (pdfParseModule.default && typeof pdfParseModule.default === "function") {
    const data = await pdfParseModule.default(buffer);
    return data.text;
  }

  if (pdfParseModule.PDFParse) {
    const parser = new pdfParseModule.PDFParse({ data: new Uint8Array(buffer) });
    const result = await parser.getText();
    return result.text;
  }

  throw new Error("Unable to locate a valid parsing method in the installed 'pdf-parse' package.");
};

const chunkText = (text, maxLength = 1000, overlap = 150) => {
  const chunks = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + maxLength));
    if (i + maxLength >= text.length) break;
    i += (maxLength - overlap);
  }
  return chunks;
};

const generateEmbedding = async (text) => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
  
  const result = await model.embedContent({
    content: { parts: [{ text: text }] },
    outputDimensionality: 768
  });
  
  return result.embedding.values;
};

exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded"
      });
    }

    const extractedText = await extractTextFromPDF(req.file.buffer);

    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Could not extract legible text from this PDF file"
      });
    }

    const newDoc = await Doc.create({
      userId: req.user.id,
      doc_name: req.file.originalname,
      uploadDate: new Date()
    });

    const textChunks = chunkText(extractedText);
    const savedChunks = [];
    for (const chunkTextContent of textChunks) {
      try {
        const vectorArray = await generateEmbedding(chunkTextContent);
        const newChunk = await Chunk.create({
          documentId: newDoc._id,
          text: chunkTextContent,
          embedding: vectorArray
        });
        savedChunks.push(newChunk._id);
      } catch (embeddingError) {
        console.error("Embedding generation failed for chunk:", embeddingError);
      }
    }

    return res.status(201).json({
      success: true,
      message: "Document uploaded, chunked, and embedded successfully",
      document: {
        id: newDoc._id,
        name: newDoc.doc_name,
        totalChunks: savedChunks.length
      }
    });

  } catch (error) {
    console.error("Upload error details:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "An error occurred during document processing"
    });
  }
};

const Chat = require("../models/chats"); 

exports.getDocuments = async (req, res) => {
  try {
    const userId = req.user.id;
    const docs = await Doc.find({ userId }).sort({ uploadDate: -1 });
    
    return res.status(200).json({
      success: true,
      documents: docs
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to retrieve documents"
    });
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const { documentId } = req.params;
    const userId = req.user.id;

    const doc = await Doc.findOne({ _id: documentId, userId });
    if (!doc) {
      return res.status(404).json({
        success: false,
        message: "Document not found or unauthorized"
      });
    }

    await Doc.deleteOne({ _id: documentId });
    await Chunk.deleteMany({ documentId });
    await Chat.deleteMany({ documentId, userId });

    return res.status(200).json({
      success: true,
      message: "Document, text chunks, vector embeddings, and chat history deleted successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "An error occurred during document deletion"
    });
  }
};