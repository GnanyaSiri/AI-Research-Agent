
import React, { useState, useEffect } from "react";
import {
  LayoutDashboard, MessagesSquare, Folder, MessageSquareText,
  History, Settings, UserRound, LogOut, BrainCircuit,
  Search, Bell, Plus, Send, FileText, Sparkles,
  Upload, ChevronRight, Trash2, Download, Clipboard,
  RefreshCw, ArrowUpRight, ShieldCheck,
  PanelLeftClose, PanelLeftOpen, Globe,
  Bot, FileSearch, Lightbulb, Clock
} from "lucide-react";
import "./App.css";

const API_BASE_URL = "https://ai-research-agent-kf88.onrender.com";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Chatbots", icon: MessagesSquare },
  { name: "Files", icon: Folder },
  { name: "Prompts", icon: MessageSquareText },
  { name: "File Magician", icon: Sparkles },
  { name: "Research History", icon: History },
];

const suggestions = [
  "Latest trends in Artificial Intelligence",
  "Explain the future of cloud computing",
  "Research on Generative AI applications",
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

  const checkBackend = async () => {
    setApiStatus("Checking...");
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setApiStatus("Connected");
      return true;
    } catch (error) {
      console.error("Backend connection error:", error);
      setApiStatus("Connection failed");
      return false;
    }
  };

  const loadFiles = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/files`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setFiles(Array.isArray(data.files) ? data.files : []);
    } catch (error) {
      console.error("Files loading error:", error);
    }
  };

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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || `HTTP ${response.status}`);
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

  const deleteFile = async (fileId) => {
    if (!window.confirm("Are you sure you want to delete this file?")) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/files/${encodeURIComponent(fileId)}`,
        { method: "DELETE" }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Delete failed");

      setSelectedFile(null);
      setFileResult("");
      await loadFiles();
      alert("File deleted successfully!");
    } catch (error) {
      alert("Delete failed: " + error.message);
    }
  };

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
          headers: { "Content-Type": "application/json" },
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

  const savePrompt = () => {
    if (!promptText.trim()) {
      alert("Write a prompt first.");
      return;
    }

    const updated = [
      { text: promptText, date: new Date().toLocaleString() },
      ...savedPrompts,
    ];

    setSavedPrompts(updated);
    localStorage.setItem("savedPrompts", JSON.stringify(updated));
    setPromptText("");
    alert("Prompt saved successfully!");
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  const downloadReport = (text) => {
    const blob = new Blob([text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "research-report.md";
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderReport = () => {
    if (!report) return null;

    return (
      <div className="report-panel">
        <div className="report-heading">
          <div className="report-heading-icon">
            <FileText size={21} />
          </div>
          <div>
            <span className="section-kicker">AI GENERATED OUTPUT</span>
            <h3>Research Report</h3>
          </div>
          <span className="report-status">
            <span className="status-dot" /> Completed
          </span>
        </div>

        <div className="report-body">
          <pre>{report}</pre>
        </div>

        <div className="report-actions">
          <button className="secondary-btn" onClick={() => copyText(report)}>
            <Clipboard size={16} /> Copy
          </button>
          <button className="secondary-btn" onClick={() => downloadReport(report)}>
            <Download size={16} /> Download
          </button>
        </div>
      </div>
    );
  };

  const renderResearchInput = (chatMode = false) => (
    <div className={`research-composer ${chatMode ? "chat-composer" : ""}`}>
      <div className="composer-top">
        <Sparkles size={17} />
        <span>
          {chatMode
            ? "Ask your AI research assistant"
            : "Research workspace"}
        </span>
        <span className="composer-model">AI Research Agent</span>
      </div>

      <textarea
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={
          chatMode
            ? "Ask anything... your AI assistant is ready."
            : "Describe what you want to research. Be as specific as you like..."
        }
      />

      <div className="composer-bottom">
        <span className="composer-hint">
          <ShieldCheck size={14} /> AI-powered research
        </span>
        <button
          className="primary-btn"
          onClick={generateResearch}
          disabled={loading}
        >
          {loading ? (
            <><RefreshCw size={16} className="spin" /> Researching...</>
          ) : (
            <><Send size={16} /> {chatMode ? "Send message" : "Generate report"}</>
          )}
        </button>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <>
      <div className="dashboard-hero">
        <div className="hero-content">
          <span className="hero-eyebrow">
            <Sparkles size={14} /> YOUR INTELLIGENT WORKSPACE
          </span>
          <h1>Research smarter.<br /><span>Discover more.</span></h1>
          <p>
            Your AI-powered research companion. Explore topics, analyze
            information and turn questions into meaningful insights.
          </p>
          <button className="hero-btn" onClick={() => setPage("Chatbots")}>
            Start researching <ArrowUpRight size={17} />
          </button>
        </div>

        <div className="hero-art">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-brain">
            <BrainCircuit size={76} />
          </div>
          <div className="floating-chip chip-one"><Sparkles size={15} /> AI Insights</div>
          <div className="floating-chip chip-two"><Search size={15} /> Smart Search</div>
          <div className="floating-chip chip-three"><FileText size={15} /> Reports</div>
        </div>
      </div>

      <div className="stats-grid">
        {[
          { label: "Research reports", value: researchHistory.length, icon: FileText, note: "Generated reports" },
          { label: "Uploaded files", value: files.length, icon: Folder, note: "Your documents" },
          { label: "Saved prompts", value: savedPrompts.length, icon: MessageSquareText, note: "Prompt collection" },
          { label: "AI assistant", value: "Active", icon: Bot, note: "Ready to help" },
        ].map((item) => (
          <div className="stat-card" key={item.label}>
            <div className="stat-top">
              <div className="stat-icon"><item.icon size={20} /></div>
              <ArrowUpRight size={16} className="stat-arrow" />
            </div>
            <p>{item.label}</p>
            <h2>{item.value}</h2>
            <span>{item.note}</span>
          </div>
        ))}
      </div>

      <div className="section-title-row">
        <div>
          <span className="section-kicker">GET STARTED</span>
          <h2>Your research workspace</h2>
          <p>Start with a question or choose one of your AI tools.</p>
        </div>
      </div>

      <div className="dashboard-workspace">
        <div className="content-card main-research-card">
          <div className="card-heading">
            <div className="card-heading-icon purple-icon"><BrainCircuit size={21} /></div>
            <div>
              <h3>AI Research Assistant</h3>
              <p>Turn your questions into structured research.</p>
            </div>
          </div>

          {renderResearchInput()}

          <div className="suggestion-area">
            <span>TRY ASKING</span>
            <div className="suggestion-list">
              {suggestions.map((item) => (
                <button key={item} onClick={() => setQuery(item)}>
                  <Sparkles size={13} /> {item}
                </button>
              ))}
            </div>
          </div>
          {renderReport()}
        </div>

        <div className="quick-tools-card">
          <span className="section-kicker">QUICK ACCESS</span>
          <h3>Explore AI tools</h3>
          <button onClick={() => setPage("Chatbots")}>
            <div className="tool-icon purple-icon"><MessagesSquare /></div>
            <div><strong>AI Chatbot</strong><span>Ask and explore ideas</span></div>
            <ChevronRight size={17} />
          </button>
          <button onClick={() => setPage("Files")}>
            <div className="tool-icon blue-icon"><Folder /></div>
            <div><strong>My Documents</strong><span>Manage your research files</span></div>
            <ChevronRight size={17} />
          </button>
          <button onClick={() => setPage("File Magician")}>
            <div className="tool-icon pink-icon"><Sparkles /></div>
            <div><strong>File Magician</strong><span>Analyze your documents</span></div>
            <ChevronRight size={17} />
          </button>
          <button onClick={() => setPage("Prompts")}>
            <div className="tool-icon green-icon"><Lightbulb /></div>
            <div><strong>Prompt Library</strong><span>Reuse saved prompts</span></div>
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="content-card recent-card">
        <div className="section-heading">
          <div>
            <span className="section-kicker">YOUR ACTIVITY</span>
            <h3>Recent research</h3>
          </div>
          <button className="text-btn" onClick={() => setPage("Research History")}>
            View all <ArrowUpRight size={15} />
          </button>
        </div>

        {researchHistory.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><FileSearch size={24} /></div>
            <strong>No research activity yet</strong>
            <p>Your generated reports will appear here.</p>
          </div>
        ) : (
          researchHistory.slice(0, 4).map((item, index) => (
            <div className="recent-item" key={index}>
              <div className="recent-file-icon"><FileText size={18} /></div>
              <div className="recent-item-text">
                <strong>{item.query}</strong>
                <span><Clock size={13} /> {item.date}</span>
              </div>
              <button
                className="secondary-btn"
                onClick={() => {
                  setQuery(item.query);
                  setReport(item.report);
                  setPage("Dashboard");
                }}
              >
                Open report
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );

  const renderChatbot = () => (
    <div className="chat-page">
      <div className="chat-intro">
        <div className="chatbot-avatar"><BrainCircuit size={29} /></div>
        <span className="section-kicker">YOUR AI ASSISTANT</span>
        <h1>What can I help you research?</h1>
        <p>Ask questions, explore complex topics and generate detailed research reports.</p>
      </div>

      {!report && !loading && (
        <div className="chat-suggestions">
          {[
            { icon: Globe, title: "Explore a topic", desc: "Research any subject in depth", prompt: "Explain the latest developments in artificial intelligence." },
            { icon: FileSearch, title: "Analyze a subject", desc: "Understand key trends and insights", prompt: "Analyze the current trends in cloud computing." },
            { icon: Lightbulb, title: "Discover ideas", desc: "Find ideas and new perspectives", prompt: "What are some emerging technology research areas?" },
          ].map((item) => (
            <button key={item.title} onClick={() => setQuery(item.prompt)}>
              <item.icon size={20} />
              <strong>{item.title}</strong>
              <span>{item.desc}</span>
            </button>
          ))}
        </div>
      )}

      <div className="chat-workspace">
        {report && (
          <div className="chat-user-question">
            <div className="avatar">G</div>
            <div><span>You asked</span><p>{query}</p></div>
          </div>
        )}
        {loading && (
          <div className="thinking-state">
            <div className="chatbot-avatar small"><BrainCircuit size={20} /></div>
            <div><strong>Researching your question...</strong><span>Gathering information and preparing your report.</span></div>
            <RefreshCw className="spin" size={17} />
          </div>
        )}
        {renderReport()}
      </div>

      {renderResearchInput(true)}
      <p className="chat-disclaimer">
        <ShieldCheck size={13} /> AI-generated responses may need verification.
      </p>
    </div>
  );

  const renderPage = () => {
    switch (page) {
      case "Dashboard":
        return renderDashboard();

      case "Chatbots":
        return renderChatbot();

      case "Files":
        return (
          <div className="page-stack">
            <div className="page-intro">
              <span className="section-kicker">DOCUMENT WORKSPACE</span>
              <h1>My Files</h1>
              <p>Upload, organize and manage your research documents.</p>
            </div>
            <div className="content-card">
              <div className="section-heading">
                <div className="card-heading">
                  <div className="card-heading-icon blue-icon"><Folder /></div>
                  <div><h3>Document library</h3><p>{files.length} documents in your workspace</p></div>
                </div>
                <button className="secondary-btn" onClick={loadFiles}><RefreshCw size={16} /> Refresh</button>
              </div>
              <label className="upload-area">
                <div className="upload-icon"><Upload size={27} /></div>
                <strong>{uploading ? "Uploading files..." : "Upload your documents"}</strong>
                <span>Click to browse PDF, DOCX and TXT files</span>
                <input type="file" accept=".pdf,.docx,.txt" multiple onChange={uploadFiles} disabled={uploading} />
              </label>
              <div className="section-heading file-list-heading">
                <h3>Uploaded documents</h3><span className="count-pill">{files.length} files</span>
              </div>
              {files.length === 0 ? (
                <div className="empty-state"><Folder size={25} /><strong>No documents uploaded</strong><p>Upload a document to get started.</p></div>
              ) : (
                files.map((file) => (
                  <div className="file-row" key={file.id}>
                    <div className="file-type-icon"><FileText size={20} /></div>
                    <div className="file-row-info"><strong>{file.name}</strong><span>Document</span></div>
                    <button className="secondary-btn" onClick={() => { setSelectedFile(file); setPage("File Magician"); setFileResult(""); }}>Open</button>
                    <button className="icon-action danger-action" onClick={() => deleteFile(file.id)} title="Delete file"><Trash2 size={17} /></button>
                  </div>
                ))
              )}
            </div>
          </div>
        );

      case "Prompts":
        return (
          <div className="page-stack">
            <div className="page-intro">
              <span className="section-kicker">PROMPT MANAGEMENT</span>
              <h1>Prompt Library</h1>
              <p>Save and reuse your favourite AI prompts.</p>
            </div>
            <div className="content-card">
              <div className="card-heading">
                <div className="card-heading-icon purple-icon"><MessageSquareText /></div>
                <div><h3>Create a prompt</h3><p>Build your personal collection of reusable prompts.</p></div>
              </div>
              <textarea value={promptText} onChange={(e) => setPromptText(e.target.value)} placeholder="Write your prompt here..." />
              <button className="primary-btn" onClick={savePrompt}><Plus size={17} /> Save prompt</button>
            </div>
            <div className="content-card">
              <div className="section-heading"><h3>Saved prompts</h3><span className="count-pill">{savedPrompts.length} prompts</span></div>
              {savedPrompts.length === 0 ? (
                <div className="empty-state"><Lightbulb size={25} /><strong>Your prompt library is empty</strong><p>Save a prompt to see it here.</p></div>
              ) : savedPrompts.map((prompt, index) => (
                <div className="prompt-row" key={index}>
                  <div className="prompt-row-icon"><MessageSquareText size={18} /></div>
                  <div className="prompt-row-info"><p>{prompt.text}</p><span>{prompt.date}</span></div>
                  <button className="secondary-btn" onClick={() => { setQuery(prompt.text); setPage("Chatbots"); }}>Use prompt</button>
                </div>
              ))}
            </div>
          </div>
        );

      case "File Magician":
        return (
          <div className="page-stack">
            <div className="page-intro">
              <span className="section-kicker">AI DOCUMENT INTELLIGENCE</span>
              <h1>File Magician</h1>
              <p>Understand your documents with AI-powered analysis.</p>
            </div>
            <div className="content-card">
              <div className="card-heading">
                <div className="card-heading-icon pink-icon"><Sparkles /></div>
                <div><h3>Document assistant</h3><p>Select a file and choose what you want the AI to do.</p></div>
              </div>
              <label className="field-label">Select a document</label>
              <select value={selectedFile?.id || ""} onChange={(e) => { const file = files.find((item) => String(item.id) === e.target.value); setSelectedFile(file || null); setFileResult(""); }}>
                <option value="">Choose uploaded document</option>
                {files.map((file) => <option key={file.id} value={file.id}>{file.name}</option>)}
              </select>
              <div className="feature-grid">
                <div><FileText /><strong>Summarize</strong><span>Get a clear overview.</span></div>
                <div><Search /><strong>Ask questions</strong><span>Find answers in your file.</span></div>
                <div><BrainCircuit /><strong>Analyze</strong><span>Discover key insights.</span></div>
              </div>
              <label className="field-label">Choose an action</label>
              <select value={fileAction} onChange={(e) => setFileAction(e.target.value)}>
                <option value="summarize">Summarize</option>
                <option value="key_points">Extract Key Points</option>
                <option value="analyze">Analyze Document</option>
                <option value="ask">Ask a Question</option>
              </select>
              {fileAction === "ask" && <textarea value={fileQuestion} onChange={(e) => setFileQuestion(e.target.value)} placeholder="Ask a question about your document..." />}
              <button className="primary-btn" onClick={processFile} disabled={fileLoading || !selectedFile}>
                <Sparkles size={17} /> {fileLoading ? "Processing..." : "Process document"}
              </button>
              {fileResult && (
                <div className="report-panel">
                  <div className="report-heading"><FileText size={20} /><h3>Document result</h3></div>
                  <div className="report-body"><pre>{fileResult}</pre></div>
                  <button className="secondary-btn" onClick={() => copyText(fileResult)}><Clipboard size={16} /> Copy result</button>
                </div>
              )}
            </div>
          </div>
        );

      case "Research History":
        return (
          <div className="page-stack">
            <div className="page-intro">
              <span className="section-kicker">YOUR RESEARCH ARCHIVE</span>
              <h1>Research History</h1>
              <p>Revisit your previously generated research reports.</p>
            </div>
            <div className="content-card">
              <div className="section-heading"><h3>Previous research</h3><span className="count-pill">{researchHistory.length} reports</span></div>
              {researchHistory.length === 0 ? (
                <div className="empty-state">
                  <History size={25} />
                  <strong>No research history yet</strong>
                  <p>Your generated reports will appear here.</p>
                  <button className="primary-btn" onClick={() => setPage("Chatbots")}>Start researching</button>
                </div>
              ) : researchHistory.map((item, index) => (
                <div className="recent-item" key={index}>
                  <div className="recent-file-icon"><FileText size={18} /></div>
                  <div className="recent-item-text"><strong>{item.query}</strong><span><Clock size={13} /> {item.date}</span></div>
                  <button className="secondary-btn" onClick={() => { setQuery(item.query); setReport(item.report); setPage("Dashboard"); }}>View report</button>
                </div>
              ))}
            </div>
          </div>
        );

      case "My Profile":
        return (
          <div className="page-stack">
            <div className="page-intro">
              <span className="section-kicker">ACCOUNT</span>
              <h1>My Profile</h1>
              <p>Manage your workspace profile.</p>
            </div>
            <div className="content-card profile-card">
              <div className="avatar large">G</div>
              <h2>Gnanyasiri</h2>
              <p>Administrator</p>
              <p>{email}</p>
              <button className="secondary-btn" onClick={logout}><LogOut size={17} /> Logout</button>
            </div>
          </div>
        );

      case "Settings":
        return (
          <div className="page-stack">
            <div className="page-intro">
              <span className="section-kicker">PREFERENCES</span>
              <h1>Settings</h1>
              <p>Workspace configuration and preferences.</p>
            </div>
            <div className="content-card">
              <div className="card-heading">
                <div className="card-heading-icon purple-icon"><Settings /></div>
                <div><h3>Workspace settings</h3><p>Your workspace settings will be available here.</p></div>
              </div>
            </div>
          </div>
        );

      default:
        return <div className="content-card"><h2>{page}</h2></div>;
    }
  };

  if (!loggedIn) {
    return (
      <div className="login-page">
        <div className="login-visual">
          <div className="login-visual-brand">
            <div className="brand-mark"><BrainCircuit /></div>
            <span>Research<span>AI</span></span>
          </div>
          <div className="login-visual-content">
            <span className="hero-eyebrow"><Sparkles size={14} /> INTELLIGENCE. REIMAGINED.</span>
            <h1>Turn curiosity<br />into <span>discovery.</span></h1>
            <p>Your AI-powered workspace for smarter research, deeper insights and better decisions.</p>
            <div className="login-feature-list">
              <div><Search size={17} /><span>Intelligent research assistant</span></div>
              <div><FileText size={17} /><span>Structured AI-generated reports</span></div>
              <div><BrainCircuit size={17} /><span>AI-powered document analysis</span></div>
            </div>
          </div>
          <span className="login-visual-footer">YOUR PERSONAL AI RESEARCH WORKSPACE</span>
        </div>

        <div className="login-form-side">
          <form className="login-card" onSubmit={login}>
            <div className="login-mobile-brand">
              <div className="brand-mark"><BrainCircuit /></div>
              <strong>ResearchAI</strong>
            </div>
            <span className="section-kicker">WELCOME BACK</span>
            <h2>Sign in to your workspace</h2>
            <p>Enter your details to continue your research journey.</p>
            <label>Email address</label>
            <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <label>Password</label>
            <input type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button className="primary-btn full-btn" type="submit">Sign in to workspace <ChevronRight size={18} /></button>
            <div className="login-security"><ShieldCheck size={15} /> Your personal AI workspace</div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-layout ${sidebarOpen ? "" : "sidebar-closed"}`}>
      <aside className={`sidebar ${sidebarOpen ? "" : "collapsed"}`}>
        <div className="brand">
          <div className="brand-mark"><BrainCircuit size={22} /></div>
          {sidebarOpen && <span>Research<span className="brand-light">AI</span></span>}
          <button className="toggle-btn" onClick={() => setSidebarOpen(!sidebarOpen)} title="Toggle sidebar">
            {sidebarOpen ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}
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
              {sidebarOpen && page === name && <span className="nav-active-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          {sidebarOpen && <p className="nav-label">PREFERENCES</p>}
          <button
            className={`nav-item ${page === "Settings" ? "active" : ""}`}
            onClick={() => setPage("Settings")}
          >
            <Settings size={19} />
            {sidebarOpen && <span>Settings</span>}
          </button>
          <button
            className={`nav-item ${page === "My Profile" ? "active" : ""}`}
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
            <button className="logout-btn" onClick={logout} title="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>{page}</strong>
          </div>
          <div className="top-actions">
            <div className="backend-indicator">
              <span className={`status-dot ${apiStatus === "Connected" ? "online" : ""}`} />
              {apiStatus === "Connected" ? "System online" : "Checking system"}
            </div>
            <button className="icon-btn" title="Notifications"><Bell size={19} /></button>
            <button className="top-user" onClick={() => setPage("My Profile")}>
              <div className="avatar">G</div>
              <strong>Gnanyasiri</strong>
            </button>
          </div>
        </header>

        <section className="page-content">
          {renderPage()}
          <footer className="app-footer">
            <span><BrainCircuit size={15} /> ResearchAI</span>
            <span>Powered by AI · Built for discovery</span>
          </footer>
        </section>
      </main>
    </div>
  );
}

export default App;
