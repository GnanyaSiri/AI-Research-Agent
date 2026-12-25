# 🤖 AI Research Agent

An AI-powered research assistant that helps users search the web, generate detailed research reports, and analyze uploaded documents using Artificial Intelligence.

## 🌐 Live Demo

🚀 **[Click Here to Visit AI Research Agent](https://backend-gnanya-siri.vercel.app)**

## 🚀 Features

- **AI Research:** Generate detailed research reports based on user queries.
- **Web Search:** Search the internet using Tavily.
- **AI Analysis:** Analyze search results using Large Language Models.
- **AI Chatbot:** Ask questions and receive AI-powered responses.
- **Document Upload:** Upload PDF, DOCX, and TXT files.
- **File Magician:** Summarize documents, extract key points, analyze content, and ask questions about uploaded files.
- **Modern Dashboard:** Professional dark-themed UI with purple and blue gradients.
- **Research History:** Track previous research activities.
- **Prompt Management:** Save and manage frequently used prompts.
- **User Interface:** React-based application with login and profile interface.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend development server |
| JavaScript | Frontend programming |
| CSS3 | UI styling |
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
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
├── backend/
│   ├── main.py
│   ├── agent.py
│   ├── document_service.py
│   └── requirements.txt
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

Activate virtual environment on Windows:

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

Start backend:

```bash
uvicorn main:app --reload
```

Backend URL: `http://127.0.0.1:8000`

API Documentation: `http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite:

`http://localhost:5173`

## 🔗 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend welcome message |
| GET | `/health` | Backend health check |
| POST | `/research` | Generate AI research reports |
| POST | `/files/upload` | Upload documents |
| GET | `/files` | Retrieve uploaded documents |
| DELETE | `/files/{file_id}` | Delete uploaded documents |
| POST | `/files/{file_id}/process` | Process and analyze documents |

## 🔐 Security

- Store API keys in the backend `.env` file.
- Never upload API keys or passwords to GitHub.
- Keep sensitive configuration files excluded using `.gitignore`.

## 🎯 Project Objective

To simplify research by combining web search, AI-powered analysis, chatbot interaction, and document processing in a single platform.

## 👩‍💻 Author

**Gnanyasiri**

B.Tech – Computer Science and Engineering

GitHub: [GnanyaSiri](https://github.com/GnanyaSiri)

---

⭐ If you find this project interesting, don't forget to star the repository!
