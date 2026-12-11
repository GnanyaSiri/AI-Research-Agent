
import React, { useState } from "react";
import {
  LayoutDashboard, MessagesSquare, Folder, MessageSquareText,
  Code, History, Settings, UserRound, LogOut, BrainCircuit,
  Search, Bell, Plus, Menu, Send, FileText, Sparkles,
  Upload, ChevronRight
} from "lucide-react";
import "./App.css";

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
  const [email, setEmail] = useState(
    localStorage.getItem("aiEmail") || ""
  );
  const [password, setPassword] = useState("");
  const [query, setQuery] = useState("");
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [researchHistory, setResearchHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("researchHistory") || "[]");
    } catch {
      return [];
    }
  });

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
  };

  const generateResearch = async () => {
    if (!query.trim()) {
      alert("Please enter a research question");
      return;
    }

    setLoading(true);
    setReport("");

    try {
      const response = await fetch("http://127.0.0.1:8000/research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        throw new Error("Research API failed");
      }

      const data = await response.json();
      const result = data.research_report || "No report generated.";

      setReport(result);

      const updatedHistory = [
        { query, report: result, date: new Date().toLocaleString() },
        ...researchHistory,
      ];

      setResearchHistory(updatedHistory);
      localStorage.setItem(
        "researchHistory",
        JSON.stringify(updatedHistory)
      );
    } catch (error) {
      console.error(error);
      alert(
        "Backend connection failed. Make sure FastAPI is running on port 8000."
      );
    } finally {
      setLoading(false);
    }
  };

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
                ["Uploaded Files", "0", Folder],
                ["AI Chatbots", "1", MessagesSquare],
                ["Saved Prompts", "0", MessageSquareText],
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

              {report && (
                <div className="report">
                  <h3>Research Report</h3>
                  <pre>{report}</pre>
                  <button
                    className="secondary-btn"
                    onClick={() => navigator.clipboard.writeText(report)}
                  >
                    Copy Report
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
                    Download Report
                  </button>
                </div>
              )}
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

            {report && <div className="report"><pre>{report}</pre></div>}
          </div>
        );

      case "Files":
        return (
          <div className="content-card">
            <h2><Folder /> My Files</h2>
            <p>Choose documents from your computer.</p>

            <label className="upload-area">
              <Upload size={32} />
              <strong>Click to select files</strong>
              <span>PDF, DOCX and TXT files</span>
              <input type="file" multiple />
            </label>
          </div>
        );

      case "Prompts":
        return (
          <div className="content-card">
            <h2><MessageSquareText /> Prompt Library</h2>
            <p>Write and save your favourite AI prompts.</p>
            <textarea placeholder="Write your prompt here..." />
            <button
              className="primary-btn"
              onClick={() => alert("Prompt saving will be added in the next stage.")}
            >
              <Plus size={17} /> Save Prompt
            </button>
          </div>
        );

      case "File Magician":
        return (
          <div className="content-card">
            <h2><Sparkles /> File Magician</h2>
            <p>AI-powered document assistant.</p>

            <div className="feature-grid">
              <div><FileText /><strong>Summarize Files</strong><span>Get short summaries.</span></div>
              <div><Search /><strong>Ask Documents</strong><span>Find answers in files.</span></div>
              <div><BrainCircuit /><strong>Analyze Content</strong><span>Understand key insights.</span></div>
            </div>

            <p className="muted">
              Document processing will be connected in the next stage.
            </p>
          </div>
        );

      case "API":
        return (
          <div className="content-card">
            <h2><Code /> API Management</h2>
            <p>Available backend API endpoints.</p>
            <div className="api-row"><strong>POST /research</strong><span>Generate research</span></div>
            <div className="api-row"><strong>GET /health</strong><span>Backend health</span></div>
            <div className="api-row"><strong>GET /test-ai</strong><span>AI connection</span></div>
            <p className="muted">API key management is a future feature.</p>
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
        return <div className="content-card"><h2>{page}</h2></div>;
    }
  };

  if (!loggedIn) {
    return (
      <div className="login-page">
        <form className="login-card" onSubmit={login}>
          <div className="brand-logo"><BrainCircuit size={32} /></div>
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

  return (
    <div className="app-layout">
      <aside className={`sidebar ${sidebarOpen ? "" : "collapsed"}`}>
        <div className="brand">
          <BrainCircuit size={29} />
          {sidebarOpen && (
            <span>Research<span className="brand-light">AI</span></span>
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
          <button className="nav-item" onClick={() => setPage("Settings")}>
            <Settings size={19} />
            {sidebarOpen && <span>Settings</span>}
          </button>

          <button className="nav-item" onClick={() => setPage("My Profile")}>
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
            Workspace <ChevronRight size={15} />
            <strong>{page}</strong>
          </div>

          <div className="top-actions">
            <button className="icon-btn"><Bell size={19} /></button>
            <button className="top-user" onClick={() => setPage("My Profile")}>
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
