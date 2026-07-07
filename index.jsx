import React, { useState, useEffect, useRef, useCallback } from "react";

// ── Real PFAS roster (from pfas-staff.json) ──────────────────────────────────
const STAFF = [{"id": "azmat.nawaz@pfas.pk", "name": "Azmat Nawaz", "initials": "AN", "dept": "Operations", "title": "Chief Operating Officer", "color": "#1F3A5F"}, {"id": "habeeba.naseer@pfas.pk", "name": "Habeeba Ahmad Naseer", "initials": "HN", "dept": "Legal", "title": "Chief Legal Officer", "color": "#9333EA"}, {"id": "minam.karim@pfas.pk", "name": "Minam Karim", "initials": "MK", "dept": "Legal", "title": "Senior Manager – Legal / Senior Legal Counsel", "color": "#9333EA"}, {"id": "awais.khan@pfas.pk", "name": "Muhammad Awais Khan", "initials": "MK", "dept": "Legal", "title": "Manager – Legal / Associate Legal Counsel", "color": "#9333EA"}, {"id": "wali.muhammad@pfas.pk", "name": "Wali Muhammad Iqbal Cheema", "initials": "WC", "dept": "Legal", "title": "Assistant Manager / Senior Analyst Legal", "color": "#9333EA"}, {"id": "mariam.omer@pfas.pk", "name": "Mariam Omer", "initials": "MO", "dept": "Legal", "title": "Law Officer", "color": "#9333EA"}, {"id": "aneel.iqbal@pfas.pk", "name": "Aneel Iqbal", "initials": "AI", "dept": "Financial Advisory", "title": "General Manager – Corporate Finance and Risk Management", "color": "#166534"}, {"id": "husnain.siddique@pfas.pk", "name": "Husnain Siddique", "initials": "HS", "dept": "Financial Advisory", "title": "Senior Manager / Senior Associate Financial Advisory", "color": "#166534"}, {"id": "harris.ghaffar@pfas.pk", "name": "Muhammad Harris Ghaffar", "initials": "MG", "dept": "Financial Advisory", "title": "Manager / Associate Financial Advisory", "color": "#166534"}, {"id": "muhammad.aejwat@pfas.pk", "name": "Muhammad Aejwat", "initials": "MA", "dept": "Financial Advisory", "title": "Assistant Manager / Senior Analyst Financial Advisory", "color": "#166534"}, {"id": "ammar.yasar@pfas.pk", "name": "Ammar Yasar", "initials": "AY", "dept": "Project Management", "title": "Senior Manager / Senior Associate Project Management & TPV", "color": "#B45309"}, {"id": "hamza.naeem@pfas.pk", "name": "Muhammad Hamza Naeem", "initials": "MN", "dept": "Project Management", "title": "Manager / Associate Project Management & TPV", "color": "#B45309"}, {"id": "maryam.tariq@pfas.pk", "name": "Maryam Tariq", "initials": "MT", "dept": "Project Management", "title": "Assistant Manager / Senior Analyst Project Management & TPV", "color": "#B45309"}, {"id": "amjad.murtaza@pfas.pk", "name": "Amjad Murtaza", "initials": "AM", "dept": "Transaction Advisory", "title": "Senior Manager / Senior Associate Transaction Advisory", "color": "#0E7490"}, {"id": "syed.rehan@pfas.pk", "name": "Syed Rehan Zaidi", "initials": "SZ", "dept": "Transaction Advisory", "title": "Manager / Associate Financial Management", "color": "#0E7490"}, {"id": "umar.paracha@pfas.pk", "name": "Umar Azhar Piracha", "initials": "UP", "dept": "Transaction Advisory", "title": "Assistant Manager / Senior Analyst Transaction Advisory", "color": "#0E7490"}, {"id": "khalid.safdar@pfas.pk", "name": "Khalid Bin Safdar", "initials": "KS", "dept": "Strategy & Reforms", "title": "General Manager / Practice Lead Strategy & Reforms", "color": "#BE185D"}, {"id": "hashim.riaz@pfas.pk", "name": "Hashim Riaz", "initials": "HR", "dept": "Strategy & Reforms", "title": "Senior Manager / Senior Associate Strategy & Reforms", "color": "#BE185D"}, {"id": "fahad.tanveer@pfas.pk", "name": "Muhammad Fahad Tanveer", "initials": "MT", "dept": "Strategy & Reforms", "title": "Assistant Manager / Senior Analyst Business Process Reengineering", "color": "#BE185D"}, {"id": "samiya.mukhtar@pfas.pk", "name": "Samiya Mukhtar", "initials": "SM", "dept": "PFM & RM", "title": "General Manager / Practice Lead PFM & Revenue Management", "color": "#4338CA"}, {"id": "hassaan.mallick@pfas.pk", "name": "M Hassaan Ahsun Mallick", "initials": "MM", "dept": "PFM & RM", "title": "Manager / Associate PFM", "color": "#4338CA"}, {"id": "bilal.butt@pfas.pk", "name": "Bilal Ayaz Butt", "initials": "BB", "dept": "PFM & RM", "title": "Assistant Manager / Senior Analyst PFM", "color": "#4338CA"}, {"id": "ahmad.qazi@pfas.pk", "name": "Ahmad Tanvir Qazi", "initials": "AQ", "dept": "Energy", "title": "General Manager / Practice Lead Energy", "color": "#B91C1C"}, {"id": "ahmad.sohail@pfas.pk", "name": "Ahmad Sohail", "initials": "AS", "dept": "Operations", "title": "Individual Consultant", "color": "#1F3A5F"}, {"id": "ali.jibran@pfas.pk", "name": "Ali Jibran Mirza", "initials": "AM", "dept": "Operations", "title": "Individual Consultant", "color": "#1F3A5F"}, {"id": "abdul.wahab@pfas.pk", "name": "Abdul Wahab", "initials": "AW", "dept": "Operations", "title": "Individual Consultant", "color": "#1F3A5F"}, {"id": "meiraj.khan@pfas.pk", "name": "Meiraj Najam Khan", "initials": "MK", "dept": "Operations", "title": "Individual Consultant", "color": "#1F3A5F"}];

