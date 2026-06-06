# Cloud-Based AI Chatbot Hub

A complete, production-ready, cloud-deployable full-stack chatbot system. It integrates the **Google Gemini API** for natural and intelligent response generation, uses a **Node.js/Express** backend, a containerized **React** frontend, and stores histories in **MongoDB**. 

The application is styled using premium custom Vanilla CSS with modern Glassmorphism aesthetics, responsive layouts, active transitions, and dark/light modes. It is optimized for internship presentation displays.

---

## 🌟 Key Features
- **Intelligent Conversations**: Backed by Google's state-of-the-art Gemini LLM API (`gemini-3.1-flash-lite` default).
- **Persistent Chat History**: Store conversation threads and messages in MongoDB; dynamically load previous chats in the sidebar history drawer.
- **Smart Conversation Naming**: Automatically titles new conversation threads based on the user's first query context.
- **Collapsible Responsive Design**: Collapsing side drawers and flex adjusters for mobile devices.
- **Dynamic FAQ Section**: Searchable collapsible FAQ questions with active accordion style.
- **Premium Glassmorphic Aesthetics**: Built-in dark mode by default, glass blur overlays, bouncing typing indicators, and sleek theme transitions.
- **Local & Cloud Ready**: Fully containerized using multi-stage Dockerfiles and manageable via single-command Docker Compose.

---

## 📁 Folder Structure Layout
```
AI chatbot/
├── docker-compose.yml          # Container orchestration for local dev & cloud deployment
├── README.md                   # Installation & user guide (This file)
├── api_documentation.md        # API specifications
├── deployment_guide.md         # Cloud hosting instructions for AWS, GCP, and Azure
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js          # MongoDB connection helper
│   │   │   └── gemini.js      # Gemini client & conversational history mapper
│   │   ├── models/
│   │   │   └── Conversation.js# Mongoose Schema for Chat & History
│   │   ├── controllers/
│   │   │   └── chatController.js # Handlers for fetching, deleting, and updating conversations
│   │   ├── routes/
│   │   │   ├── chatRoutes.js  # Express REST routes for conversation records
│   │   │   └── faqRoutes.js   # Static or dynamic FAQ provider route
│   │   └── index.js           # Main Express server entrypoint
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Sidebar.jsx      # Historical chat log selection drawer & profile
    │   │   ├── ChatWindow.jsx   # Message list bubbles, markdown parser, input, suggestions
    │   │   ├── FaqAccordion.jsx # Collapsible dynamic search FAQ accordion
    │   │   └── ThemeToggle.jsx  # Toggle switch for Light/Dark themes
    │   ├── context/
    │   │   └── ThemeContext.jsx # Global Theme State manager
    │   ├── index.css            # Custom CSS variables, scrollbars, keys, glass overrides
    │   ├── App.jsx              # App state coordinator and API controller
    │   └── main.jsx             # React DOM renderer
    ├── index.html
    ├── .env.example
    ├── Dockerfile
    └── package.json
```

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB](https://www.mongodb.com/) (running locally or a cloud-hosted MongoDB Atlas URI)
- A Google Gemini API Key (Obtain from [Google AI Studio](https://aistudio.google.com/))

### 1. Set Up Backend API
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment template and configure:
   ```bash
   cp .env.example .env
   ```
   *Edit `.env` and fill in `GEMINI_API_KEY` and update the `MONGO_URI` if necessary.*
4. Run the backend in development mode:
   ```bash
   npm run dev
   ```
   *The server runs by default on `http://localhost:5000`.*

### 2. Set Up Frontend App
1. Open a new terminal in the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment template:
   ```bash
   cp .env.example .env
   ```
4. Start the frontend:
   ```bash
   npm run dev
   ```
   *Access the web app interface at `http://localhost:5173` (or the port specified by Vite).*

---

## 🐳 Quick Start (Docker Containerization)

Verify that Docker and Docker Compose are installed on your system.

1. Create a `.env` file in the root folder of the project.
2. Define your environment configurations:
   ```env
   GEMINI_API_KEY=your_google_gemini_api_key_here
   GEMINI_MODEL=gemini-3.1-flash-lite
   ```
3. Boot up all service nodes:
   ```bash
   docker-compose up --build -d
   ```
4. Access the application:
   - Frontend interface: `http://localhost:3000`
   - Backend API endpoints: `http://localhost:5000`

---

## 📜 Database Schemas

### Conversation Document Object
```json
{
  "_id": "641f02ac6a64f5cd821a8d05",
  "title": "React state queries",
  "messages": [
    {
      "sender": "user",
      "text": "What is state?",
      "timestamp": "2026-06-05T13:50:00Z"
    },
    {
      "sender": "model",
      "text": "State represents components dynamic data...",
      "timestamp": "2026-06-05T13:50:08Z"
    }
  ],
  "createdAt": "2026-06-05T13:49:50Z",
  "updatedAt": "2026-06-05T13:50:08Z"
}
```

---

## 🛠️ Built With
- **Frontend Framework**: [React.js](https://react.dev/) (Vite bundler)
- **Styling**: Vanilla CSS (Custom design variables, Glassmorphism, animations)
- **Backend Runtime**: [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) (using [Mongoose ODM](https://mongoosejs.com/))
- **AI Engine**: [Google Gemini Developer API](https://ai.google.dev/gemini-api) (`@google/generative-ai`)
- **Containers**: [Docker](https://www.docker.com/) / [Docker Compose](https://docs.docker.com/compose/)
- **Icons**: [Lucide React](https://lucide.dev/)
