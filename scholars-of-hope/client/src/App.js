import { useState, useEffect, useCallback } from "react";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const COLORS = {
  gold: "#F5A623", deepBlue: "#1A3A5C", lightBlue: "#2D6A9F",
  cream: "#FDF8F0", white: "#FFFFFF", green: "#2E8B57",
  red: "#C0392B", gray: "#6B7280", lightGray: "#F3F4F6", darkText: "#1F2937",
  purple: "#7C3AED",
};

const COORD_TABS = [
  { id: "dashboard", label: "Home", icon: "🏠" },
  { id: "students", label: "Scholars", icon: "🎓" },
  { id: "financial", label: "Finance", icon: "💰" },
  { id: "activity", label: "Activity", icon: "📋" },
  { id: "gallery", label: "Gallery", icon: "📷" },
  { id: "timeline", label: "Timeline", icon: "📖" },
];

const defaultWorkspace = {
  students: [], financials: [], coordinatorLogs: [],
  gallery: [], timeline: [], followUps: [],
};

// ─── API HELPERS ──────────────────────────────────────────────────────────────
const API = process.env.REACT_APP_API_URL || "";

function getToken() {
  return localStorage.getItem("soh_token");
}

function authHeaders() {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function apiGet(path) {
  const r = await fetch(`${API}${path}`, { headers: authHeaders() });
  return r.json();
}
async function apiPost(path, body) {
  const r = await fetch(`${API}${path}`, { method: "POST", headers: authHeaders(), body: JSON.stringify(body) });
  return r.json();
}
async function apiPut(path, body) {
  const r = await fetch(`${API}${path}`, { method: "PUT", headers: authHeaders(), body: JSON.stringify(body) });
  return r.json();
}
async function apiDelete(path) {
  const r = await fetch(`${API}${path}`, { method: "DELETE", headers: authHeaders() });
  return r.json();
}

// ─── UI PRIMITIVES ────────────────────────────────────────────────────────────
function Badge({ color, children }) {
  return <span style={{ background: color + "20", color, border: `1px solid ${color}40`, borderRadius: 20, padding: "2px 10px", fontSize: 12, fontWeight: 600 }}>{children}</span>;
}

function Card({ children, style = {} }) {
  return <div style={{ background: COLORS.white, borderRadius: 16, padding: 20, boxShadow: "0 2px 12px rgba(26,58,92,0.08)", marginBottom: 16, ...style }}>{children}</div>;
}

function StatCard({ icon, label, value, color }) {
  return (
    <div style={{ background: COLORS.white, borderRadius: 16, padding: "16px 12px", boxShadow: "0 2px 12px rgba(26,58,92,0.08)", textAlign: "center", flex: 1, minWidth: 80 }}>
      <div style={{ fontSize: 24 }}>{icon}</div>
      <div style={{ fontSize: 20, fontWeight: 800, color: color || COLORS.deepBlue, marginTop: 4 }}>{value}</div>
      <div style={{ fontSize: 11, color: COLORS.gray, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div style={{ background: COLORS.white, borderRadius: 20, padding: 24, maxWidth: 480, width: "100%", maxHeight: "85vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ margin: 0, color: COLORS.deepBlue, fontSize: 18 }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: COLORS.gray }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = "text", placeholder, required }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: COLORS.deepBlue, marginBottom: 4 }}>
        {label}{required && <span style={{ color: COLORS.red }}> *</span>}
      </label>
      {type === "textarea"
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3}
          style={{ width: "100%", borderRadius: 10, border: `1.5px solid #D1D5DB`, padding: "8px 12px", fontSize: 14, resize: "vertical", fontFamily: "inherit", boxSizing: "border-box" }} />
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          style={{ width: "100%", borderRadius: 10, border: `1.5px solid #D1D5DB`, padding: "8px 12px", fontSize: 14, boxSizing: "border-box" }} />
      }
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: COLORS.deepBlue, marginBottom: 4 }}>{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)}
        style={{ width: "100%", borderRadius: 10, border: `1.5px solid #D1D5DB`, padding: "8px 12px", fontSize: 14, background: COLORS.white }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function Btn({ children, onClick, color, outline, small, style = {}, disabled }) {
  const bg = outline ? "transparent" : (color || COLORS.gold);
  const fg = outline ? (color || COLORS.gold) : ([COLORS.red, COLORS.purple].includes(color) ? COLORS.white : COLORS.deepBlue);
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background: bg, color: fg, border: `2px solid ${color || COLORS.gold}`, borderRadius: 10,
      padding: small ? "6px 14px" : "10px 20px", fontSize: small ? 13 : 14, fontWeight: 700,
      cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.6 : 1,
      display: "inline-flex", alignItems: "center", gap: 6, ...style
    }}>{children}</button>
  );
}

function Spinner() {
  return <div style={{ textAlign: "center", padding: 40, color: COLORS.gray, fontSize: 14 }}>Loading... ⏳</div>;
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function LoginScreen({ coordinators, onOwnerLogin, onCoordLogin }) {
  const [pin, setPin] = useState("");
  const [selected, setSelected] = useState("owner");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      if (selected === "owner") {
        const res = await fetch(`${API}/api/auth/owner`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin }),
        });
        const data = await res.json();
        if (!res.ok) { setError("Wrong PIN. Try again."); return; }
        localStorage.setItem("soh_token", data.token);
        localStorage.setItem("soh_role", "owner");
        onOwnerLogin();
      } else {
        const res = await fetch(`${API}/api/auth/coordinator`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ coordId: selected, pin }),
        });
        const data = await res.json();
        if (!res.ok) { setError("Wrong PIN for this coordinator."); return; }
        localStorage.setItem("soh_token", data.token);
        localStorage.setItem("soh_role", "coord");
        localStorage.setItem("soh_coord", JSON.stringify(data.coord));
        onCoordLogin(data.coord);
      }
      setPin("");
    } catch (e) {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(160deg,${COLORS.deepBlue} 0%,${COLORS.lightBlue} 60%,#1a5276 100%)`, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ background: COLORS.white, borderRadius: 24, padding: 32, maxWidth: 360, width: "100%", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 52 }}>🎓</div>
          <h1 style={{ margin: "8px 0 4px", fontSize: 22, fontWeight: 900, color: COLORS.deepBlue }}>Scholars of Hope</h1>
          <p style={{ margin: 0, fontSize: 13, color: COLORS.gray, fontStyle: "italic" }}>"Find the Most Deserving."</p>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: COLORS.deepBlue, display: "block", marginBottom: 6 }}>Login as</label>
          <select value={selected} onChange={e => { setSelected(e.target.value); setPin(""); setError(""); }}
            style={{ width: "100%", borderRadius: 10, border: `1.5px solid #D1D5DB`, padding: "10px 12px", fontSize: 14, background: COLORS.white }}>
            <option value="owner">👑 Owner (Amir)</option>
            {coordinators.map(c => <option key={c._id} value={c._id}>👤 {c.name} — {c.location}</option>)}
          </select>
        </div>
        <div style={{ marginBottom: 8 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: COLORS.deepBlue, display: "block", marginBottom: 6 }}>PIN</label>
          <input type="password" value={pin} onChange={e => setPin(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLogin()} placeholder="Enter PIN" maxLength={8}
            style={{ width: "100%", borderRadius: 10, border: `1.5px solid ${error ? "#C0392B" : "#D1D5DB"}`, padding: "10px 12px", fontSize: 18, letterSpacing: 6, textAlign: "center", boxSizing: "border-box" }} />
        </div>
        {error && <div style={{ color: COLORS.red, fontSize: 13, marginBottom: 8, textAlign: "center" }}>{error}</div>}
        <button onClick={handleLogin} disabled={loading} style={{ width: "100%", background: `linear-gradient(135deg,${COLORS.deepBlue},${COLORS.lightBlue})`, color: COLORS.white, border: "none", borderRadius: 12, padding: "13px", fontSize: 16, fontWeight: 800, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, marginTop: 8 }}>
          {loading ? "Logging in..." : "Login →"}
        </button>
        <div style={{ marginTop: 16, padding: "12px", background: COLORS.lightGray, borderRadius: 10, fontSize: 12, color: COLORS.gray, textAlign: "center" }}>
          Owner default PIN: <strong>1234</strong>
        </div>
      </div>
    </div>
  );
}

