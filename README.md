# 🎓 AI-Powered RAG Study Assistant

An intelligent **Retrieval-Augmented Generation (RAG)** Learning Management System that transforms static PDF documents into an interactive AI-powered study companion.

Upload educational PDFs, ask context-aware questions, generate summaries, flashcards, MCQs, lecture slides, and much more, all powered by **Google Gemini** and **MongoDB Atlas Vector Search**.

---

# ✨ Features

### 📄 Smart PDF Processing

* Upload PDF documents up to **10MB**
* Automatic text extraction using **pdf-parse**
* Intelligent chunking with overlapping context
* Automatic embedding generation
* Vector storage inside MongoDB Atlas

---

### 🤖 AI Chat Assistant

* Context-aware conversations
* Answers generated strictly from uploaded documents
* No hallucinated responses
* Conversation history for every document
* Fast semantic retrieval using Vector Search

---

### 📚 AI Study Suite

Generate learning resources instantly from any uploaded document.

📝 **Smart Summaries**

* Key concepts
* Bullet-point notes
* Easy revision material

✏️ **MCQ Generator**

* Automatically generated quizzes
* Four options per question
* Correct answers included

🎴 **Flashcards**

* Question & Answer cards
* Concept revision
* Vocabulary learning

📊 **Lecture Slides**

* AI-generated presentation
* Structured slide content
* Speaker narration script

---

# 🧠 RAG Pipeline

```text
PDF Upload
     │
     ▼
Extract Text
     │
     ▼
Chunk Text (1000 chars + overlap)
     │
     ▼
Generate Gemini Embeddings
     │
     ▼
Store in MongoDB Atlas Vector Database
     │
     ▼
User Asks Question
     │
     ▼
Generate Query Embedding
     │
     ▼
Vector Similarity Search
     │
     ▼
Retrieve Top Relevant Chunks
     │
     ▼
Gemini Flash
     │
     ▼
Context-Based AI Response
```

---

# 🚀 Technology Stack

### 💻 Frontend

* ⚛️ React (Vite)
* 🌐 React Router
* 📡 Axios
* 🎨 Raw CSS
* 🔐 Context API

### ⚙️ Backend

* 🟢 Node.js
* 🚂 Express.js
* 🍃 MongoDB Atlas
* 🔎 MongoDB Atlas Vector Search
* 📄 pdf-parse
* 📂 Multer
* 🔑 JWT Authentication
* 🍪 Cookie Parser
* 🔒 BCrypt

### 🤖 AI

* Google Gemini Flash
* Gemini Embedding Model
* Retrieval-Augmented Generation (RAG)

---

# 🔐 Authentication

* Secure JWT Authentication
* HTTP Cookies
* Password Hashing with BCrypt
* Protected API Routes
* User Session Isolation

---

# 📡 REST API

### Authentication

* Register
* Login
* Logout

### Document Management

* Upload PDF
* View Documents
* Delete Documents

### AI Chat

* Context-Based Q&A
* Conversation History

### AI Study Tools

* Summary Generator
* MCQ Generator
* Flashcard Generator
* Lecture Slide Generator

---

# 🎯 Highlights

* 🚀 Full-Stack MERN Application
* 🤖 Production-style RAG Architecture
* 📚 AI Learning Assistant
* 🔍 Semantic Vector Search
* 📄 Automatic PDF Processing
* 💬 Persistent Chat History
* 🎴 AI Flashcards
* ✏️ AI MCQs
* 📊 AI Presentation Generator
* 🔐 Secure Authentication
* 🎨 Modern Responsive UI
* ⚡ Fast Document Retrieval

---

# 💡 How It Works

1. Upload your study PDF.
2. The server extracts and chunks the text.
3. Gemini generates vector embeddings.
4. Embeddings are stored in MongoDB Atlas.
5. Ask questions in natural language.
6. Vector Search retrieves the most relevant chunks.
7. Gemini generates responses using only retrieved context.
8. Generate summaries, flashcards, MCQs, and lecture slides instantly.

---

# 🌟 Why This Project?

Traditional chatbots rely only on the model's knowledge, which can produce incorrect or fabricated answers.

This application implements **Retrieval-Augmented Generation (RAG)**, allowing the AI to retrieve relevant information directly from uploaded documents before generating a response. This approach provides:

* ✅ Higher factual accuracy
* ✅ Context-aware answers
* ✅ Reduced hallucinations
* ✅ Personalized learning experience
* ✅ AI-powered study material generation

---

# 📸 Preview

> Add screenshots or a demo GIF here once your frontend is complete.

---

# 👨‍💻 Developer

**Umaid Shahzad**

Computer Science Student • MERN Stack Developer • AI & RAG Enthusiast
