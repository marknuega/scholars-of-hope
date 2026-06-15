require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

const JWT_SECRET = process.env.JWT_SECRET || "scholars-hope-secret-key";

// ── MongoDB Connection ─────────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/scholars_of_hope")
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB error:", err));

// ── Schemas ───────────────────────────────────────────────────────────────
const CoordinatorSchema = new mongoose.Schema({
  name: String,
  location: String,
  phone: String,
  pin: String,
  joinedDate: String,
}, { timestamps: true });

const WorkspaceSchema = new mongoose.Schema({
  coordId: { type: String, required: true, unique: true },
  students: { type: Array, default: [] },
  financials: { type: Array, default: [] },
  coordinatorLogs: { type: Array, default: [] },
  gallery: { type: Array, default: [] },
  timeline: { type: Array, default: [] },
  followUps: { type: Array, default: [] },
}, { timestamps: true });

const Coordinator = mongoose.model("Coordinator", CoordinatorSchema);
const Workspace = mongoose.model("Workspace", WorkspaceSchema);

// ── JWT Middleware ─────────────────────────────────────────────────────────
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

// ── Auth Routes ────────────────────────────────────────────────────────────

// Owner login
app.post("/api/auth/owner", (req, res) => {
  const { pin } = req.body;
  const OWNER_PIN = process.env.OWNER_PIN || "1234";
  if (pin !== OWNER_PIN) return res.status(401).json({ error: "Wrong PIN" });
  const token = jwt.sign({ role: "owner" }, JWT_SECRET, { expiresIn: "30d" });
  res.json({ token, role: "owner" });
});

// Coordinator login
app.post("/api/auth/coordinator", async (req, res) => {
  try {
    const { coordId, pin } = req.body;
    const coord = await Coordinator.findById(coordId);
    if (!coord || coord.pin !== pin) return res.status(401).json({ error: "Wrong PIN" });
    const token = jwt.sign(
      { role: "coord", coordId: coord._id, name: coord.name },
      JWT_SECRET,
      { expiresIn: "30d" }
    );
    res.json({ token, role: "coord", coord });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Verify token (used on app refresh)
app.get("/api/auth/verify", verifyToken, async (req, res) => {
  try {
    if (req.user.role === "coord") {
      const coord = await Coordinator.findById(req.user.coordId);
      if (!coord) return res.status(401).json({ error: "Coordinator not found" });
      return res.json({ role: "coord", coord });
    }
    res.json({ role: "owner" });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Coordinator Routes ─────────────────────────────────────────────────────
app.get("/api/coordinators", async (req, res) => {
  try {
    const coords = await Coordinator.find().sort({ createdAt: 1 });
    res.json(coords);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post("/api/coordinators", verifyToken, async (req, res) => {
  try {
    const coord = await Coordinator.create(req.body);
    res.json(coord);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete("/api/coordinators/:id", verifyToken, async (req, res) => {
  try {
    await Coordinator.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Workspace Routes ───────────────────────────────────────────────────────
app.get("/api/workspace/:coordId", async (req, res) => {
  try {
    let ws = await Workspace.findOne({ coordId: req.params.coordId });
    if (!ws) ws = { students: [], financials: [], coordinatorLogs: [], gallery: [], timeline: [], followUps: [] };
    res.json(ws);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put("/api/workspace/:coordId", verifyToken, async (req, res) => {
  try {
    const ws = await Workspace.findOneAndUpdate(
      { coordId: req.params.coordId },
      { ...req.body, coordId: req.params.coordId },
      { upsert: true, new: true }
    );
    res.json(ws);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Serve React build in production ───────────────────────────────────────
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../client/build")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../client/build/index.html"));
  });
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
