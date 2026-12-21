import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { apiClient, tokenStorage } from "../../../api/apiClient";
import { env } from "../../../config/env";
import { ENDPOINTS } from "../../../api/endpoints";
import "./ChatWidget.css";

const WELCOME_CARDS = [
  {
    title: "Foundation Progress",
    desc: "View completed vs pending foundations",
    prompt: "Show foundation progress graph",
  },
  {
    title: "Tower Readiness",
    desc: "Identify blocked or pending towers",
    prompt: "Which towers are blocked?",
  },
  {
    title: "Gang Availability",
    desc: "Check available gangs and locations",
    prompt: "How many gangs are available?",
  },
  {
    title: "Project Overview",
    desc: "Get overall project readiness summary",
    prompt: "Show project readiness summary",
  },
];

const SUGGESTED_PROMPTS = WELCOME_CARDS.map((c) => c.prompt);

const markdownComponents = {
  table: ({ children }) => (
    <div className="chat-widget__table-wrap">
      <table>{children}</table>
    </div>
  ),
};

function ChatChart({ chart }) {
  const [showInfo, setShowInfo] = useState(false);
  if (!chart || !Array.isArray(chart.data) || chart.data.length === 0) return null;

  const maxVal = Math.max(1, ...chart.data.map((d) => Number(d.total ?? d.value) || 0));
  const total = chart.data.reduce((s, d) => s + (Number(d.value) || 0), 0) || 1;
  const palette = ["#6d28d9", "#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#14b8a6"];

  return (
    <div className="chat-widget__chart">
      <div className="chat-widget__chart-head">
        <strong className="chat-widget__chart-title">{chart.title || "Chart"}</strong>
        <button
          type="button"
          className="chat-widget__chart-toggle"
          onClick={() => setShowInfo((v) => !v)}
          title="Toggle Chart Summary"
          aria-label="Toggle Chart Summary"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
          <span>Summary</span>
        </button>
      </div>

      {showInfo && (
        <div className="chat-widget__chart-summary">
          {chart.data.map((d, i) => (
            <div key={i}>
              <strong>{d.label}:</strong> {d.total != null ? `${d.value}/${d.total}` : d.value} (
              {Math.round(((Number(d.value) || 0) / (Number(d.total) || total)) * 100)}%)
            </div>
          ))}
        </div>
      )}

      {chart.type === "pie" ? (
        <div className="chat-widget__pie-wrap">
          <svg width="116" height="116" viewBox="0 0 32 32" style={{ transform: "rotate(-90deg)", flexShrink: 0 }}>
            {(() => {
              const r = 10;
              const circ = 2 * Math.PI * r;
              let offset = 0;
              return chart.data.map((d, i) => {
                const len = ((Number(d.value) || 0) / total) * circ;
                const el = (
                  <circle
                    key={i}
                    r={r}
                    cx="16"
                    cy="16"
                    fill="transparent"
                    stroke={d.color || palette[i % palette.length]}
                    strokeWidth="12"
                    strokeDasharray={`${len} ${circ - len}`}
                    strokeDashoffset={-offset}
                  />
                );
                offset += len;
                return el;
              });
            })()}
          </svg>
          <div className="chat-widget__pie-legend">
            {chart.data.map((d, i) => (
              <div key={i} className="chat-widget__pie-item">
                <span className="chat-widget__pie-dot" style={{ background: d.color || palette[i % palette.length] }} />
                <span>
                  {d.label}: <strong>{d.total != null ? `${d.value}/${d.total}` : d.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : chart.type === "line" ? (
        <svg width="100%" height="165" viewBox="0 0 360 150">
          <line x1="38" y1="14" x2="38" y2="112" stroke="#cbd5e1" strokeWidth="1" />
          <line x1="38" y1="112" x2="345" y2="112" stroke="#cbd5e1" strokeWidth="1" />
          {(() => {
            const n = chart.data.length;
            const step = n > 1 ? 260 / (n - 1) : 0;
            const pts = chart.data.map((d, i) => {
              const x = n > 1 ? 58 + i * step : 190;
              const y = 112 - Math.round(((Number(d.value) || 0) / maxVal) * 86);
              return { x, y, d };
            });
            const poly = pts.map((p) => `${p.x},${p.y}`).join(" ");
            return (
              <>
                <polyline fill="none" stroke="#6d28d9" strokeWidth="2.2" points={poly} />
                {pts.map((p, i) => (
                  <g key={i}>
                    <circle cx={p.x} cy={p.y} r="4" fill={p.d.color || palette[i % palette.length]} stroke="#ffffff" strokeWidth="1.5" />
                    <text x={p.x} y={p.y - 7} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#334155">
                      {p.d.total != null ? `${p.d.value}/${p.d.total}` : p.d.value}
                    </text>
                    <text x={p.x} y="126" textAnchor="middle" fontSize="9" fill="#64748b">
                      {String(p.d.label).slice(0, 12)}
                    </text>
                  </g>
                ))}
              </>
            );
          })()}
          {chart.yLabel && (
            <text x="12" y="64" textAnchor="middle" fontSize="9" fill="#64748b" transform="rotate(-90 12 64)">
              {chart.yLabel}
            </text>
          )}
          {chart.xLabel && (
            <text x="190" y="143" textAnchor="middle" fontSize="9" fill="#64748b">
              {chart.xLabel}
            </text>
          )}
        </svg>
      ) : (
        <svg width="100%" height="165" viewBox="0 0 360 150">
          <line x1="38" y1="14" x2="38" y2="112" stroke="#cbd5e1" strokeWidth="1" />
          <line x1="38" y1="112" x2="345" y2="112" stroke="#cbd5e1" strokeWidth="1" />
          {chart.data.map((d, i) => {
            const barW = Math.min(44, Math.floor(270 / chart.data.length) - 12);
            const x = 52 + i * (barW + 16);
            const h = Math.round(((Number(d.value) || 0) / maxVal) * 86);
            const y = 112 - h;
            const hasTotal = d.total != null && Number(d.total) > 0;
            const totalH = hasTotal ? Math.round((Number(d.total) / maxVal) * 86) : h;
            const totalY = 112 - totalH;
            const labelY = Math.min(y, totalY) - 4;
            return (
              <g key={i}>
                {hasTotal && <rect x={x} y={totalY} width={barW} height={totalH} rx="4" fill="#e2e8f0" />}
                <rect x={x} y={y} width={barW} height={h} rx="4" fill={d.color || palette[i % palette.length]} />
                <text x={x + barW / 2} y={labelY} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#334155">
                  {d.total != null ? `${d.value}/${d.total}` : d.value}
                </text>
                <text x={x + barW / 2} y="126" textAnchor="middle" fontSize="9" fill="#64748b">
                  {String(d.label).slice(0, 12)}
                </text>
              </g>
            );
          })}
          {chart.yLabel && (
            <text x="12" y="64" textAnchor="middle" fontSize="9" fill="#64748b" transform="rotate(-90 12 64)">
              {chart.yLabel}
            </text>
          )}
          {chart.xLabel && (
            <text x="190" y="143" textAnchor="middle" fontSize="9" fill="#64748b">
              {chart.xLabel}
            </text>
          )}
        </svg>
      )}
    </div>
  );
}

function renderMessageBody(content) {
  const regex = /```chart\s*([\s\S]*?)```/g;
  const matches = [...content.matchAll(regex)];
  if (matches.length === 0) {
    return (
      <div className="chat-widget__md">
        <ReactMarkdown components={markdownComponents}>{content}</ReactMarkdown>
      </div>
    );
  }
  const parts = [];
  let lastIdx = 0;
  matches.forEach((m, i) => {
    const start = m.index ?? 0;
    const before = content.slice(lastIdx, start).trim();
    if (before) {
      parts.push(
        <div key={`md-${i}`} className="chat-widget__md">
          <ReactMarkdown components={markdownComponents}>{before}</ReactMarkdown>
        </div>
      );
    }
    let chartData = null;
    try {
      chartData = JSON.parse(m[1].trim());
    } catch {
      chartData = null;
    }
    if (chartData) {
      parts.push(<ChatChart key={`chart-${i}`} chart={chartData} />);
    }
    lastIdx = start + m[0].length;
  });
  const tail = content.slice(lastIdx).trim();
  if (tail) {
    parts.push(
      <div key="md-tail" className="chat-widget__md">
        <ReactMarkdown components={markdownComponents}>{tail}</ReactMarkdown>
      </div>
    );
  }
  return <>{parts}</>;
}

function getDateGroup(dateStr) {
  if (!dateStr) return "Recent";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "Recent";
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((startOfToday - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays <= 7) return "Previous 7 Days";
  return "Older";
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [sessions, setSessions] = useState([]);
  const [sessionSearch, setSessionSearch] = useState("");
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [menuState, setMenuState] = useState(null);
  const [renamingId, setRenamingId] = useState(null);
  const [renameText, setRenameText] = useState("");
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [messages, setMessages] = useState([]);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [editText, setEditText] = useState("");
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const messagesRef = useRef(null);
  const endRef = useRef(null);
  const textareaRef = useRef(null);
  const nearBottomRef = useRef(true);

  const loadSessions = () => {
    apiClient
      .get(ENDPOINTS.CHAT.SESSIONS)
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.data || [];
        setSessions(Array.isArray(list) ? list : []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    const onOpen = () => {
      setOpen(true);
      setMaximized(true);
      setShowHistory(window.innerWidth > 768);
    };
    window.addEventListener("open-ai-chat", onOpen);
    return () => window.removeEventListener("open-ai-chat", onOpen);
  }, []);

  useEffect(() => {
    if (open) {
      loadSessions();
      if (projects.length === 0) {
        apiClient
          .get(ENDPOINTS.PROJECTS.DROPDOWN)
          .then((res) => {
            const list = res?.data?.content || res?.data || [];
            setProjects(Array.isArray(list) ? list : []);
          })
          .catch(() => {});
      }
    }
  }, [open, projects.length]);

  useEffect(() => {
    if (nearBottomRef.current) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  useEffect(() => {
    if (!menuState) return;
    const close = () => setMenuState(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [menuState]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(150, Math.max(36, el.scrollHeight))}px`;
  }, [input]);

  const handleScroll = () => {
    const el = messagesRef.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    nearBottomRef.current = dist < 90;
    setShowScrollBtn(dist > 140);
  };

  const scrollToBottom = () => {
    nearBottomRef.current = true;
    endRef.current?.scrollIntoView({ behavior: "smooth" });
    setShowScrollBtn(false);
  };

  const startNewChat = () => {
    setActiveSessionId(null);
    setMenuState(null);
    setEditingMessage(null);
    setMessages([]);
    if (window.innerWidth <= 768) setShowHistory(false);
  };

  const selectSession = async (sessionId) => {
    setMenuState(null);
    setEditingMessage(null);
    setActiveSessionId(sessionId);
    if (window.innerWidth <= 768) setShowHistory(false);
    try {
      const res = await apiClient.get(ENDPOINTS.CHAT.SESSION_MESSAGES(sessionId));
      const rows = Array.isArray(res) ? res : res?.data || [];
      setMessages(
        Array.isArray(rows)
          ? rows.map((r) => ({
              messageId: r.messageId,
              role: r.fromMessage === "USER" ? "user" : "assistant",
              content: r.messageContent,
            }))
          : []
      );
      nearBottomRef.current = true;
    } catch {
      // keep current messages on error
    }
  };

  const handleTogglePin = async (sessionId) => {
    setMenuState(null);
    try {
      await apiClient.patch(ENDPOINTS.CHAT.SESSION_PIN(sessionId));
      loadSessions();
    } catch {
      // ignore
    }
  };

  const handleStartRename = (s) => {
    setMenuState(null);
    setRenamingId(s.sessionId);
    setRenameText(s.title || "");
  };

  const handleSaveRename = async (sessionId) => {
    const clean = renameText.trim();
    if (!clean) {
      setRenamingId(null);
      return;
    }
    try {
      await apiClient.patch(ENDPOINTS.CHAT.SESSION_RENAME(sessionId), { title: clean });
      setRenamingId(null);
      loadSessions();
    } catch {
      setRenamingId(null);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    setMenuState(null);
    try {
      await apiClient.delete(ENDPOINTS.CHAT.SESSION_DELETE(sessionId));
      if (activeSessionId === sessionId) startNewChat();
      loadSessions();
    } catch {
      // ignore
    }
  };

  const handleCopyMessage = (text, idx) => {
    navigator.clipboard?.writeText(text || "");
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const runStream = async ({ promptText, history, userIdx, assistantIdx, editMessageId }) => {
    setStreaming(true);
    nearBottomRef.current = true;
    try {
      const token = tokenStorage.get();
      const res = await fetch(`${env.API_BASE_URL}${ENDPOINTS.CHAT.STREAM}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          projectId: projectId || null,
          sessionId: activeSessionId || null,
          editMessageId: editMessageId || null,
          message: promptText,
          history,
        }),
      });
      if (!res.ok || !res.body) throw new Error(`Unable to reach KPIL AI (status ${res.status}).`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          try {
            const parsed = JSON.parse(jsonStr);
            if (parsed.sessionId) setActiveSessionId(parsed.sessionId);
            if (parsed.userMessageId) {
              setMessages((prev) => {
                const updated = [...prev];
                if (updated[userIdx]) updated[userIdx] = { ...updated[userIdx], messageId: parsed.userMessageId };
                return updated;
              });
            }
            if (parsed.agentMessageId) {
              setMessages((prev) => {
                const updated = [...prev];
                if (updated[assistantIdx]) updated[assistantIdx] = { ...updated[assistantIdx], messageId: parsed.agentMessageId };
                return updated;
              });
            }
            if (parsed.status) {
              setMessages((prev) => {
                const updated = [...prev];
                if (updated[assistantIdx]) updated[assistantIdx] = { ...updated[assistantIdx], statusText: parsed.status };
                return updated;
              });
            }
            if (parsed.error) {
              setMessages((prev) => {
                const updated = [...prev];
                if (updated[assistantIdx]) updated[assistantIdx] = { ...updated[assistantIdx], isError: true, content: "Unable to generate a response right now. Please try again." };
                return updated;
              });
            }
            if (parsed.token) {
              setMessages((prev) => {
                const updated = [...prev];
                const target = updated[assistantIdx];
                if (target) updated[assistantIdx] = { ...target, isError: false, content: (target.content || "") + parsed.token };
                return updated;
              });
            }
          } catch {
            // Ignore partial SSE chunk
          }
        }
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        if (updated[assistantIdx]) {
          updated[assistantIdx] = {
            ...updated[assistantIdx],
            role: "assistant",
            isError: true,
            content: "Connection interrupted while contacting KPIL AI. Please retry.",
          };
        }
        return updated;
      });
    } finally {
      setStreaming(false);
      loadSessions();
    }
  };

  const handleSaveEdit = async () => {
    if (!editingMessage || streaming) return;
    const q = editText.trim();
    if (!q) return;
    const { idx: userIdx, messageId: editMessageId } = editingMessage;
    const assistantIdx = userIdx + 1;
    const history = messages.slice(0, userIdx).slice(-6);

    setMessages((prev) => {
      const updated = [...prev];
      updated[userIdx] = { ...updated[userIdx], content: q };
      if (updated[assistantIdx] && updated[assistantIdx].role === "assistant") {
        updated[assistantIdx] = { ...updated[assistantIdx], content: "", isError: false };
      } else {
        updated.splice(assistantIdx, 0, { role: "assistant", content: "" });
      }
      return updated;
    });
    setEditingMessage(null);
    setEditText("");
    await runStream({ promptText: q, history, userIdx, assistantIdx, editMessageId });
  };

  const handleRegenerate = async (assistantIdx) => {
    if (streaming) return;
    const prevUser = [...messages.slice(0, assistantIdx)].reverse().find((m) => m.role === "user");
    if (!prevUser?.content) return;
    const userIdx = messages.lastIndexOf(prevUser);
    const history = messages.slice(0, userIdx).slice(-6);
    setMessages((prev) => {
      const updated = [...prev];
      updated[assistantIdx] = { ...updated[assistantIdx], content: "", isError: false };
      return updated;
    });
    await runStream({ promptText: prevUser.content, history, userIdx, assistantIdx });
  };

  const sendMessage = async (e) => {
    e?.preventDefault();
    const q = input.trim();
    if (!q || streaming) return;
    const history = messages.slice(-6);
    const userIdx = messages.length;
    const assistantIdx = messages.length + 1;
    setMessages((prev) => [...prev, { role: "user", content: q }, { role: "assistant", content: "" }]);
    setInput("");
    await runStream({ promptText: q, history, userIdx, assistantIdx });
  };

  const groupedSessions = useMemo(() => {
    const q = sessionSearch.trim().toLowerCase();
    const filtered = q ? sessions.filter((s) => (s.title || "").toLowerCase().includes(q)) : sessions;
    const pinned = filtered.filter((s) => s.isPinned);
    const recent = filtered.filter((s) => !s.isPinned);
    const groups = {};
    recent.forEach((s) => {
      const label = getDateGroup(s.updatedDate);
      if (!groups[label]) groups[label] = [];
      groups[label].push(s);
    });
    return { pinned, groups };
  }, [sessions, sessionSearch]);

  if (!open) return null;

  const renderSessionRow = (s) => (
    <div
      key={s.sessionId}
      className={`chat-widget__session-item ${activeSessionId === s.sessionId ? "chat-widget__session-item--active" : ""}`}
      onClick={() => renamingId !== s.sessionId && selectSession(s.sessionId)}
    >
      {renamingId === s.sessionId ? (
        <input
          type="text"
          className="chat-widget__rename-input"
          value={renameText}
          onChange={(e) => setRenameText(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSaveRename(s.sessionId);
            if (e.key === "Escape") setRenamingId(null);
          }}
          onBlur={() => handleSaveRename(s.sessionId)}
          autoFocus
        />
      ) : (
        <>
          <span className="chat-widget__session-title">
            {s.isPinned && (
              <svg className="chat-widget__pin-icon" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z" />
              </svg>
            )}
            {s.title}
          </span>
          <button
            type="button"
            className="chat-widget__dots-btn"
            aria-label="Session options"
            title="Options"
            onClick={(e) => {
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              setMenuState((prev) =>
                prev?.sessionId === s.sessionId
                  ? null
                  : { session: s, sessionId: s.sessionId, top: rect.bottom + 4, left: Math.min(rect.right - 148, window.innerWidth - 160) }
              );
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="5" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="12" cy="19" r="2" />
            </svg>
          </button>
        </>
      )}
    </div>
  );

  return (
    <div className={`chat-widget ${maximized ? "chat-widget__overlay" : "chat-widget__floating"}`}>
      <div className={`chat-widget__container ${maximized ? "chat-widget__container--max" : "chat-widget__container--min"}`}>
        <header className="chat-widget__header">
          <div className="chat-widget__header-left">
            <button
              type="button"
              className="chat-widget__icon-btn"
              onClick={() => setShowHistory((v) => !v)}
              title="Toggle Chat History"
              aria-label="Toggle Chat History"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <span className="chat-widget__brand-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              </svg>
            </span>
            <div className="chat-widget__title-wrap">
              <strong className="chat-widget__title">KPIL Project AI</strong>
              <span className="chat-widget__subtitle">Intelligent Project Assistant</span>
            </div>
          </div>

          <div className="chat-widget__header-actions">
            <button
              type="button"
              className="chat-widget__icon-btn"
              onClick={() => {
                const next = !maximized;
                setMaximized(next);
                setShowHistory(next);
              }}
              title={maximized ? "Restore size" : "Maximize"}
              aria-label={maximized ? "Restore size" : "Maximize"}
            >
              {maximized ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="4 14 10 14 10 20" />
                  <polyline points="20 10 14 10 14 4" />
                  <line x1="14" y1="10" x2="21" y2="3" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              )}
            </button>
            <button
              type="button"
              className="chat-widget__icon-btn"
              onClick={() => setOpen(false)}
              title="Close"
              aria-label="Close"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </header>

        <div className="chat-widget__body">
          {showHistory && (
            <aside className="chat-widget__sidebar" aria-label="Chat History">
              <div className="chat-widget__sidebar-top">
                <button type="button" className="chat-widget__new-btn" onClick={startNewChat}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>New Chat</span>
                </button>
                <div className="chat-widget__search-wrap">
                  <svg className="chat-widget__search-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="text"
                    className="chat-widget__search-input"
                    value={sessionSearch}
                    onChange={(e) => setSessionSearch(e.target.value)}
                    placeholder="Search chats..."
                    aria-label="Search chats"
                  />
                </div>
              </div>

              <div className="chat-widget__sidebar-list">
                {groupedSessions.pinned.length === 0 && Object.keys(groupedSessions.groups).length === 0 ? (
                  <div className="chat-widget__empty">No conversations found.</div>
                ) : (
                  <>
                    {groupedSessions.pinned.length > 0 && (
                      <>
                        <div className="chat-widget__group-label">Pinned</div>
                        {groupedSessions.pinned.map(renderSessionRow)}
                      </>
                    )}
                    {Object.entries(groupedSessions.groups).map(([label, items]) => (
                      <div key={label}>
                        <div className="chat-widget__group-label">{label}</div>
                        {items.map(renderSessionRow)}
                      </div>
                    ))}
                  </>
                )}
              </div>
            </aside>
          )}

          {menuState && (
            <div
              className="chat-widget__menu"
              style={{ top: menuState.top, left: menuState.left }}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" className="chat-widget__menu-btn" onClick={() => handleTogglePin(menuState.sessionId)}>
                <span>{menuState.session.isPinned ? "Unpin" : "Pin"}</span>
              </button>
              <button type="button" className="chat-widget__menu-btn" onClick={() => handleStartRename(menuState.session)}>
                <span>Rename</span>
              </button>
              <button
                type="button"
                className="chat-widget__menu-btn chat-widget__menu-btn--danger"
                onClick={() => handleDeleteSession(menuState.sessionId)}
              >
                <span>Delete</span>
              </button>
            </div>
          )}

          <main className="chat-widget__main">
            <div className="chat-widget__context-bar">
              <div className="chat-widget__context-inner">
                <svg className="chat-widget__context-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                </svg>
                <select
                  className="chat-widget__context-select"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  aria-label="Project Context"
                >
                  <option value="">All Projects Context</option>
                  {projects.map((p) => (
                    <option key={p.projectId} value={p.projectId}>
                      {p.projectName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="chat-widget__messages" ref={messagesRef} onScroll={handleScroll}>
              <div className="chat-widget__messages-inner">
                {messages.length === 0 ? (
                  <div className="chat-widget__welcome">
                    <div className="chat-widget__welcome-badge">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                      </svg>
                    </div>
                    <h2 className="chat-widget__welcome-title">Welcome to KPIL Project AI</h2>
                    <p className="chat-widget__welcome-sub">
                      Your intelligent assistant for transmission line project planning, monitoring and execution.
                    </p>
                    <div className="chat-widget__welcome-grid">
                      {WELCOME_CARDS.map((card) => (
                        <button
                          key={card.title}
                          type="button"
                          className="chat-widget__welcome-card"
                          onClick={() => {
                            setInput(card.prompt);
                            textareaRef.current?.focus();
                          }}
                        >
                          <svg className="chat-widget__welcome-card-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                          <div>
                            <div className="chat-widget__welcome-card-title">{card.title}</div>
                            <div className="chat-widget__welcome-card-desc">{card.desc}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((m, idx) => {
                    const isLastStreaming = streaming && idx === messages.length - 1;
                    return (
                      <div key={idx} className={`chat-widget__msg-row chat-widget__msg-row--${m.role}`}>
                        {m.role === "user" ? (
                          <div className="chat-widget__msg chat-widget__msg--user">
                            {editingMessage?.idx === idx ? (
                              <div className="chat-widget__edit-box">
                                <textarea
                                  className="chat-widget__edit-textarea"
                                  value={editText}
                                  onChange={(e) => setEditText(e.target.value)}
                                  rows={2}
                                  autoFocus
                                />
                                <div className="chat-widget__edit-actions">
                                  <button
                                    type="button"
                                    className="chat-widget__edit-cancel"
                                    onClick={() => {
                                      setEditingMessage(null);
                                      setEditText("");
                                    }}
                                  >
                                    Cancel
                                  </button>
                                  <button type="button" className="chat-widget__edit-save" onClick={handleSaveEdit}>
                                    Save &amp; Send
                                  </button>
                                </div>
                              </div>
                            ) : (
                              m.content
                            )}
                          </div>
                        ) : (
                          <div className="chat-widget__assistant-wrap">
                            <div className="chat-widget__avatar" aria-hidden="true">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                              </svg>
                            </div>
                            <div className="chat-widget__msg chat-widget__msg--assistant">
                              {m.isError ? (
                                <div className="chat-widget__error-box">
                                  <span>{m.content}</span>
                                  <button type="button" className="chat-widget__retry-btn" onClick={() => handleRegenerate(idx)}>
                                    Retry
                                  </button>
                                </div>
                              ) : m.content ? (
                                <>
                                  {isLastStreaming && m.statusText === "Generating chart..." && (
                                    <div className="chat-widget__thinking" aria-label={m.statusText}>
                                      <span className="chat-widget__thinking-dot" />
                                      <span className="chat-widget__thinking-dot" />
                                      <span className="chat-widget__thinking-dot" />
                                      <span style={{ fontSize: "12px", color: "#64748b", marginLeft: "4px" }}>{m.statusText}</span>
                                    </div>
                                  )}
                                  {renderMessageBody(m.content)}
                                  {isLastStreaming && <span className="chat-widget__cursor" aria-hidden="true" />}
                                </>
                              ) : (
                                <div className="chat-widget__thinking" aria-label={m.statusText || "Thinking"}>
                                  <span className="chat-widget__thinking-dot" />
                                  <span className="chat-widget__thinking-dot" />
                                  <span className="chat-widget__thinking-dot" />
                                  {m.statusText && (
                                    <span style={{ fontSize: "12px", color: "#64748b", marginLeft: "4px" }}>{m.statusText}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {m.content && !m.isError && !(m.role === "assistant" && isLastStreaming) && (
                          <div className={`chat-widget__msg-actions ${m.role === "assistant" ? "chat-widget__msg-actions--assistant" : ""}`}>
                            <button
                              type="button"
                              className="chat-widget__msg-action-btn"
                              onClick={() => handleCopyMessage(m.content, idx)}
                              title="Copy"
                              aria-label="Copy message"
                            >
                              {copiedIdx === idx ? (
                                <>
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12" />
                                  </svg>
                                  <span className="chat-widget__copied-text">Copied</span>
                                </>
                              ) : (
                                <>
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="9" y="9" width="13" height="13" rx="2" />
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                  </svg>
                                  <span>Copy</span>
                                </>
                              )}
                            </button>

                            {m.role === "user" ? (
                              <button
                                type="button"
                                className="chat-widget__msg-action-btn"
                                onClick={() => {
                                  setEditText(m.content);
                                  setEditingMessage({ idx, messageId: m.messageId || null });
                                }}
                                title="Edit"
                                aria-label="Edit message"
                              >
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M12 20h9" />
                                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                </svg>
                                <span>Edit</span>
                              </button>
                            ) : (
                              !streaming && (
                                <button
                                  type="button"
                                  className="chat-widget__msg-action-btn"
                                  onClick={() => handleRegenerate(idx)}
                                  title="Regenerate"
                                  aria-label="Regenerate response"
                                >
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="23 4 23 10 17 10" />
                                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                                  </svg>
                                  <span>Regenerate</span>
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={endRef} />
              </div>
            </div>

            {showScrollBtn && (
              <button type="button" className="chat-widget__scroll-btn" onClick={scrollToBottom}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
                <span>Scroll to bottom</span>
              </button>
            )}

            <form className="chat-widget__composer-wrap" onSubmit={sendMessage}>
              {(() => {
                const atMatch = input.match(/@([^\s]*)$/);
                if (!atMatch) return null;
                const q = atMatch[1].toLowerCase();
                const filtered = SUGGESTED_PROMPTS.filter((p) => p.toLowerCase().includes(q));
                if (filtered.length === 0) return null;
                return (
                  <div className="chat-widget__at-menu">
                    {filtered.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        className="chat-widget__at-item"
                        onClick={() => {
                          setInput(input.replace(/@([^\s]*)$/, prompt));
                          textareaRef.current?.focus();
                        }}
                      >
                        <span className="chat-widget__at-prefix">@</span>
                        {prompt}
                      </button>
                    ))}
                  </div>
                );
              })()}
              <div className="chat-widget__prompt-box">
                <textarea
                  ref={textareaRef}
                  className="chat-widget__prompt-textarea"
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Ask KPIL AI about your projects, towers, progress, gangs or stock..."
                />
                <button
                  type="submit"
                  className="chat-widget__send-btn"
                  disabled={!input.trim() || streaming}
                  title="Send"
                  aria-label="Send message"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="19" x2="12" y2="5" />
                    <polyline points="5 12 12 5 19 12" />
                  </svg>
                </button>
              </div>
              <div className="chat-widget__disclaimer">KPIL AI can make mistakes. Verify important project information.</div>
            </form>
          </main>
        </div>
      </div>
    </div>
  );
}
