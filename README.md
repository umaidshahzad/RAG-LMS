<div align="center">
  <h1>🎓 AI-Powered RAG Study Assistant</h1>
  <p><em>An intelligent Retrieval-Augmented Generation (RAG) Learning Management System that transforms static PDFs into an interactive study companion.</em></p>

  <!-- Shields.io badges -->
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Google_Gemini-8E75B2?style=for-the-badge&logo=google&logoColor=white" alt="Google Gemini" />
</div>

---

## ✨ Overview

The **AI-Powered RAG Study Assistant** is a cutting-edge Learning Management System designed to make studying more efficient and interactive. By leveraging the power of **Google Gemini** and **MongoDB Atlas Vector Search**, this application enables users to upload educational PDF documents and instantly transform them into an AI study companion.

Unlike traditional chatbots that may hallucinate information, our system uses a **Retrieval-Augmented Generation (RAG)** pipeline. It extracts context directly from your uploaded documents to provide highly accurate, context-aware answers. You can ask questions, generate summaries, create flashcards, build multiple-choice quizzes, and even produce structured lecture slides.

## 🛠️ Tech Stack

### Frontend
- **React (Vite)**: Fast, modern UI development.
- **React Router**: Client-side routing for seamless navigation.
- **Axios**: Handling HTTP requests to the backend API.
- **Context API**: Global state management.

### Backend
- **Node.js & Express.js**: Robust and scalable server environment and API routing.
- **pdf-parse & multer**: Handling PDF file uploads and extracting text.
- **JWT & bcrypt**: Secure user authentication, password hashing, and session management via cookies.

### Database & AI
- **MongoDB Atlas**: Cloud database for structured data storage.
- **MongoDB Atlas Vector Search**: Fast semantic retrieval for RAG.
- **Google Gemini & Embeddings**: Context-based AI response generation and creating vector embeddings.

## 🌟 Key Features

* **📄 Smart PDF Processing**: Upload PDFs (up to 10MB) with automatic text extraction, overlapping chunking, and embedding generation.
* **🤖 AI Chat Assistant**: Have context-aware conversations strictly based on your documents without hallucinated responses.
* **📝 Smart Summaries**: Generate key concepts and bullet-point notes for quick revision.
* **✏️ MCQ Generator**: Automatically generate four-option quizzes complete with correct answers.
* **🎴 Flashcards**: Produce Question & Answer cards for vocabulary and concept learning.
* **📊 Lecture Slides**: Create AI-generated presentation structures with speaker narration scripts.
* **🔐 Secure Authentication**: Full JWT-based authentication with HTTP cookies and secure password hashing.

## 📂 Folder Structure

```text
RAG/
├── RAG BACKEND/                # Node.js + Express Backend
│   ├── api/                    # API integrations
│   ├── auth/                   # Authentication logic
│   ├── config/                 # Configurations (DB, etc.)
│   ├── controllers/            # Request handlers
│   ├── middlewares/            # Custom express middlewares
│   ├── models/                 # MongoDB schemas
│   ├── routes/                 # API route definitions
│   ├── server.js               # Entry point
│   └── package.json            # Backend dependencies
├── RAG FRONTEND/               # React + Vite Frontend
│   ├── public/                 # Static assets
│   ├── src/                    # Source code
│   │   ├── assets/             # Images, icons, etc.
│   │   ├── components/         # Reusable UI components
│   │   ├── context/            # React Context providers
│   │   ├── layouts/            # Page layouts
│   │   ├── pages/              # Application views
│   │   ├── routes/             # App routing logic
│   │   ├── services/           # API call functions
│   │   ├── App.jsx             # Main React component
│   │   └── main.jsx            # React entry point
│   ├── package.json            # Frontend dependencies
│   └── vite.config.js          # Vite configuration
└── README.md                   # Project documentation
```

## 🚀 Getting Started

Follow these step-by-step instructions to set up the project locally.

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd RAG
```

### 2. Backend Setup
Navigate to the backend directory and install dependencies:
```bash
cd "RAG BACKEND"
npm install
```

Create a `.env` file in the `RAG BACKEND` directory and configure your environment variables:
```env
PORT=5000
MONGODB_URI=<your-mongodb-atlas-connection-string>
GEMINI_API_KEY=<your-google-gemini-api-key>
JWT_SECRET=<your-jwt-secret>
```

Start the backend development server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal, navigate to the frontend directory, and install dependencies:
```bash
cd "RAG FRONTEND"
npm install
```

Start the frontend development server:
```bash
npm run dev
```

### 4. Access the App
Open your browser and navigate to the local server URL provided by Vite (usually `http://localhost:5173`).

---

<div align="center">
  <p>Built with ❤️ by Umaid Shahzad</p>
</div>
