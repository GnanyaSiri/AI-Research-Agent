
import React, { useState, useEffect } from "react";
import {
  LayoutDashboard, MessagesSquare, Folder, MessageSquareText,
  Code, History, Settings, UserRound, LogOut, BrainCircuit,
  Search, Bell, Plus, Menu, Send, FileText, Sparkles,
  Upload, ChevronRight, Trash2, Download, Clipboard, RefreshCw
} from "lucide-react";
import "./App.css";

const API_BASE_URL = "https://ai-research-agent-kf88.onrender.com";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Chatbots", icon: MessagesSquare },
  { name: "Files", icon: Folder },
  { name: "Prompts", icon: MessageSquareText },
  { name: "File Magician", icon: Sparkles },
  { name: "API", icon: Code },
  { name: "Research History", icon: History },
];

function App() {
  const [loggedIn, setLoggedIn] = useState(
    localStorage.getItem("aiLoggedIn") === "true"
  );

  const [page, setPage] = useState("Dashboard");
  const [email, setEmail] = useState(localStorage.getItem("aiEmail") || "");
  const [password, setPassword] = useState("");
  const [query, setQuery] = useState("");
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [fileAction, setFileAction] = useState("summarize");
  const [fileQuestion, setFileQuestion] = useState("");
  const [fileResult, setFileResult] = useState("");
  const [fileLoading, setFileLoading] = useState(false);

  const [promptText, setPromptText] = useState("");

  const [savedPrompts, setSavedPrompts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("savedPrompts") || "[]");
    } catch {
      return [];
    }
  });

  const [researchHistory, setResearchHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("researchHistory") || "[]");
    } catch {
      return [];
    }
  });

  const [apiStatus, setApiStatus] = useState("Checking...");

  useEffect(() => {
    if (loggedIn) {
      checkBackend();
      loadFiles();
    }
  }, [loggedIn]);

  // BACKEND CONNECTION
  const checkBackend = async () => {
    setApiStatus("Checking...");

    try {
      const response = await fetch(`${API_BASE_URL}/health`);

      if (!response.ok) {
        throw new Error(`Backend returned HTTP ${response.status}`);
      }

      setApiStatus("Connected");
      return true;
    } catch (error) {
      console.error("Backend connection error:", error);
      setApiStatus("Connection failed");
      return false;
    }
  };

  // LOAD FILES
  const loadFiles = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/files`);

      if (!response.ok) {
        throw new Error(`Unable to load files: HTTP ${response.status}`);
      }

      const data = await response.json();
      setFiles(Array.isArray(data.files) ? data.files : []);
    } catch (error) {
      console.error("Files loading error:", error);
    }
  };

  // LOGIN
  const login = (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      alert("Enter email and password");
      return;
    }

    localStorage.setItem("aiLoggedIn", "true");
    localStorage.setItem("aiEmail", email);
    localStorage.setItem("aiUser", "Gnanyasiri");

    setLoggedIn(true);
    setPage("Dashboard");
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("aiLoggedIn");
    localStorage.removeItem("aiEmail");
    localStorage.removeItem("aiUser");

    setLoggedIn(false);
    setPassword("");
    setReport("");
    setFiles([]);
    setSelectedFile(null);
    setPage("Dashboard");
  };

  // GENERATE RESEARCH
  const generateResearch = async () => {
    if (!query.trim()) {
      alert("Please enter a research question");
      return;
    }

    setLoading(true);
    setReport("");

    try {
      const response = await fetch(`${API_BASE_URL}/research`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || `Research failed: HTTP ${response.status}`
        );
      }

      const result = data.research_report || "No report generated.";
      setReport(result);

      const updatedHistory = [
        {
          query,
          report: result,
          date: new Date().toLocaleString(),
        },
        ...researchHistory,
      ];

      setResearchHistory(updatedHistory);

      localStorage.setItem(
        "researchHistory",
        JSON.stringify(updatedHistory)
      );
    } catch (error) {
      console.error("Research error:", error);
      alert("Research failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // UPLOAD FILES
  const uploadFiles = async (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    if (!selectedFiles.length) return;

    setUploading(true);

    try {
      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch(`${API_BASE_URL}/files/upload`, {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || `Failed to upload ${file.name}`);
        }
      }

      alert("Files uploaded successfully!");
      await loadFiles();
    } catch (error) {
      console.error("Upload error:", error);
      alert("Upload failed: " + error.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  // DELETE FILE
  const deleteFile = async (fileId) => {
    if (!window.confirm("Are you sure you want to delete this file?")) {
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/files/${encodeURIComponent(fileId)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Delete failed");
      }

      setSelectedFile(null);
      setFileResult("");

      await loadFiles();
      alert("File deleted successfully!");
    } catch (error) {
      alert("Delete failed: " + error.message);
    }
  };

  // PROCESS DOCUMENT
  const processFile = async () => {
    if (!selectedFile) {
      alert("Please select a document first.");
      return;
    }

    if (fileAction === "ask" && !fileQuestion.trim()) {
      alert("Please enter a question.");
      return;
    }

    setFileLoading(true);
    setFileResult("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/files/${encodeURIComponent(selectedFile.id)}/process`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: fileAction,
            question: fileQuestion,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Document processing failed");
      }

      setFileResult(data.result || "No result returned.");
    } catch (error) {
      console.error("File processing error:", error);
      alert("File processing failed: " + error.message);
    } finally {
      setFileLoading(false);
    }
  };

  // SAVE PROMPT
  const savePrompt = () => {
    if (!promptText.trim()) {
      alert("Write a prompt first.");
      return;
    }

    const updated = [
      {
        text: promptText,
        date: new Date().toLocaleString(),
      },
      ...savedPrompts,
    ];

    setSavedPrompts(updated);
    localStorage.setItem("savedPrompts", JSON.stringify(updated));
    setPromptText("");

    alert("Prompt saved successfully!");
  };

  // REPORT DISPLAY
  const renderReport = () => (
    report && (
      <div className="report">
        <h3>Research Report</h3>
        <pre>{report}</pre>

        <button
          className="secondary-btn"
          onClick={() => navigator.clipboard.writeText(report)}
        >
          <Clipboard size={16} /> Copy Report
        </button>

        <button
          className="secondary-btn"
          onClick={() => {
            const blob = new Blob([report], {
              type: "text/markdown",
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "research-report.md";
            link.click();

            URL.revokeObjectURL(url);
          }}
        >
          <Download size={16} /> Download Report
        </button>
      </div>
    )
  );

  // PAGE CONTENT
  const renderPage = () => {
    switch (page) {
      case "Dashboard":
        return (
          <>
            <div className="welcome">
              <div>
                <p className="eyebrow">YOUR AI WORKSPACE</p>
                <h1>Welcome back, Gnanyasiri! 👋</h1>
                <p>Explore your AI tools and continue your research.</p>
              </div>

              <button
                className="primary-btn"
                onClick={() => setPage("Chatbots")}
              >
                <Plus size={17} /> New Research
              </button>
            </div>

            <div className="stats-grid">
              {[
                ["Research Reports", researchHistory.length, FileText],
                ["Uploaded Files", files.length, Folder],
                ["AI Chatbots", "1", MessagesSquare],
                ["Saved Prompts", savedPrompts.length, MessageSquareText],
              ].map(([label, number, Icon]) => (
                <div className="stat-card" key={label}>
                  <div className="stat-icon"><Icon /></div>
                  <p>{label}</p>
                  <h2>{number}</h2>
                  <span>Your workspace activity</span>
                </div>
              ))}
            </div>

            <div className="content-card">
              <div className="section-heading">
                <div>
                  <h2>AI Research Assistant</h2>
                  <p>Ask a question and generate an AI research report.</p>
                </div>
                <Sparkles color="#7957D5" />
              </div>

              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What would you like to research today?"
              />

              <button
                className="primary-btn"
                onClick={generateResearch}
                disabled={loading}
              >
                <Search size={17} />
                {loading ? "Researching..." : "Generate Research"}
              </button>

              {renderReport()}
            </div>
          </>
        );

      case "Chatbots":
        return (
          <div className="content-card">
            <h2><MessagesSquare /> AI Research Chatbot</h2>
            <p>Ask questions and generate research using your AI assistant.</p>

            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask your AI research assistant..."
            />

            <button
              className="primary-btn"
              onClick={generateResearch}
              disabled={loading}
            >
              <Send size={17} />
              {loading ? "Thinking..." : "Send Message"}
            </button>

            {renderReport()}
          </div>
        );

      case "Files":
        return (
          <div className="content-card">
            <div className="section-heading">
              <div>
                <h2><Folder /> My Files</h2>
                <p>Upload and manage your PDF, DOCX and TXT documents.</p>
              </div>

              <button className="secondary-btn" onClick={loadFiles}>
                <RefreshCw size={16} /> Refresh
              </button>
            </div>

            <label className="upload-area">
              <Upload size={32} />
              <strong>
                {uploading ? "Uploading..." : "Click to select files"}
              </strong>
              <span>PDF, DOCX and TXT files</span>

              <input
                type="file"
                accept=".pdf,.docx,.txt"
                multiple
                onChange={uploadFiles}
                disabled={uploading}
              />
            </label>

            <h3>Uploaded Documents ({files.length})</h3>

            {files.length === 0 ? (
              <p>No documents uploaded yet.</p>
            ) : (
              files.map((file) => (
                <div className="history-item" key={file.id}>
                  <FileText size={20} />
                  <strong>{file.name}</strong>

                  <button
                    className="secondary-btn"
                    onClick={() => {
                      setSelectedFile(file);
                      setPage("File Magician");
                      setFileResult("");
                    }}
                  >
                    Open
                  </button>

                  <button
                    className="secondary-btn"
                    onClick={() => deleteFile(file.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        );

      case "Prompts":
        return (
          <div className="content-card">
            <h2><MessageSquareText /> Prompt Library</h2>
            <p>Write and save your favourite AI prompts.</p>

            <textarea
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="Write your prompt here..."
            />

            <button className="primary-btn" onClick={savePrompt}>
              <Plus size={17} /> Save Prompt
            </button>

            <h3>Saved Prompts ({savedPrompts.length})</h3>

            {savedPrompts.map((prompt, index) => (
              <div className="history-item" key={index}>
                <p>{prompt.text}</p>
                <span>{prompt.date}</span>

                <button
                  className="secondary-btn"
                  onClick={() => setPromptText(prompt.text)}
                >
                  Use Prompt
                </button>
              </div>
            ))}
          </div>
        );

      case "File Magician":
        return (
          <div className="content-card">
            <h2><Sparkles /> File Magician</h2>
            <p>AI-powered document assistant.</p>

            <label>Select a document</label>

            <select
              value={selectedFile?.id || ""}
              onChange={(e) => {
                const file = files.find(
                  (item) => String(item.id) === e.target.value
                );

                setSelectedFile(file || null);
                setFileResult("");
              }}
            >
              <option value="">Choose uploaded document</option>

              {files.map((file) => (
                <option key={file.id} value={file.id}>
                  {file.name}
                </option>
              ))}
            </select>

            <div className="feature-grid">
              <div>
                <FileText />
                <strong>Summarize Files</strong>
                <span>Get short summaries.</span>
              </div>

              <div>
                <Search />
                <strong>Ask Documents</strong>
                <span>Find answers in files.</span>
              </div>

              <div>
                <BrainCircuit />
                <strong>Analyze Content</strong>
                <span>Understand key insights.</span>
              </div>
            </div>

            <label>Choose an action</label>

            <select
              value={fileAction}
              onChange={(e) => setFileAction(e.target.value)}
            >
              <option value="summarize">Summarize</option>
              <option value="key_points">Extract Key Points</option>
              <option value="analyze">Analyze Document</option>
              <option value="ask">Ask a Question</option>
            </select>

            {fileAction === "ask" && (
              <textarea
                value={fileQuestion}
                onChange={(e) => setFileQuestion(e.target.value)}
                placeholder="Ask a question about your document..."
              />
            )}

            <button
              className="primary-btn"
              onClick={processFile}
              disabled={fileLoading || !selectedFile}
            >
              <Sparkles size={17} />
              {fileLoading ? "Processing..." : "Process Document"}
            </button>

            {fileResult && (
              <div className="report">
                <h3>Document Result</h3>
                <pre>{fileResult}</pre>

                <button
                  className="secondary-btn"
                  onClick={() => navigator.clipboard.writeText(fileResult)}
                >
                  <Clipboard size={16} /> Copy Result
                </button>
              </div>
            )}
          </div>
        );

      case "API":
        return (
          <div className="content-card">
            <h2><Code /> API Management</h2>
            <p>Available backend API endpoints.</p>

            <div className="api-row">
              <strong>POST /research</strong>
              <span>Generate research</span>
            </div>

            <div className="api-row">
              <strong>GET /health</strong>
              <span>Backend health</span>
            </div>

            <div className="api-row">
              <strong>GET /files</strong>
              <span>List documents</span>
            </div>

            <div className="api-row">
              <strong>POST /files/upload</strong>
              <span>Upload document</span>
            </div>

            <div className="api-row">
              <strong>POST /files/{"{file_id}"}/process</strong>
              <span>Process document</span>
            </div>

            <p className="muted">
              Backend status: <strong>{apiStatus}</strong>
            </p>

            <button className="secondary-btn" onClick={checkBackend}>
              <RefreshCw size={16} /> Check Connection
            </button>
          </div>
        );

      case "Research History":
        return (
          <div className="content-card">
            <h2><History /> Research History</h2>

            {researchHistory.length === 0 ? (
              <p>No research reports yet. Generate your first report!</p>
            ) : (
              researchHistory.map((item, index) => (
                <div className="history-item" key={index}>
                  <strong>{item.query}</strong>
                  <span>{item.date}</span>

                  <button
                    className="secondary-btn"
                    onClick={() => {
                      setQuery(item.query);
                      setReport(item.report);
                      setPage("Dashboard");
                    }}
                  >
                    View Report
                  </button>
                </div>
              ))
            )}
          </div>
        );

      case "My Profile":
        return (
          <div className="content-card profile-card">
            <div className="avatar large">G</div>
            <h2>Gnanyasiri</h2>
            <p>Administrator</p>
            <p>{email}</p>

            <button className="secondary-btn" onClick={logout}>
              <LogOut size={17} /> Logout
            </button>
          </div>
        );

      case "Settings":
        return (
          <div className="content-card">
            <h2><Settings /> Settings</h2>
            <p>Workspace settings will be available here.</p>
          </div>
        );

      default:
        return (
          <div className="content-card">
            <h2>{page}</h2>
          </div>
        );
    }
  };

  // LOGIN PAGE
  if (!loggedIn) {
    return (
      <div className="login-page">
        <form className="login-card" onSubmit={login}>
          <div className="brand-logo">
            <BrainCircuit size={32} />
          </div>

          <h1>Welcome Back!</h1>
          <p>Sign in to your AI Research Agent</p>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button className="primary-btn full-btn" type="submit">
            Login <ChevronRight size={18} />
          </button>

          <span className="login-note">
            Your personal AI workspace
          </span>
        </form>
      </div>
    );
  }

  // MAIN APPLICATION
  return (
    <div className="app-layout">
      <aside className={`sidebar ${sidebarOpen ? "" : "collapsed"}`}>
        <div className="brand">
          <BrainCircuit size={29} />

          {sidebarOpen && (
            <span>
              Research<span className="brand-light">AI</span>
            </span>
          )}

          <button
            className="toggle-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu size={19} />
          </button>
        </div>

        {sidebarOpen && <p className="nav-label">WORKSPACE</p>}

        <nav>
          {menuItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "active" : ""}`}
              onClick={() => setPage(name)}
            >
              <Icon size={19} />
              {sidebarOpen && <span>{name}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            className="nav-item"
            onClick={() => setPage("Settings")}
          >
            <Settings size={19} />
            {sidebarOpen && <span>Settings</span>}
          </button>

          <button
            className="nav-item"
            onClick={() => setPage("My Profile")}
          >
            <UserRound size={19} />
            {sidebarOpen && <span>My Profile</span>}
          </button>

          <div className="user-profile">
            <div className="avatar">G</div>

            {sidebarOpen && (
              <div className="user-info">
                <strong>Gnanyasiri</strong>
                <span>Administrator</span>
              </div>
            )}

            <button
              className="logout-btn"
              onClick={logout}
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <ChevronRight size={15} />
            <strong>{page}</strong>
          </div>

          <div className="top-actions">
            <button className="icon-btn">
              <Bell size={19} />
            </button>

            <button
              className="top-user"
              onClick={() => setPage("My Profile")}
            >
              <div className="avatar">G</div>
              <strong>Gnanyasiri</strong>
            </button>
          </div>
        </header>

        <section className="page-content">
          {renderPage()}
        </section>
      </main>
    </div>
  );
}

export default App;
