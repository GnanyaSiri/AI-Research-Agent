# AI Research Agent 🤖

An intelligent AI-powered research assistant that searches the web, analyzes information, generates research reports, and helps users understand uploaded documents.

## 🚀 Features

- **AI Research:** Generate detailed research reports using web search and AI.
- **Web Search:** Retrieve relevant information using Tavily.
- **Document Upload:** Upload PDF, DOCX, and TXT files.
- **File Magician:** Summarize documents, extract key points, analyze content, and ask questions about uploaded files.
- **Dashboard:** Access the application's main features from one place.
- **Research History:** Track previous research activities.
- **User Interface:** React-based dashboard with login and profile interface.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Frontend development server |
| Python | Backend |
| FastAPI | REST API |
| LangGraph | AI workflow orchestration |
| LangChain | LLM integration |
| OpenRouter | AI model access |
| Tavily | Web search |
| PyPDF | PDF text extraction |
| python-docx | DOCX text extraction |

## 📁 Project Structure

```text
AI-Research-Agent/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── backend/
│   ├── main.py
│   ├── agent.py
│   ├── document_service.py
│   ├── requirements.txt
│   └── .env
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/GnanyaSiri/AI-Research-Agent.git
cd AI-Research-Agent
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend folder:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=your_openrouter_model
TAVILY_API_KEY=your_tavily_api_key
```

Start the backend server:

```bash
uvicorn main:app --reload
```

Backend URL: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

## 🔗 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend welcome message |
| GET | `/health` | Health check |
| POST | `/research` | Generate an AI research report |
| POST | `/files/upload` | Upload a document |
| GET | `/files` | Retrieve uploaded documents |
| DELETE | `/files/{file_id}` | Delete a document |
| POST | `/files/{file_id}/process` | Process and analyze a document |

## 🔐 Environment Variables

Keep API keys private. Never upload your `.env` file or expose API credentials on GitHub.

## 🎯 Project Objective

The goal of this project is to build an AI-powered research platform that combines web search, large language models, and document processing to make research easier, faster, and more organized.

## 👩‍💻 Author

**Gnanyasiri**  
B.Tech – Computer Science and Engineering

GitHub: [GnanyaSiri](https://github.com/GnanyaSiri)

---

⭐ If you find this project interesting, feel free to explore the repository!
