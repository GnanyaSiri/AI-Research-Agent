# 🤖 AI Research Agent

An AI-powered research assistant that helps users search the web, generate research reports, and analyze uploaded documents using Artificial Intelligence.

## 🚀 Features

- **AI Research:** Generate detailed research reports based on user queries.
- **Web Search:** Search the internet using Tavily.
- **AI Analysis:** Analyze search results using Large Language Models.
- **Document Upload:** Upload PDF, DOCX, and TXT files.
- **File Magician:** Summarize documents, extract key points, analyze content, and ask questions about uploaded files.
- **Dashboard:** Access different application features from a centralized dashboard.
- **Research History:** Keep track of previous research activities.
- **User Interface:** React-based dashboard with login and profile interface.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend development server |
| Python | Backend programming |
| FastAPI | Backend REST APIs |
| LangGraph | AI workflow orchestration |
| LangChain | LLM integration |
| OpenRouter | AI model access |
| Tavily | Web search |
| PyPDF | PDF text extraction |
| python-docx | Word document processing |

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
│   └── requirements.txt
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

Create a `.env` file inside the backend directory:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=your_openrouter_model
TAVILY_API_KEY=your_tavily_api_key
```

Start the backend:

```bash
uvicorn main:app --reload
```

Backend URL: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

http://localhost:5173

## 🔗 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend welcome message |
| GET | `/health` | Check backend health |
| POST | `/research` | Generate AI research reports |
| POST | `/files/upload` | Upload documents |
| GET | `/files` | Retrieve uploaded documents |
| DELETE | `/files/{file_id}` | Delete uploaded documents |
| POST | `/files/{file_id}/process` | Process and analyze documents |

## 🔐 Environment Variables and Security

- Store API keys in the backend `.env` file.
- Never upload API keys or passwords to GitHub.
- Virtual environments, uploaded documents, and sensitive configuration files should remain excluded using `.gitignore`.

## 🎯 Project Objective

The objective of AI Research Agent is to simplify research by combining web search, AI-powered analysis, and document processing in a single platform.

## 👩‍💻 Author

**Gnanyasiri**

B.Tech – Computer Science and Engineering

GitHub: [GnanyaSiri](https://github.com/GnanyaSiri)

---

⭐ Thank you for visiting AI Research Agent!