const STAFF_BY_ID = Object.fromEntries(STAFF.map(s => [s.id, s]));
const DEPTS = [...new Set(STAFF.map(s => s.dept))];

// ── Persistent per-user storage ──────────────────────────────────────────────
const STORE_KEY = "whatclick:board:v2";
async function loadBoard() {
  try { const r = await window.storage.get(STORE_KEY); return r ? JSON.parse(r.value) : null; }
  catch { return null; }
}
async function saveBoard(state) {
  try { await window.storage.set(STORE_KEY, JSON.stringify(state)); }
  catch (e) { console.error("save failed", e); }
}

// ── Config ────────────────────────────────────────────────────────────────────
const STATUSES = [
  { id: "todo",        label: "To Do",       color: "#94A3B8", bg: "#F1F5F9" },
  { id: "in_progress", label: "In Progress", color: "#B45309", bg: "#FEF3C7" },
  { id: "done",        label: "Done",        color: "#166534", bg: "#DCFCE7" },
];
const CHECK_COLS = [
  { key: "call", label: "Call" },
  { key: "meeting", label: "Meeting" },
  { key: "presentation", label: "Presentation" },
  { key: "workOnIt", label: "Work on it" },
];
const uid = () => Math.random().toString(36).slice(2, 9);

// "Me" — who is posting comments this session (first person by default; changeable)
const DEFAULT_ME = STAFF.find(s => s.dept === "Project Management")?.id || STAFF[0].id;

// ── Seed tasks (real assignee emails) ─────────────────────────────────────────
const SEED = [
  { id: uid(), name: "Need followup on parking project", tag: "", createdBy: "hamza.naeem@pfas.pk", assignee: "meiraj.khan@pfas.pk", notes: "", call: false, meeting: false, presentation: false, workOnIt: false, comments: [], priority: "high", done: false, due: "2026-07-05", status: "todo" },
  { id: uid(), name: "Presentation for CEO", tag: "bd team", createdBy: "hamza.naeem@pfas.pk", assignee: "meiraj.khan@pfas.pk", notes: "", call: false, meeting: false, presentation: true, workOnIt: false, comments: [{ id: uid(), by: "hamza.naeem@pfas.pk", text: "Draft due before board meeting.", at: Date.now() - 8.64e7 }], priority: "urgent", done: false, due: "2026-07-07", status: "todo" },
  { id: uid(), name: "Consultant Followup", tag: "admin team", createdBy: "hamza.naeem@pfas.pk", assignee: "hamza.naeem@pfas.pk", notes: "", call: true, meeting: false, presentation: false, workOnIt: false, comments: [], priority: "medium", done: false, due: "2026-07-09", status: "in_progress" },
  { id: uid(), name: "Finalize consultant for C&W", tag: "c&w", createdBy: "hamza.naeem@pfas.pk", assignee: "abdul.wahab@pfas.pk", notes: "", call: false, meeting: true, presentation: false, workOnIt: false, comments: [], priority: "low", done: false, due: "", status: "todo" },
  { id: uid(), name: "Market Research for Parking project", tag: "parking project", createdBy: "hamza.naeem@pfas.pk", assignee: "", notes: "", call: false, meeting: false, presentation: true, workOnIt: true, comments: [], priority: "", done: false, due: "", status: "todo" },
  { id: uid(), name: "Payment follow-up with Energy Department", tag: "", createdBy: "hamza.naeem@pfas.pk", assignee: "hamza.naeem@pfas.pk", notes: "do it asap. i want it tonight", call: true, meeting: true, presentation: false, workOnIt: false, comments: [], priority: "high", done: false, due: "", status: "in_progress" },
];

