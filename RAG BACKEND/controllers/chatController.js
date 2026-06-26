const Chat = require("../models/chats");
const Chunk = require("../models/chunk");
const mongoose = require("mongoose");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const generateQueryEmbeddingWithRetry = async (text, retries = 3, delay = 1000) => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-embedding-001" });

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await model.embedContent({
        content: { parts: [{ text: text }] },
        outputDimensionality: 768
      });
      return result.embedding.values;
    } catch (error) {
      console.warn(`Gemini embedding attempt ${attempt} failed. Error: ${error.message}`);
      if (attempt === retries) throw error;
      await new Promise(resolve => setTimeout(resolve, delay)); 
    }
  }
};

exports.askQuestion = async (req, res) => {
  try {
    const { documentId, question } = req.body;

    if (!documentId || !question) {
      return res.status(400).json({
        success: false,
        message: "Please provide both documentId and question"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID format"
      });
    }

    const targetDocId = new mongoose.Types.ObjectId(documentId);
    const queryVector = await generateQueryEmbeddingWithRetry(question);

    const relevantChunks = await Chunk.aggregate([
      {
        $vectorSearch: {
          index: "default",
          path: "embedding",
          queryVector: queryVector,
          numCandidates: 100,
          limit: 5,
          filter: {
            documentId: targetDocId
          }
        }
      },
      {
        $project: {
          _id: 0,
          text: 1,
          score: { $meta: "searchScore" }
        }
      }
    ]);

    if (!relevantChunks || relevantChunks.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No matching context found for this document"
      });
    }

    const contextText = relevantChunks.map(chunk => chunk.text).join("\n\n");
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    const prompt = `
    You are an expert academic tutor. You are helping a student study their uploaded document.
    Your task is to answer the user's question using ONLY the provided text context. 

    If the answer cannot be found in the context below, respond strictly with: "I could not find this information in the uploaded document." Do not try to make up or hypothesize answers outside the provided context.

    Context:
    ---
    ${contextText}
    ---

    Question: ${question}

    Response:
    `;

    let generatedResponseText = "";
    let chatAttempts = 3;
    for (let i = 0; i < chatAttempts; i++) {
      try {
        const result = await model.generateContent(prompt);
        generatedResponseText = result.response.text().trim();
        break; 
      } catch (chatError) {
        console.warn(`Gemini chat generation attempt ${i + 1} failed:`, chatError.message);
        if (i === chatAttempts - 1) throw chatError;
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    const newChat = await Chat.create({
      userId: req.user.id,
      documentId: targetDocId,
      question: question,
      answer: generatedResponseText
    });

    return res.status(200).json({
      success: true,
      chatId: newChat._id,
      answer: generatedResponseText,
      sources: relevantChunks.map(chunk => chunk.text.slice(0, 100) + "...")
    });

  } catch (error) {
    console.error("RAG chat error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "An error occurred during chat processing"
    });
  }
};

exports.getChatHistory = async (req, res) => {
  try {
    const { documentId } = req.params;
    const userId = req.user.id;

    const history = await Chat.find({ userId, documentId }).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      history: history
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to retrieve chat history"
    });
  }
};