// ─── OWNER PAGE ───────────────────────────────────────────────────────────────
function OwnerPage({ coordinators, setCoordinators, workspaces, onViewCoord, onLogout }) {
  const [modal, setModal] = useState(false);
  const [viewCoord, setViewCoord] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", location: "", phone: "", pin: "" });

  const allStudents = Object.values(workspaces).reduce((s, w) => s + (w.students || []).length, 0);
  const allRewards = Object.values(workspaces).reduce((s, w) =>
    s + (w.financials || []).filter(f => f.type === "reward").reduce((a, f) => a + Number(f.amount || 0), 0), 0);
  const allDonations = Object.values(workspaces).reduce((s, w) =>
    s + (w.financials || []).filter(f => f.type === "donation").reduce((a, f) => a + Number(f.amount || 0), 0), 0);

  const addCoord = async () => {
    if (!form.name || !form.pin) return;
    setSaving(true);
    try {
      const newCoord = await apiPost("/api/coordinators", { ...form, joinedDate: new Date().toLocaleDateString() });
      setCoordinators(prev => [...prev, newCoord]);
      setForm({ name: "", location: "", phone: "", pin: "" });
      setModal(false);
    } finally { setSaving(false); }
  };

  const removeCoord = async (id) => {
    if (!window.confirm("Remove this coordinator?")) return;
    await apiDelete(`/api/coordinators/${id}`);
    setCoordinators(prev => prev.filter(c => c._id !== id));
  };

  return (
    <div style={{ fontFamily: "'Segoe UI',system-ui,sans-serif", background: COLORS.cream, minHeight: "100vh", maxWidth: 480, margin: "0 auto", paddingBottom: 24 }}>
      <div style={{ background: `linear-gradient(135deg,${COLORS.deepBlue},${COLORS.lightBlue})`, padding: "16px 20px", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>👑</span>
            <div>
              <div style={{ color: COLORS.white, fontWeight: 800, fontSize: 15 }}>Owner Dashboard</div>
              <div style={{ color: COLORS.gold, fontSize: 11, fontWeight: 600 }}>Scholars of Hope</div>
            </div>
          </div>
          <button onClick={onLogout} style={{ background: "rgba(255,255,255,0.15)", border: "none", color: COLORS.white, borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Logout</button>
        </div>
      </div>

      <div style={{ padding: 16 }}>
        <div style={{ background: `linear-gradient(135deg,${COLORS.deepBlue},${COLORS.lightBlue})`, borderRadius: 20, padding: 20, marginBottom: 16, color: COLORS.white }}>
          <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 8 }}>📊 Program Overview — All Coordinators</div>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            <div><div style={{ fontSize: 26, fontWeight: 900, color: COLORS.gold }}>₱{allDonations.toLocaleString()}</div><div style={{ fontSize: 11, opacity: 0.8 }}>Total Donations</div></div>
            <div><div style={{ fontSize: 26, fontWeight: 900 }}>₱{allRewards.toLocaleString()}</div><div style={{ fontSize: 11, opacity: 0.8 }}>Rewards Given</div></div>
            <div><div style={{ fontSize: 26, fontWeight: 900, color: "#7FDBFF" }}>₱{(allDonations - allRewards).toLocaleString()}</div><div style={{ fontSize: 11, opacity: 0.8 }}>Balance</div></div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <StatCard icon="🎓" label="Total Scholars" value={allStudents} color={COLORS.deepBlue} />
          <StatCard icon="👤" label="Coordinators" value={coordinators.length} color={COLORS.purple} />
          <StatCard icon="🏆" label="Rewards" value={`₱${allRewards.toLocaleString()}`} color={COLORS.gold} />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h2 style={{ margin: 0, color: COLORS.deepBlue, fontSize: 17 }}>👤 Coordinators</h2>
          <Btn small onClick={() => setModal(true)} color={COLORS.purple} style={{ color: COLORS.white }}>+ Add</Btn>
        </div>

        {coordinators.length === 0 ? (
          <Card><div style={{ textAlign: "center", padding: "24px 0" }}><div style={{ fontSize: 40 }}>👤</div><p style={{ color: COLORS.gray, marginTop: 8 }}>No coordinators yet. Add your first!</p></div></Card>
        ) : coordinators.map(c => {
          const ws = workspaces[c._id] || defaultWorkspace;
          const scholars = (ws.students || []).length;
          const rewards = (ws.financials || []).filter(f => f.type === "reward").reduce((s, f) => s + Number(f.amount || 0), 0);
          const logs = (ws.coordinatorLogs || []).length;
          return (
            <Card key={c._id} style={{ padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: `linear-gradient(135deg,${COLORS.purple},${COLORS.lightBlue})`, display: "flex", alignItems: "center", justifyContent: "center", color: COLORS.white, fontWeight: 800, fontSize: 18, flexShrink: 0 }}>
                  {c.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15, color: COLORS.darkText }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: COLORS.gray }}>📍 {c.location || "Philippines"}</div>
                  {c.phone && <div style={{ fontSize: 12, color: COLORS.gray }}>📱 {c.phone}</div>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                <Badge color={COLORS.deepBlue}>🎓 {scholars} scholars</Badge>
                <Badge color={COLORS.gold}>₱{rewards.toLocaleString()} given</Badge>
                <Badge color={COLORS.green}>📋 {logs} logs</Badge>
              </div>
              <div style={{ fontSize: 11, color: COLORS.gray, marginBottom: 10 }}>Joined: {c.joinedDate}</div>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn small onClick={() => onViewCoord(c)} color={COLORS.lightBlue} outline>👁 View Workspace</Btn>
                <Btn small onClick={() => setViewCoord(c)} outline>ℹ Info</Btn>
                <Btn small onClick={() => removeCoord(c._id)} color={COLORS.red} outline>🗑</Btn>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Add New Coordinator">
        <div style={{ background: COLORS.lightGray, borderRadius: 12, padding: 12, marginBottom: 16, fontSize: 13, color: COLORS.gray }}>
          This person will have their own workspace to manage scholars, finances, and activities.
        </div>
        <Input label="Full Name" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} required placeholder="e.g. Ate Maria Santos" />
        <Input label="Location / Area" value={form.location} onChange={v => setForm(f => ({ ...f, location: v }))} placeholder="e.g. Siargao, Surigao del Norte" />
        <Input label="Phone Number" value={form.phone} onChange={v => setForm(f => ({ ...f, phone: v }))} placeholder="e.g. 09XX XXX XXXX" />
        <Input label="PIN (for login)" type="password" value={form.pin} onChange={v => setForm(f => ({ ...f, pin: v }))} required placeholder="e.g. 5678" />
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <Btn onClick={addCoord} disabled={saving} color={COLORS.purple} style={{ flex: 1, justifyContent: "center", color: COLORS.white }}>{saving ? "Saving..." : "Add Coordinator 👤"}</Btn>
          <Btn onClick={() => setModal(false)} outline style={{ flex: 1, justifyContent: "center" }}>Cancel</Btn>
        </div>
      </Modal>

      <Modal open={!!viewCoord} onClose={() => setViewCoord(null)} title="Coordinator Info">
        {viewCoord && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 16 }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: `linear-gradient(135deg,${COLORS.purple},${COLORS.lightBlue})`, display: "flex", alignItems: "center", justifyContent: "center", color: COLORS.white, fontWeight: 900, fontSize: 28, margin: "0 auto 8px" }}>
                {viewCoord.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ fontWeight: 800, fontSize: 18, color: COLORS.deepBlue }}>{viewCoord.name}</div>
            </div>
            {[["Location", viewCoord.location], ["Phone", viewCoord.phone], ["Joined", viewCoord.joinedDate], ["Login PIN", viewCoord.pin]].map(([k, v]) => v ? (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${COLORS.lightGray}` }}>
                <span style={{ color: COLORS.gray, fontSize: 13 }}>{k}</span>
                <span style={{ fontWeight: 700, fontSize: 13, color: k === "Login PIN" ? COLORS.red : COLORS.darkText }}>{v}</span>
              </div>
            ) : null)}
          </div>
        )}
      </Modal>
    </div>
  );
}

// ─── WORKSPACE SECTIONS ───────────────────────────────────────────────────────
function CoordDashboard({ data, coord }) {
  const totalR = (data.financials || []).filter(f => f.type === "reward").reduce((s, f) => s + Number(f.amount || 0), 0);
  const totalD = (data.financials || []).filter(f => f.type === "donation").reduce((s, f) => s + Number(f.amount || 0), 0);
  return (
    <div>
      <div style={{ background: `linear-gradient(135deg,${COLORS.deepBlue},${COLORS.lightBlue})`, borderRadius: 20, padding: "24px 20px", marginBottom: 16, color: COLORS.white, textAlign: "center" }}>
        <div style={{ fontSize: 32 }}>🎓</div>
        <h1 style={{ margin: "8px 0 4px", fontSize: 20, fontWeight: 800 }}>Scholars of Hope</h1>
        <p style={{ margin: "0 0 12px", fontSize: 12, opacity: 0.85, fontStyle: "italic" }}>"Find the Most Deserving. Reward Their Dedication."</p>
        <div style={{ background: "rgba(255,255,255,0.12)", borderRadius: 12, padding: "10px 16px", display: "inline-block" }}>
          <div style={{ fontSize: 11, opacity: 0.8 }}>Fund Balance</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: COLORS.gold }}>₱{(totalD - totalR).toLocaleString()}</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
        <StatCard icon="🎓" label="Scholars" value={(data.students || []).length} color={COLORS.deepBlue} />
        <StatCard icon="✅" label="Active" value={(data.students || []).filter(s => s.status === "Active").length} color={COLORS.green} />
        <StatCard icon="💸" label="Rewarded" value={`₱${totalR.toLocaleString()}`} color={COLORS.gold} />
        <StatCard icon="📷" label="Gallery" value={(data.gallery || []).length} color={COLORS.lightBlue} />
      </div>
      <Card>
        <h3 style={{ margin: "0 0 12px", color: COLORS.deepBlue, fontSize: 14 }}>🕐 Recent Scholars</h3>
        {(data.students || []).length === 0
          ? <p style={{ color: COLORS.gray, fontSize: 13, textAlign: "center", padding: "12px 0" }}>No scholars yet.</p>
          : [...(data.students || [])].reverse().slice(0, 3).map(s => (
            <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${COLORS.lightGray}` }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{s.name}</div>
                <div style={{ fontSize: 11, color: COLORS.gray }}>{s.school} · Grade {s.grade}</div>
              </div>
              <Badge color={s.status === "Active" ? COLORS.green : COLORS.gray}>{s.status}</Badge>
            </div>
          ))}
      </Card>
      <Card>
        <h3 style={{ margin: "0 0 12px", color: COLORS.deepBlue, fontSize: 14 }}>💰 Recent Transactions</h3>
        {(data.financials || []).length === 0
          ? <p style={{ color: COLORS.gray, fontSize: 13, textAlign: "center", padding: "12px 0" }}>No transactions yet.</p>
          : [...(data.financials || [])].reverse().slice(0, 3).map(f => (
            <div key={f.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${COLORS.lightGray}` }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{f.description}</div>
                <div style={{ fontSize: 11, color: COLORS.gray }}>{f.date}</div>
              </div>
              <span style={{ fontWeight: 800, color: f.type === "donation" ? COLORS.green : COLORS.red, fontSize: 14 }}>
                {f.type === "donation" ? "+" : "-"}₱{Number(f.amount).toLocaleString()}
              </span>
            </div>
          ))}
      </Card>
    </div>
  );
}

function Students({ data, setData }) {
  const [modal, setModal] = useState(false);
  const [viewModal, setViewModal] = useState(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", age: "", grade: "", school: "", barangay: "", story: "", status: "Active", rewardDate: "" });
  const save = () => {
    if (!form.name || !form.school) return;
    const s = { ...form, id: Date.now(), addedDate: new Date().toLocaleDateString() };
    setData(d => ({ ...d, students: [...(d.students || []), s], timeline: [...(d.timeline || []), { id: Date.now() + 1, date: new Date().toLocaleDateString(), title: `New Scholar: ${form.name}`, description: `${form.name} from ${form.school} added.`, type: "scholar", icon: "🎓" }] }));
    setForm({ name: "", age: "", grade: "", school: "", barangay: "", story: "", status: "Active", rewardDate: "" });
    setModal(false);
  };
  const filtered = (data.students || []).filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.school.toLowerCase().includes(search.toLowerCase()));
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: COLORS.deepBlue, fontSize: 17 }}>🎓 Scholars</h2>
        <Btn onClick={() => setModal(true)}>+ Add</Btn>
      </div>
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search..."
        style={{ width: "100%", borderRadius: 10, border: `1.5px solid #D1D5DB`, padding: "8px 12px", fontSize: 14, marginBottom: 14, boxSizing: "border-box" }} />
      {filtered.length === 0
        ? <Card><p style={{ textAlign: "center", color: COLORS.gray, padding: "20px 0" }}>No scholars found. Add your first! 🌟</p></Card>
        : filtered.map(s => (
          <Card key={s.id}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 18 }}>🎓</span>
              <span style={{ fontWeight: 800, fontSize: 15, color: COLORS.deepBlue }}>{s.name}</span>
              <Badge color={s.status === "Active" ? COLORS.green : COLORS.gray}>{s.status}</Badge>
            </div>
            <div style={{ fontSize: 12, color: COLORS.gray }}>📚 {s.school} · Grade {s.grade}</div>
            <div style={{ fontSize: 12, color: COLORS.gray }}>📍 {s.barangay} · Age {s.age}</div>
            {s.story && <p style={{ fontSize: 12, color: COLORS.darkText, margin: "8px 0 0", fontStyle: "italic", background: COLORS.lightGray, borderRadius: 8, padding: "8px 10px" }}>"{s.story.slice(0, 80)}{s.story.length > 80 ? "..." : ""}"</p>}
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <Btn small onClick={() => setViewModal(s)} color={COLORS.lightBlue} outline>View</Btn>
              <Btn small onClick={() => setData(d => ({ ...d, students: (d.students || []).filter(x => x.id !== s.id) }))} color={COLORS.red} outline>Remove</Btn>
            </div>
          </Card>
        ))}
      <Modal open={modal} onClose={() => setModal(false)} title="Add New Scholar">
        <Input label="Full Name" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} required placeholder="e.g. Maria Santos" />
        <Input label="Age" type="number" value={form.age} onChange={v => setForm(f => ({ ...f, age: v }))} placeholder="e.g. 12" />
        <Input label="Grade / Year Level" value={form.grade} onChange={v => setForm(f => ({ ...f, grade: v }))} placeholder="e.g. Grade 7" />
        <Input label="School" value={form.school} onChange={v => setForm(f => ({ ...f, school: v }))} required placeholder="e.g. Siargao NHS" />
        <Input label="Barangay / Municipality" value={form.barangay} onChange={v => setForm(f => ({ ...f, barangay: v }))} placeholder="e.g. Del Carmen, Siargao" />
        <Input label="Reward Date" type="date" value={form.rewardDate} onChange={v => setForm(f => ({ ...f, rewardDate: v }))} />
        <Select label="Status" value={form.status} onChange={v => setForm(f => ({ ...f, status: v }))}
          options={[{ value: "Active", label: "Active" }, { value: "Rewarded", label: "Rewarded" }, { value: "Follow-up", label: "Follow-up" }]} />
        <Input label="Scholar's Story" type="textarea" value={form.story} onChange={v => setForm(f => ({ ...f, story: v }))} placeholder="Their story, struggles, why they deserve this..." />
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <Btn onClick={save} style={{ flex: 1, justifyContent: "center" }}>Save 🎓</Btn>
          <Btn onClick={() => setModal(false)} outline style={{ flex: 1, justifyContent: "center" }}>Cancel</Btn>
        </div>
      </Modal>
      <Modal open={!!viewModal} onClose={() => setViewModal(null)} title="Scholar Profile">
        {viewModal && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 14 }}>
              <div style={{ fontSize: 44 }}>🎓</div>
              <h2 style={{ margin: "8px 0 4px", color: COLORS.deepBlue }}>{viewModal.name}</h2>
              <Badge color={viewModal.status === "Active" ? COLORS.green : COLORS.gray}>{viewModal.status}</Badge>
            </div>
            {[["School", viewModal.school], ["Grade", viewModal.grade], ["Age", viewModal.age], ["Barangay", viewModal.barangay], ["Reward Date", viewModal.rewardDate], ["Added", viewModal.addedDate]].map(([k, v]) => v ? (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${COLORS.lightGray}` }}>
                <span style={{ color: COLORS.gray, fontSize: 13 }}>{k}</span>
                <span style={{ fontWeight: 600, fontSize: 13 }}>{v}</span>
              </div>
            ) : null)}
            {viewModal.story && <div style={{ marginTop: 12, background: COLORS.lightGray, borderRadius: 10, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.deepBlue, marginBottom: 4 }}>STORY</div>
              <p style={{ margin: 0, fontSize: 13, fontStyle: "italic", lineHeight: 1.6 }}>"{viewModal.story}"</p>
            </div>}
          </div>
        )}
      </Modal>
    </div>
  );
}

function Financial({ data, setData }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ type: "donation", amount: "", description: "", date: new Date().toISOString().split("T")[0], donor: "" });
  const totalD = (data.financials || []).filter(f => f.type === "donation").reduce((s, f) => s + Number(f.amount || 0), 0);
  const totalR = (data.financials || []).filter(f => f.type === "reward").reduce((s, f) => s + Number(f.amount || 0), 0);
  const totalE = (data.financials || []).filter(f => f.type === "expense").reduce((s, f) => s + Number(f.amount || 0), 0);
  const save = () => {
    if (!form.amount || !form.description) return;
    setData(d => ({ ...d, financials: [...(d.financials || []), { ...form, id: Date.now() }] }));
    setForm({ type: "donation", amount: "", description: "", date: new Date().toISOString().split("T")[0], donor: "" });
    setModal(false);
  };
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: COLORS.deepBlue, fontSize: 17 }}>💰 Financial</h2>
        <Btn onClick={() => setModal(true)}>+ Add</Btn>
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
        <StatCard icon="💚" label="Donations" value={`₱${totalD.toLocaleString()}`} color={COLORS.green} />
        <StatCard icon="🏆" label="Rewards" value={`₱${totalR.toLocaleString()}`} color={COLORS.gold} />
        <StatCard icon="🏦" label="Balance" value={`₱${(totalD - totalR - totalE).toLocaleString()}`} color={COLORS.deepBlue} />
      </div>
      {(data.financials || []).length === 0
        ? <Card><p style={{ textAlign: "center", color: COLORS.gray, padding: "20px 0" }}>No transactions yet.</p></Card>
        : [...(data.financials || [])].reverse().map(f => (
          <Card key={f.id} style={{ padding: "14px 16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span>{f.type === "donation" ? "💚" : f.type === "reward" ? "🏆" : "📦"}</span>
                  <span style={{ fontWeight: 700, fontSize: 13 }}>{f.description}</span>
                </div>
                {f.donor && <div style={{ fontSize: 11, color: COLORS.gray }}>From: {f.donor}</div>}
                <div style={{ fontSize: 11, color: COLORS.gray }}>{f.date}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 800, fontSize: 15, color: f.type === "donation" ? COLORS.green : COLORS.red }}>
                  {f.type === "donation" ? "+" : "-"}₱{Number(f.amount).toLocaleString()}
                </div>
                <button onClick={() => setData(d => ({ ...d, financials: (d.financials || []).filter(x => x.id !== f.id) }))}
                  style={{ background: "none", border: "none", color: COLORS.gray, cursor: "pointer", fontSize: 11 }}>🗑</button>
              </div>
            </div>
          </Card>
        ))}
      <Modal open={modal} onClose={() => setModal(false)} title="Add Financial Entry">
        <Select label="Type" value={form.type} onChange={v => setForm(f => ({ ...f, type: v }))}
          options={[{ value: "donation", label: "💚 Donation" }, { value: "reward", label: "🏆 Reward (₱1,000)" }, { value: "expense", label: "📦 Expense" }]} />
        <Input label="Amount (₱)" type="number" value={form.amount} onChange={v => setForm(f => ({ ...f, amount: v }))} required placeholder="1000" />
        <Input label="Description" value={form.description} onChange={v => setForm(f => ({ ...f, description: v }))} required placeholder="e.g. Reward for Maria Santos" />
        {form.type === "donation" && <Input label="Donor Name" value={form.donor} onChange={v => setForm(f => ({ ...f, donor: v }))} placeholder="Optional" />}
        <Input label="Date" type="date" value={form.date} onChange={v => setForm(f => ({ ...f, date: v }))} />
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <Btn onClick={save} style={{ flex: 1, justifyContent: "center" }}>Save 💾</Btn>
          <Btn onClick={() => setModal(false)} outline style={{ flex: 1, justifyContent: "center" }}>Cancel</Btn>
        </div>
      </Modal>
    </div>
  );
}

function Activity({ data, setData }) {
  const [logModal, setLogModal] = useState(false);
  const [fuModal, setFuModal] = useState(false);
  const [lf, setLf] = useState({ name: "", date: new Date().toISOString().split("T")[0], activity: "", location: "", notes: "" });
  const [ff, setFf] = useState({ scholar: "", date: new Date().toISOString().split("T")[0], update: "", status: "Good" });
  const saveLog = () => {
    if (!lf.activity) return;
    setData(d => ({ ...d, coordinatorLogs: [...(d.coordinatorLogs || []), { ...lf, id: Date.now() }] }));
    setLf({ name: "", date: new Date().toISOString().split("T")[0], activity: "", location: "", notes: "" });
    setLogModal(false);
  };
  const saveFu = () => {
    if (!ff.scholar || !ff.update) return;
    setData(d => ({ ...d, followUps: [...(d.followUps || []), { ...ff, id: Date.now() }] }));
    setFf({ scholar: "", date: new Date().toISOString().split("T")[0], update: "", status: "Good" });
    setFuModal(false);
  };
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: COLORS.deepBlue, fontSize: 17 }}>📋 Activity</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn small onClick={() => setFuModal(true)} outline>+ Follow-up</Btn>
          <Btn small onClick={() => setLogModal(true)}>+ Log</Btn>
        </div>
      </div>
      <h3 style={{ color: COLORS.deepBlue, fontSize: 14, margin: "0 0 10px" }}>Activity Logs ({(data.coordinatorLogs || []).length})</h3>
      {(data.coordinatorLogs || []).length === 0 ? <Card><p style={{ textAlign: "center", color: COLORS.gray, padding: "12px 0" }}>No activities logged yet.</p></Card>
        : [...(data.coordinatorLogs || [])].reverse().map(l => (
          <Card key={l.id} style={{ padding: "14px 16px" }}>
            <div style={{ fontWeight: 700, color: COLORS.darkText, fontSize: 13 }}>{l.activity}</div>
            {l.name && <div style={{ fontSize: 11, color: COLORS.gray }}>By: {l.name}</div>}
            <div style={{ fontSize: 11, color: COLORS.gray }}>{l.date}{l.location && ` · 📍 ${l.location}`}</div>
            {l.notes && <p style={{ margin: "6px 0 0", fontSize: 12, fontStyle: "italic" }}>{l.notes}</p>}
          </Card>
        ))}
      <h3 style={{ color: COLORS.deepBlue, fontSize: 14, margin: "16px 0 10px" }}>Monthly Follow-ups ({(data.followUps || []).length})</h3>
      {(data.followUps || []).length === 0 ? <Card><p style={{ textAlign: "center", color: COLORS.gray, padding: "12px 0" }}>No follow-up updates yet.</p></Card>
        : [...(data.followUps || [])].reverse().map(f => (
          <Card key={f.id} style={{ padding: "14px 16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 700, fontSize: 13 }}>🎓 {f.scholar}</span>
              <Badge color={f.status === "Good" ? COLORS.green : f.status === "Needs Help" ? COLORS.red : COLORS.gold}>{f.status}</Badge>
            </div>
            <div style={{ fontSize: 11, color: COLORS.gray }}>{f.date}</div>
            <p style={{ margin: "6px 0 0", fontSize: 12 }}>{f.update}</p>
          </Card>
        ))}
      <Modal open={logModal} onClose={() => setLogModal(false)} title="Log Activity">
        <Input label="Coordinator Name" value={lf.name} onChange={v => setLf(f => ({ ...f, name: v }))} placeholder="Your name" />
        <Input label="Activity" value={lf.activity} onChange={v => setLf(f => ({ ...f, activity: v }))} required placeholder="e.g. Visited Siargao NHS" />
        <Input label="Location" value={lf.location} onChange={v => setLf(f => ({ ...f, location: v }))} placeholder="e.g. Del Carmen, Siargao" />
        <Input label="Date" type="date" value={lf.date} onChange={v => setLf(f => ({ ...f, date: v }))} />
        <Input label="Notes" type="textarea" value={lf.notes} onChange={v => setLf(f => ({ ...f, notes: v }))} placeholder="Additional details..." />
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <Btn onClick={saveLog} style={{ flex: 1, justifyContent: "center" }}>Save 📋</Btn>
          <Btn onClick={() => setLogModal(false)} outline style={{ flex: 1, justifyContent: "center" }}>Cancel</Btn>
        </div>
      </Modal>
      <Modal open={fuModal} onClose={() => setFuModal(false)} title="Add Follow-up">
        <Input label="Scholar Name" value={ff.scholar} onChange={v => setFf(f => ({ ...f, scholar: v }))} placeholder="e.g. Maria Santos" />
        <Input label="Date" type="date" value={ff.date} onChange={v => setFf(f => ({ ...f, date: v }))} />
        <Select label="Status" value={ff.status} onChange={v => setFf(f => ({ ...f, status: v }))}
          options={[{ value: "Good", label: "✅ Doing Good" }, { value: "Needs Help", label: "🆘 Needs Help" }, { value: "Graduated", label: "🎓 Graduated" }]} />
        <Input label="Update" type="textarea" value={ff.update} onChange={v => setFf(f => ({ ...f, update: v }))} required placeholder="How is the scholar doing?" />
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <Btn onClick={saveFu} style={{ flex: 1, justifyContent: "center" }}>Save 🔄</Btn>
          <Btn onClick={() => setFuModal(false)} outline style={{ flex: 1, justifyContent: "center" }}>Cancel</Btn>
        </div>
      </Modal>
    </div>
  );
}

function Gallery({ data, setData }) {
  const [modal, setModal] = useState(false);
  const [view, setView] = useState(null);
  const [form, setForm] = useState({ url: "", caption: "", type: "photo", scholar: "", date: new Date().toISOString().split("T")[0] });
  const save = () => {
    if (!form.caption && !form.url) return;
    setData(d => ({ ...d, gallery: [...(d.gallery || []), { ...form, id: Date.now() }] }));
    setForm({ url: "", caption: "", type: "photo", scholar: "", date: new Date().toISOString().split("T")[0] });
    setModal(false);
  };
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: COLORS.deepBlue, fontSize: 17 }}>📷 Gallery</h2>
        <Btn onClick={() => setModal(true)}>+ Add</Btn>
      </div>
      {(data.gallery || []).length === 0
        ? <Card><div style={{ textAlign: "center", padding: "28px 0" }}><div style={{ fontSize: 44 }}>📷</div><p style={{ color: COLORS.gray }}>No photos yet.</p></div></Card>
        : <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[...(data.gallery || [])].reverse().map(g => (
            <div key={g.id} onClick={() => setView(g)} style={{ background: COLORS.white, borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 10px rgba(26,58,92,0.1)", cursor: "pointer" }}>
              {g.url
                ? <img src={g.url} alt={g.caption} style={{ width: "100%", height: 90, objectFit: "cover" }} onError={e => { e.target.style.display = "none"; }} />
                : <div style={{ background: COLORS.lightGray, height: 90, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ fontSize: 32 }}>📷</span></div>
              }
              <div style={{ padding: "8px 10px" }}>
                <div style={{ fontSize: 12, fontWeight: 700 }}>{g.caption || "No caption"}</div>
                {g.scholar && <div style={{ fontSize: 11, color: COLORS.gray }}>🎓 {g.scholar}</div>}
                <div style={{ fontSize: 11, color: COLORS.gray }}>{g.date}</div>
              </div>
            </div>
          ))}
        </div>}
      <Modal open={modal} onClose={() => setModal(false)} title="Add Media">
        <Select label="Type" value={form.type} onChange={v => setForm(f => ({ ...f, type: v }))}
          options={[{ value: "photo", label: "📷 Photo" }, { value: "video", label: "🎬 Video" }, { value: "documentary", label: "🎥 Documentary" }]} />
        <Input label="URL" value={form.url} onChange={v => setForm(f => ({ ...f, url: v }))} placeholder="Paste image/video URL" />
        <Input label="Caption" value={form.caption} onChange={v => setForm(f => ({ ...f, caption: v }))} placeholder="e.g. Maria receiving her reward 🎉" />
        <Input label="Scholar (optional)" value={form.scholar} onChange={v => setForm(f => ({ ...f, scholar: v }))} placeholder="e.g. Maria Santos" />
        <Input label="Date" type="date" value={form.date} onChange={v => setForm(f => ({ ...f, date: v }))} />
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <Btn onClick={save} style={{ flex: 1, justifyContent: "center" }}>Save 📷</Btn>
          <Btn onClick={() => setModal(false)} outline style={{ flex: 1, justifyContent: "center" }}>Cancel</Btn>
        </div>
      </Modal>
      <Modal open={!!view} onClose={() => setView(null)} title={view?.caption || "Media"}>
        {view && <>
          {view.url && <img src={view.url} alt={view.caption} style={{ width: "100%", borderRadius: 10, marginBottom: 10 }} onError={e => { e.target.style.display = "none"; }} />}
          <div style={{ fontSize: 13 }}>{view.caption}</div>
          {view.scholar && <div style={{ fontSize: 12, color: COLORS.gray }}>🎓 {view.scholar} · {view.date}</div>}
          <Btn small color={COLORS.red} outline onClick={() => { setData(d => ({ ...d, gallery: (d.gallery || []).filter(g => g.id !== view.id) })); setView(null); }} style={{ marginTop: 10 }}>🗑 Remove</Btn>
        </>}
      </Modal>
    </div>
  );
}

function Timeline({ data, setData }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", date: new Date().toISOString().split("T")[0], type: "milestone", icon: "⭐" });
  const save = () => {
    if (!form.title) return;
    setData(d => ({ ...d, timeline: [...(d.timeline || []), { ...form, id: Date.now() }] }));
    setForm({ title: "", description: "", date: new Date().toISOString().split("T")[0], type: "milestone", icon: "⭐" });
    setModal(false);
  };
  const sorted = [...(data.timeline || [])].sort((a, b) => new Date(b.date) - new Date(a.date));
  const tc = { scholar: COLORS.deepBlue, reward: COLORS.gold, milestone: COLORS.green, story: COLORS.lightBlue };
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <h2 style={{ margin: 0, color: COLORS.deepBlue, fontSize: 17 }}>📖 Timeline</h2>
        <Btn onClick={() => setModal(true)}>+ Add</Btn>
      </div>
      {sorted.length === 0 ? <Card><div style={{ textAlign: "center", padding: "24px 0" }}><div style={{ fontSize: 44 }}>📖</div><p style={{ color: COLORS.gray }}>The story begins here!</p></div></Card>
        : sorted.map((t, i) => (
          <div key={t.id} style={{ display: "flex", gap: 12, marginBottom: 4 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 36, flexShrink: 0 }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: tc[t.type] || COLORS.deepBlue, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>{t.icon || "⭐"}</div>
              {i < sorted.length - 1 && <div style={{ width: 2, flex: 1, background: COLORS.lightGray, minHeight: 20 }} />}
            </div>
            <Card style={{ flex: 1, marginBottom: 8 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: COLORS.deepBlue }}>{t.title}</div>
              <div style={{ fontSize: 11, color: COLORS.gray, marginBottom: 4 }}>{t.date}</div>
              {t.description && <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5 }}>{t.description}</p>}
              <button onClick={() => setData(d => ({ ...d, timeline: (d.timeline || []).filter(x => x.id !== t.id) }))} style={{ background: "none", border: "none", color: COLORS.gray, cursor: "pointer", fontSize: 11, marginTop: 6 }}>🗑 Remove</button>
            </Card>
          </div>
        ))}
      <Modal open={modal} onClose={() => setModal(false)} title="Add Timeline Entry">
        <Select label="Type" value={form.type} onChange={v => setForm(f => ({ ...f, type: v }))}
          options={[{ value: "milestone", label: "⭐ Milestone" }, { value: "scholar", label: "🎓 Scholar" }, { value: "reward", label: "💸 Reward" }, { value: "story", label: "📖 Story" }]} />
        <Input label="Icon (emoji)" value={form.icon} onChange={v => setForm(f => ({ ...f, icon: v }))} placeholder="🎉 ⭐ 🎓" />
        <Input label="Title" value={form.title} onChange={v => setForm(f => ({ ...f, title: v }))} required placeholder="e.g. First reward given!" />
        <Input label="Date" type="date" value={form.date} onChange={v => setForm(f => ({ ...f, date: v }))} />
        <Input label="Description" type="textarea" value={form.description} onChange={v => setForm(f => ({ ...f, description: v }))} placeholder="Tell the story..." />
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <Btn onClick={save} style={{ flex: 1, justifyContent: "center" }}>Save 📖</Btn>
          <Btn onClick={() => setModal(false)} outline style={{ flex: 1, justifyContent: "center" }}>Cancel</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ─── COORDINATOR WORKSPACE SHELL ──────────────────────────────────────────────
function CoordWorkspace({ coord, workspace, setWorkspace, onBack, isOwnerViewing }) {
  const [tab, setTab] = useState("dashboard");
  const [saving, setSaving] = useState(false);
  const [saveTimer, setSaveTimer] = useState(null);

  const updateWs = useCallback((updater) => {
    setWorkspace(prev => {
      const next = updater(prev);
      if (saveTimer) clearTimeout(saveTimer);
      const t = setTimeout(async () => {
        setSaving(true);
        try { await apiPut(`/api/workspace/${coord._id}`, next); }
        finally { setSaving(false); }
      }, 1500);
      setSaveTimer(t);
      return next;
    });
  }, [coord._id, saveTimer]);

  return (
    <div style={{ fontFamily: "'Segoe UI',system-ui,sans-serif", background: COLORS.cream, minHeight: "100vh", maxWidth: 480, margin: "0 auto", paddingBottom: 80 }}>
      <div style={{ background: `linear-gradient(135deg,${COLORS.deepBlue},${COLORS.lightBlue})`, padding: "14px 16px 12px", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20 }}>🎓</span>
            <div>
              <div style={{ color: COLORS.white, fontWeight: 800, fontSize: 14 }}>{isOwnerViewing ? `${coord.name}'s Workspace` : "Scholars of Hope"}</div>
              <div style={{ color: saving ? "#FFD700" : COLORS.gold, fontSize: 11, fontWeight: 600 }}>
                {saving ? "💾 Saving..." : isOwnerViewing ? "👑 Viewing as Owner" : `👤 ${coord.name}`}
              </div>
            </div>
          </div>
          <button onClick={onBack} style={{ background: "rgba(255,255,255,0.15)", border: "none", color: COLORS.white, borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
            {isOwnerViewing ? "← Owner" : "Logout"}
          </button>
        </div>
      </div>
      <div style={{ padding: 16 }}>
        {tab === "dashboard" && <CoordDashboard data={workspace} coord={coord} />}
        {tab === "students" && <Students data={workspace} setData={updateWs} />}
        {tab === "financial" && <Financial data={workspace} setData={updateWs} />}
        {tab === "activity" && <Activity data={workspace} setData={updateWs} />}
        {tab === "gallery" && <Gallery data={workspace} setData={updateWs} />}
        {tab === "timeline" && <Timeline data={workspace} setData={updateWs} />}
      </div>
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, background: COLORS.white, borderTop: `1px solid ${COLORS.lightGray}`, display: "flex", boxShadow: "0 -4px 20px rgba(26,58,92,0.1)", zIndex: 100 }}>
        {COORD_TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, border: "none", background: "none", padding: "10px 2px 8px", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
            <span style={{ fontSize: 16 }}>{t.icon}</span>
            <span style={{ fontSize: 9, fontWeight: 700, color: tab === t.id ? COLORS.deepBlue : COLORS.gray, borderBottom: tab === t.id ? `2px solid ${COLORS.gold}` : "2px solid transparent", paddingBottom: 2 }}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [coordinators, setCoordinators] = useState([]);
  const [workspaces, setWorkspaces] = useState({});
  const [session, setSession] = useState(null);
  const [viewingCoord, setViewingCoord] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: verify saved token first, then load coordinators
  useEffect(() => {
    async function init() {
      try {
        // ── Step 1: Restore session from token ──
        const token = localStorage.getItem("soh_token");
        if (token) {
          const verifyRes = await fetch(`${API}/api/auth/verify`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (verifyRes.ok) {
            const verifyData = await verifyRes.json();
            setSession(verifyData.role === "coord"
              ? { role: "coord", coord: verifyData.coord }
              : { role: "owner" }
            );
          } else {
            // Token expired or invalid — clear it
            localStorage.removeItem("soh_token");
            localStorage.removeItem("soh_role");
            localStorage.removeItem("soh_coord");
          }
        }

        // ── Step 2: Load coordinators (always needed for login screen) ──
        const coords = await apiGet("/api/coordinators");
        setCoordinators(Array.isArray(coords) ? coords : []);

        // ── Step 3: Load workspaces ──
        const wss = {};
        await Promise.all((Array.isArray(coords) ? coords : []).map(async c => {
          const ws = await apiGet(`/api/workspace/${c._id}`);
          wss[c._id] = ws;
        }));
        setWorkspaces(wss);
      } catch (e) {
        console.error("Init error:", e);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("soh_token");
    localStorage.removeItem("soh_role");
    localStorage.removeItem("soh_coord");
    setSession(null);
    setViewingCoord(null);
  };

  const setWorkspace = (coordId) => (updater) => {
    setWorkspaces(prev => {
      const current = prev[coordId] || defaultWorkspace;
      return { ...prev, [coordId]: updater(current) };
    });
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(160deg,${COLORS.deepBlue},${COLORS.lightBlue})`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 52 }}>🎓</div>
      <div style={{ color: COLORS.white, fontSize: 18, fontWeight: 700 }}>Scholars of Hope</div>
      <div style={{ color: COLORS.gold, fontSize: 13 }}>Loading...</div>
    </div>
  );

  if (session?.role === "owner" && viewingCoord) {
    return <CoordWorkspace coord={viewingCoord} workspace={workspaces[viewingCoord._id] || defaultWorkspace} setWorkspace={setWorkspace(viewingCoord._id)} onBack={() => setViewingCoord(null)} isOwnerViewing={true} />;
  }

  if (session?.role === "owner") {
    return <OwnerPage coordinators={coordinators} setCoordinators={setCoordinators} workspaces={workspaces} onViewCoord={c => setViewingCoord(c)} onLogout={handleLogout} />;
  }

  if (session?.role === "coord") {
    return <CoordWorkspace coord={session.coord} workspace={workspaces[session.coord._id] || defaultWorkspace} setWorkspace={setWorkspace(session.coord._id)} onBack={handleLogout} isOwnerViewing={false} />;
  }

  return (
    <LoginScreen
      coordinators={coordinators}
      onOwnerLogin={() => setSession({ role: "owner" })}
      onCoordLogin={coord => setSession({ role: "coord", coord })}
    />
  );
}