const relTime = (ts) => {
  const d = Math.floor((Date.now() - ts) / 1000);
  if (d < 60) return "just now";
  if (d < 3600) return Math.floor(d / 60) + "m ago";
  if (d < 86400) return Math.floor(d / 3600) + "h ago";
  return Math.floor(d / 86400) + "d ago";
};

// ── Avatar ────────────────────────────────────────────────────────────────────
function Avatar({ id, size = 28, ring }) {
  const s = STAFF_BY_ID[id];
  if (!s) return (
    <span style={{ width: size, height: size, borderRadius: "50%", border: "1.5px dashed #CBD5E1", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#B6C0CD", fontSize: 13 }}>+</span>
  );
  return (
    <span title={s.name + " · " + s.title} style={{ width: size, height: size, borderRadius: "50%", background: s.color, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.4, fontWeight: 700, letterSpacing: 0.2, boxShadow: ring ? "0 0 0 2px #fff, 0 0 0 3.5px " + s.color : "none", flexShrink: 0 }}>{s.initials}</span>
  );
}

// ── Checkbox ──────────────────────────────────────────────────────────────────
function Check({ on, onToggle, color = "#6D5AE6" }) {
  return (
    <button onClick={onToggle} aria-pressed={on}
      style={{ width: 20, height: 20, borderRadius: 5, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", border: on ? "none" : "1.5px solid #CBD5E1", background: on ? color : "#fff", transition: "all .12s", padding: 0 }}>
      {on && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>}
    </button>
  );
}

// ── Assignee picker — searchable, grouped by department ───────────────────────
function AssigneePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    if (!open) { setQ(""); return; }
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const filtered = STAFF.filter(s => !q || s.name.toLowerCase().includes(q.toLowerCase()) || s.dept.toLowerCase().includes(q.toLowerCase()) || s.title.toLowerCase().includes(q.toLowerCase()));
  const groups = DEPTS.map(d => ({ dept: d, people: filtered.filter(s => s.dept === d) })).filter(g => g.people.length);

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button onClick={() => setOpen(o => !o)} style={{ background: "none", border: "none", cursor: "pointer", padding: 2, display: "inline-flex" }}>
        <Avatar id={value} />
      </button>
      {open && (
        <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, zIndex: 60, background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, boxShadow: "0 12px 32px rgba(0,0,0,.16)", width: 268, maxHeight: 340, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={{ padding: 8, borderBottom: "1px solid #F1F5F9" }}>
            <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Search people…"
              style={{ width: "100%", border: "1px solid #E2E8F0", borderRadius: 8, padding: "7px 10px", fontSize: 12.5, outline: "none", fontFamily: "inherit", boxSizing: "border-box" }} />
          </div>
          <div style={{ overflowY: "auto", padding: 6 }}>
            <button onClick={() => { onChange(""); setOpen(false); }}
              style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "7px 8px", background: !value ? "#F1F5F9" : "none", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 12.5, color: "#64748B" }}>
              <Avatar id="" size={26} /> Unassigned
            </button>
            {groups.map(g => (
              <div key={g.dept}>
                <div style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase", color: "#94A3B8", padding: "8px 8px 3px" }}>{g.dept}</div>
                {g.people.map(p => (
                  <button key={p.id} onClick={() => { onChange(p.id); setOpen(false); }}
                    style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "6px 8px", background: value === p.id ? "#EEF2FF" : "none", border: "none", borderRadius: 8, cursor: "pointer", textAlign: "left" }}
                    onMouseEnter={e => { if (value !== p.id) e.currentTarget.style.background = "#F8FAFC"; }}
                    onMouseLeave={e => { if (value !== p.id) e.currentTarget.style.background = "none"; }}>
                    <Avatar id={p.id} size={28} />
                    <span style={{ minWidth: 0 }}>
                      <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#1E293B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</span>
                      <span style={{ display: "block", fontSize: 10.5, color: "#94A3B8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.title}</span>
                    </span>
                  </button>
                ))}
              </div>
            ))}
            {groups.length === 0 && <div style={{ padding: "12px 10px", fontSize: 12, color: "#CBD5E1" }}>No one matches "{q}".</div>}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Status pill ───────────────────────────────────────────────────────────────
function StatusPill({ status, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const s = STATUSES.find(x => x.id === status) || STATUSES[0];
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button onClick={() => setOpen(o => !o)} style={{ background: s.bg, color: s.color, border: "none", cursor: "pointer", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, whiteSpace: "nowrap" }}>{s.label}</button>
      {open && (
        <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, zIndex: 60, background: "#fff", border: "1px solid #E2E8F0", borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,.12)", padding: 5, minWidth: 132 }}>
          {STATUSES.map(x => (
            <button key={x.id} onClick={() => { onChange(x.id); setOpen(false); }}
              style={{ display: "block", width: "100%", textAlign: "left", padding: "6px 8px", background: "none", border: "none", cursor: "pointer", borderRadius: 6, fontSize: 12 }}
              onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}>
              <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: x.color, marginRight: 8 }} />{x.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Comments popover — REAL commenting ────────────────────────────────────────
function CommentsCell({ comments, me, onAdd }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const ref = useRef(null);
  const endRef = useRef(null);
  const list = comments || [];
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  useEffect(() => { if (open && endRef.current) endRef.current.scrollIntoView(); }, [open, list.length]);

  const post = () => {
    const t = text.trim();
    if (!t) return;
    onAdd(t);
    setText("");
  };

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button onClick={() => setOpen(o => !o)} title="Comments"
        style={{ background: "none", border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, color: list.length ? "#4F46E5" : "#CBD5E1", fontSize: 12, fontWeight: 600 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        {list.length > 0 && list.length}
      </button>
      {open && (
        <div style={{ position: "absolute", top: "calc(100% + 6px)", right: 0, zIndex: 70, background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, boxShadow: "0 14px 36px rgba(0,0,0,.18)", width: 300, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={{ padding: "10px 12px", borderBottom: "1px solid #F1F5F9", fontSize: 12, fontWeight: 700, color: "#334155", display: "flex", justifyContent: "space-between" }}>
            <span>Comments</span><span style={{ color: "#94A3B8", fontWeight: 500 }}>{list.length}</span>
          </div>
          <div style={{ maxHeight: 220, overflowY: "auto", padding: 10, display: "flex", flexDirection: "column", gap: 10 }}>
            {list.length === 0 && <div style={{ fontSize: 12, color: "#CBD5E1", textAlign: "center", padding: "12px 0" }}>No comments yet. Start the thread below.</div>}
            {list.map(c => {
              const s = STAFF_BY_ID[c.by];
              return (
                <div key={c.id} style={{ display: "flex", gap: 8 }}>
                  <Avatar id={c.by} size={26} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#1E293B" }}>{s ? s.name : "Unknown"}</span>
                      <span style={{ fontSize: 10, color: "#94A3B8" }}>{relTime(c.at)}</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: "#334155", lineHeight: 1.45, marginTop: 1, wordBreak: "break-word" }}>{c.text}</div>
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
          <div style={{ padding: 10, borderTop: "1px solid #F1F5F9", display: "flex", gap: 8, alignItems: "flex-end" }}>
            <Avatar id={me} size={26} />
            <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Write a comment…"
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); post(); } }}
              style={{ flex: 1, minHeight: 34, maxHeight: 90, border: "1px solid #E2E8F0", borderRadius: 8, padding: "7px 9px", fontSize: 12.5, fontFamily: "inherit", resize: "none", outline: "none", boxSizing: "border-box" }} />
            <button onClick={post} disabled={!text.trim()}
              style={{ background: text.trim() ? "#6D5AE6" : "#E2E8F0", color: "#fff", border: "none", borderRadius: 8, width: 34, height: 34, cursor: text.trim() ? "pointer" : "default", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Priority flag — click to cycle None → Low → Medium → High → Urgent ────────
const PRIORITIES = [
  { id: "",       label: "None",   color: "#CBD5E1", bg: "transparent" },
  { id: "low",    label: "Low",    color: "#64748B", bg: "#F1F5F9" },
  { id: "medium", label: "Medium", color: "#B45309", bg: "#FEF3C7" },
  { id: "high",   label: "High",   color: "#C2410C", bg: "#FFEDD5" },
  { id: "urgent", label: "Urgent", color: "#B91C1C", bg: "#FEE2E2" },
];
function PriorityFlag({ value, onChange }) {
  const idx = Math.max(0, PRIORITIES.findIndex(p => p.id === (value || "")));
  const p = PRIORITIES[idx];
  const next = () => onChange(PRIORITIES[(idx + 1) % PRIORITIES.length].id);
  if (!p.id) {
    return (
      <button onClick={next} title="Set priority"
        style={{ background: "none", border: "none", cursor: "pointer", color: "#CBD5E1", padding: 3, display: "inline-flex" }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
      </button>
    );
  }
  return (
    <button onClick={next} title={`Priority: ${p.label} (click to change)`}
      style={{ background: p.bg, color: p.color, border: "none", borderRadius: 6, padding: "3px 9px", fontSize: 10.5, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}>
      <svg width="11" height="11" viewBox="0 0 24 24" fill={p.color} stroke={p.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15" stroke={p.color}/></svg>
      {p.label}
    </button>
  );
}

// ── Due date cell — with overdue / due-soon urgency coloring ──────────────────
function DueCell({ value, done, onChange }) {
  let tone = null;
  if (value && !done) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const d = new Date(value + "T00:00:00");
    const days = Math.round((d - today) / 86400000);
    if (days < 0)       tone = { c: "#B91C1C", label: `${Math.abs(days)}d overdue`, bg: "#FEE2E2" };
    else if (days === 0) tone = { c: "#B45309", label: "Due today", bg: "#FEF3C7" };
    else if (days <= 2)  tone = { c: "#B45309", label: `In ${days}d`, bg: "#FEF3C7" };
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <input type="date" value={value} onChange={e => onChange(e.target.value)}
        style={{ border: tone ? `1px solid ${tone.c}55` : "1px solid #E2E8F0", borderRadius: 6, padding: "3px 5px", fontSize: 11.5, color: value ? "#1E293B" : "#94A3B8", fontFamily: "inherit", width: "100%", background: tone ? tone.bg : "#fff", boxSizing: "border-box" }} />
      {tone && <span style={{ fontSize: 9.5, fontWeight: 700, color: tone.c, textAlign: "center" }}>{tone.label}</span>}
    </div>
  );
}


// ── Editable text ─────────────────────────────────────────────────────────────
function EditText({ value, onChange, placeholder, bold, multiline }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value);
  useEffect(() => setVal(value), [value]);
  const commit = () => { setEditing(false); if (val !== value) onChange(val); };
  if (editing) {
    return multiline ? (
      <textarea autoFocus value={val} onChange={e => setVal(e.target.value)} onBlur={commit}
        onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); commit(); } if (e.key === "Escape") { setVal(value); setEditing(false); } }}
        style={{ width: "100%", minHeight: 40, border: "1.5px solid #6D5AE6", borderRadius: 6, padding: "4px 6px", fontSize: 13, fontFamily: "inherit", resize: "vertical", outline: "none", boxSizing: "border-box" }} />
    ) : (
      <input autoFocus value={val} onChange={e => setVal(e.target.value)} onBlur={commit}
        onKeyDown={e => { if (e.key === "Enter") commit(); if (e.key === "Escape") { setVal(value); setEditing(false); } }}
        style={{ width: "100%", border: "1.5px solid #6D5AE6", borderRadius: 6, padding: "4px 6px", fontSize: 13, fontWeight: bold ? 600 : 400, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
    );
  }
  return (
    <div onClick={() => setEditing(true)} title="Click to edit"
      style={{ cursor: "text", minHeight: 20, fontSize: 13, fontWeight: bold ? 600 : 400, color: value ? "#1E293B" : "#CBD5E1", whiteSpace: multiline ? "pre-wrap" : "normal", lineHeight: 1.4 }}>
      {value || placeholder}
    </div>
  );
}

// ── Editable tag ──────────────────────────────────────────────────────────────
function EditTag({ value, onChange }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value);
  useEffect(() => setVal(value), [value]);
  const commit = () => { setEditing(false); if (val !== value) onChange(val); };
  if (editing) {
    return (
      <input autoFocus value={val} onChange={e => setVal(e.target.value)} onBlur={commit}
        onKeyDown={e => { if (e.key === "Enter") commit(); if (e.key === "Escape") { setVal(value); setEditing(false); } }} placeholder="tag"
        style={{ border: "1.5px solid #6D5AE6", borderRadius: 5, padding: "1px 6px", fontSize: 11, fontFamily: "inherit", outline: "none", width: 110 }} />
    );
  }
  if (!value) return <button onClick={() => setEditing(true)} style={{ background: "none", border: "1px dashed #E2E8F0", borderRadius: 5, padding: "1px 7px", fontSize: 10.5, color: "#CBD5E1", cursor: "pointer" }}>+ tag</button>;
  return <button onClick={() => setEditing(true)} title="Edit tag" style={{ background: "#EEF2FF", color: "#4F46E5", border: "none", borderRadius: 5, padding: "2px 8px", fontSize: 10.5, fontWeight: 600, cursor: "pointer" }}>{value}</button>;
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function TaskBoard() {
  const [tasks, setTasks] = useState(null);
  const [me, setMe] = useState(DEFAULT_ME);
  const [q, setQ] = useState("");
  const [filterAssignee, setFilterAssignee] = useState("");
  const [showDone, setShowDone] = useState(true);
  const [notifs, setNotifs] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const saveTimer = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    (async () => {
      const stored = await loadBoard();
      if (stored && Array.isArray(stored.tasks)) {
        setTasks(stored.tasks);
        if (stored.me) setMe(stored.me);
        if (Array.isArray(stored.notifs)) setNotifs(stored.notifs);
      } else setTasks(SEED);
    })();
  }, []);

  useEffect(() => {
    if (tasks === null) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveBoard({ tasks, me, notifs }), 400);
  }, [tasks, me, notifs]);

  const update = useCallback((id, patch) => setTasks(ts => ts.map(t => t.id === id ? { ...t, ...patch } : t)), []);
  const remove = useCallback((id) => setTasks(ts => ts.filter(t => t.id !== id)), []);
  const addTask = useCallback((status = "todo") => {
    setTasks(ts => [...ts, { id: uid(), name: "", tag: "", createdBy: me, assignee: "", notes: "", call: false, meeting: false, presentation: false, workOnIt: false, comments: [], priority: "", done: false, due: "", status }]);
  }, [me]);

  const addComment = useCallback((id, text) => {
    setTasks(ts => ts.map(t => t.id === id ? { ...t, comments: [...(t.comments || []), { id: uid(), by: me, text, at: Date.now() }] } : t));
  }, [me]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const finishTask = useCallback((task) => {
    const nowDone = !task.done;
    setTasks(ts => ts.map(t => t.id === task.id ? { ...t, done: nowDone, status: nowDone ? "done" : t.status } : t));
    if (nowDone) {
      const creator = STAFF_BY_ID[task.createdBy];
      const finisher = STAFF_BY_ID[me];
      // Only notify if the creator isn't the one finishing it
      if (creator && task.createdBy !== me) {
        setNotifs(n => [{ id: uid(), taskName: task.name || "Untitled task", to: task.createdBy, by: me, at: Date.now(), read: false }, ...n].slice(0, 50));
        showToast(`✓ Marked done — ${creator.name} notified`);
      } else {
        showToast("✓ Task marked done");
      }
    }
  }, [me, showToast]);

  const markNotifsRead = useCallback(() => setNotifs(n => n.map(x => ({ ...x, read: true }))), []);
  const clearNotifs = useCallback(() => setNotifs([]), []);

  const notifRef = useRef(null);
  useEffect(() => {
    if (!notifOpen) return;
    const h = (e) => { if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [notifOpen]);

  if (tasks === null) return <div style={{ padding: 40, textAlign: "center", color: "#94A3B8", fontFamily: "'Inter',system-ui,sans-serif" }}>Loading your board…</div>;

  const visible = tasks.filter(t =>
    (!q || t.name.toLowerCase().includes(q.toLowerCase()) || t.tag.toLowerCase().includes(q.toLowerCase())) &&
    (!filterAssignee || t.assignee === filterAssignee)
  );

  // Notifications addressed to whoever I'm acting as
  const myNotifs = notifs.filter(n => n.to === me);
  const myUnread = myNotifs.filter(n => !n.read).length;
  const doneCount = tasks.filter(t => t.done).length;

  // Name | Created | Assignee | Notes | Call | Meeting | Present | Work | Comments | Attach | Due | Finish | Status | del
  // Name | Priority | Created | Assignee | Notes | Call | Meeting | Present | Work | Comments | Due | Status | Finish | del
  const COLW = "minmax(220px,2fr) 84px minmax(150px,1.1fr) 66px minmax(120px,1fr) 76px 80px 94px 82px 84px 118px 116px 104px 38px";

  const HEADERS = ["Name", "Priority", "Created by", "Assignee", "Notes", "Call", "Meeting", "Presentation", "Work on it", "Comments", "Due date", "Status", "Click to Finish", ""];

  const HeaderRow = () => (
    <div style={{ display: "grid", gridTemplateColumns: COLW, alignItems: "center", padding: "0 4px", position: "sticky", top: 0, zIndex: 20, background: "#F8FAFC", borderBottom: "1px solid #E2E8F0" }}>
      {HEADERS.map((h, i) => (
        <div key={i} style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.3, textTransform: "uppercase", color: "#64748B", padding: "11px 8px", textAlign: (i === 1 || (i >= 5 && i <= 12)) ? "center" : "left" }}>{h}</div>
      ))}
    </div>
  );

  const Row = ({ t }) => (
    <div className="tb-row" style={{ display: "grid", gridTemplateColumns: COLW, alignItems: "center", padding: "0 4px", borderBottom: "1px solid #F1F5F9", minHeight: 52, transition: "background .1s", opacity: t.done ? 0.62 : 1 }}>
      {/* Name + tag */}
      <div style={{ padding: 8, display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
          <span style={{ width: 14, height: 14, borderRadius: "50%", border: "2px dashed #E8A33D", flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0, textDecoration: t.done ? "line-through" : "none" }}><EditText value={t.name} onChange={v => update(t.id, { name: v })} placeholder="Task name…" bold /></div>
        </div>
        <div style={{ paddingLeft: 22 }}><EditTag value={t.tag} onChange={v => update(t.id, { tag: v })} /></div>
      </div>
      {/* Priority */}
      <div style={{ padding: 8, textAlign: "center" }}><PriorityFlag value={t.priority} onChange={v => update(t.id, { priority: v })} /></div>
      {/* Created by — avatar + name + designation */}
      <div style={{ padding: 8, minWidth: 0 }}>
        {(() => {
          const c = STAFF_BY_ID[t.createdBy];
          if (!c) return <Avatar id={t.createdBy} size={26} />;
          return (
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              <Avatar id={t.createdBy} size={28} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#1E293B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</div>
                <div style={{ fontSize: 10, color: "#94A3B8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={c.title}>{c.title}</div>
              </div>
            </div>
          );
        })()}
      </div>
      {/* Assignee */}
      <div style={{ padding: 8 }}><AssigneePicker value={t.assignee} onChange={v => update(t.id, { assignee: v })} /></div>
      {/* Notes */}
      <div style={{ padding: 8, minWidth: 0 }}><EditText value={t.notes} onChange={v => update(t.id, { notes: v })} placeholder="–" multiline /></div>
      {/* Checks */}
      {CHECK_COLS.map(c => (
        <div key={c.key} style={{ padding: 8, textAlign: "center" }}><Check on={t[c.key]} onToggle={() => update(t.id, { [c.key]: !t[c.key] })} /></div>
      ))}
      {/* Comments */}
      <div style={{ padding: 8, textAlign: "center" }}><CommentsCell comments={t.comments} me={me} onAdd={(text) => addComment(t.id, text)} /></div>
      {/* Due + urgency */}
      <div style={{ padding: 8 }}><DueCell value={t.due} done={t.done} onChange={v => update(t.id, { due: v })} /></div>
      {/* Status */}
      <div style={{ padding: 8 }}><StatusPill status={t.status} onChange={v => update(t.id, { status: v })} /></div>
      {/* Click to Finish */}
      <div style={{ padding: 8, textAlign: "center" }}>
        <button onClick={() => finishTask(t)}
          style={{ border: t.done ? "none" : "1px solid #C7D2FE", background: t.done ? "#DCFCE7" : "#fff", color: t.done ? "#166534" : "#4F46E5", borderRadius: 7, padding: "5px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: 4 }}>
          {t.done ? <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#166534" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Done</> : "Click to Finish"}
        </button>
      </div>
      {/* Delete */}
      <div style={{ padding: 8, textAlign: "center" }}>
        <button className="tb-del" onClick={() => remove(t.id)} title="Delete task"
          style={{ background: "none", border: "none", cursor: "pointer", color: "#CBD5E1", opacity: 0, transition: "opacity .1s", padding: 2 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
      </div>
    </div>
  );

  const meStaff = STAFF_BY_ID[me];

  return (
    <div style={{ fontFamily: "'Inter',system-ui,sans-serif", background: "#fff", borderRadius: 14, overflow: "hidden", border: "1px solid #E2E8F0", boxShadow: "0 4px 20px rgba(16,24,40,.06)", maxWidth: "100%" }}>
      <style>{`
        .tb-row:hover { background: #FCFCFD; }
        .tb-row:hover .tb-del { opacity: 1; }
        @keyframes tb-toast-in { from { opacity: 0; transform: translate(-50%, 12px); } to { opacity: 1; transform: translate(-50%, 0); } }
        .tb-scroll { overflow-x: auto; }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
      `}</style>

      {/* Toolbar */}
      <div style={{ background: "linear-gradient(120deg,#1F2440,#2A3157)", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: "#6D5AE6", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </div>
          <div>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: 15, letterSpacing: -0.2 }}>WhatClick — Task Board</div>
            <div style={{ color: "rgba(255,255,255,.55)", fontSize: 11.5 }}>{tasks.length} tasks · {doneCount} finished · PFAS Operations</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {/* Notification bell */}
          <div ref={notifRef} style={{ position: "relative" }}>
            <button onClick={() => { setNotifOpen(o => { const nx = !o; if (nx) setTimeout(markNotifsRead, 800); return nx; }); }}
              title="Notifications"
              style={{ position: "relative", background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.16)", borderRadius: 8, width: 34, height: 32, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              {myUnread > 0 && (
                <span style={{ position: "absolute", top: -5, right: -5, minWidth: 16, height: 16, borderRadius: 8, background: "#EF4444", color: "#fff", fontSize: 9.5, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "0 4px", border: "2px solid #232A4A" }}>{myUnread}</span>
              )}
            </button>
            {notifOpen && (
              <div style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, zIndex: 80, background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, boxShadow: "0 16px 40px rgba(0,0,0,.2)", width: 320, maxHeight: 380, display: "flex", flexDirection: "column", overflow: "hidden" }}>
                <div style={{ padding: "12px 14px", borderBottom: "1px solid #F1F5F9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#1E293B" }}>Notifications</span>
                  {myNotifs.length > 0 && <button onClick={clearNotifs} style={{ background: "none", border: "none", color: "#94A3B8", fontSize: 11, cursor: "pointer", fontWeight: 600 }}>Clear all</button>}
                </div>
                <div style={{ overflowY: "auto", padding: 6 }}>
                  {myNotifs.length === 0 && (
                    <div style={{ padding: "24px 16px", textAlign: "center", color: "#CBD5E1", fontSize: 12.5 }}>
                      No notifications yet.<br />When someone finishes a task you created, it shows up here.
                    </div>
                  )}
                  {myNotifs.map(n => {
                    const finisher = STAFF_BY_ID[n.by];
                    return (
                      <div key={n.id} style={{ display: "flex", gap: 10, padding: "10px 10px", borderRadius: 8, background: n.read ? "transparent" : "#F5F3FF" }}>
                        <div style={{ position: "relative", flexShrink: 0 }}>
                          <Avatar id={n.by} size={30} />
                          <span style={{ position: "absolute", bottom: -2, right: -2, width: 15, height: 15, borderRadius: "50%", background: "#22A35A", border: "2px solid #fff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                          </span>
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 12.5, color: "#334155", lineHeight: 1.4 }}>
                            <strong style={{ color: "#1E293B" }}>{finisher ? finisher.name : "Someone"}</strong> finished your task <strong style={{ color: "#4F46E5" }}>{n.taskName}</strong>
                          </div>
                          <div style={{ fontSize: 10.5, color: "#94A3B8", marginTop: 2 }}>{relTime(n.at)}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          {/* Who am I (for comments) */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,.08)", borderRadius: 20, padding: "3px 4px 3px 10px", border: "1px solid rgba(255,255,255,.14)" }}>
            <span style={{ fontSize: 10.5, color: "rgba(255,255,255,.6)", fontWeight: 600 }}>Posting as</span>
            <select value={me} onChange={e => setMe(e.target.value)}
              style={{ background: "transparent", border: "none", color: "#fff", fontSize: 12, fontWeight: 600, outline: "none", cursor: "pointer", maxWidth: 130 }}>
              {STAFF.map(s => <option key={s.id} value={s.id} style={{ color: "#000" }}>{s.name}</option>)}
            </select>
            <Avatar id={me} size={24} />
          </div>
          {/* Search */}
          <div style={{ position: "relative" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="2" style={{ position: "absolute", left: 9, top: 8 }}><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/></svg>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search tasks…"
              style={{ background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.16)", borderRadius: 8, padding: "6px 10px 6px 28px", fontSize: 12.5, color: "#fff", outline: "none", width: 150, fontFamily: "inherit" }} />
          </div>
          {/* Filter by assignee */}
          <select value={filterAssignee} onChange={e => setFilterAssignee(e.target.value)}
            style={{ background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.16)", borderRadius: 8, padding: "6px 8px", fontSize: 12.5, color: "#fff", outline: "none", fontFamily: "inherit", cursor: "pointer", maxWidth: 140 }}>
            <option value="" style={{ color: "#000" }}>All assignees</option>
            {STAFF.map(s => <option key={s.id} value={s.id} style={{ color: "#000" }}>{s.name}</option>)}
          </select>
          <button onClick={() => addTask()}
            style={{ background: "#fff", border: "none", borderRadius: 8, padding: "6px 14px", fontSize: 12.5, fontWeight: 700, color: "#1F2440", cursor: "pointer", fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: 5 }}>
            <span style={{ fontSize: 15, lineHeight: 1 }}>+</span> Add Task
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="tb-scroll">
        <div style={{ minWidth: 1320 }}>
          <HeaderRow />
          {(() => {
            const active = visible.filter(t => t.status !== "done");
            const done   = visible.filter(t => t.status === "done");
            return (
              <>
                {/* Active tasks — flat, no status banners */}
                {active.map(t => <Row key={t.id} t={t} />)}
                {active.length === 0 && (
                  <div style={{ padding: "20px 22px", fontSize: 13, color: "#CBD5E1" }}>
                    {visible.length === 0 ? "Nothing matches. Clear the search or filter." : "No active tasks — everything's done. 🎉"}
                  </div>
                )}

                {/* Add task inline */}
                <button onClick={() => addTask()} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "12px 22px", background: "none", border: "none", borderTop: "1px solid #F1F5F9", cursor: "pointer", color: "#94A3B8", fontSize: 13, fontFamily: "inherit" }}>
                  <span style={{ fontSize: 16, lineHeight: 1 }}>+</span> Add Task
                </button>

                {/* Done — separate section */}
                {done.length > 0 && (
                  <div style={{ marginTop: 6 }}>
                    <button onClick={() => setShowDone(s => !s)}
                      style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "11px 14px", background: "#F0FDF4", border: "none", borderTop: "1px solid #E2E8F0", borderBottom: showDone ? "1px solid #DCFCE7" : "none", cursor: "pointer", fontFamily: "inherit" }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#166534" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: showDone ? "rotate(90deg)" : "rotate(0deg)", transition: "transform .15s" }}><path d="M9 18l6-6-6-6"/></svg>
                      <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#22A35A" }} />
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#166534" }}>Done</span>
                      <span style={{ fontSize: 11, color: "#166534", background: "#DCFCE7", borderRadius: 10, padding: "1px 8px" }}>{done.length}</span>
                      <span style={{ marginLeft: "auto", fontSize: 11, color: "#94A3B8" }}>{showDone ? "Hide" : "Show"}</span>
                    </button>
                    {showDone && done.map(t => <Row key={t.id} t={t} />)}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: "10px 20px", background: "#F8FAFC", borderTop: "1px solid #E2E8F0", fontSize: 11, color: "#94A3B8", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <span>Click any cell to edit · comments save automatically · you're posting as {meStaff ? meStaff.name : "—"}</span>
        <span>{STAFF.length} PFAS people loaded</span>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 200, background: "#16294A", color: "#fff", padding: "11px 18px", borderRadius: 12, fontSize: 13, fontWeight: 600, boxShadow: "0 10px 30px rgba(0,0,0,.28)", display: "flex", alignItems: "center", gap: 8, animation: "tb-toast-in .25s ease" }}>
          {toast}
        </div>
      )}
    </div>
  );
}
