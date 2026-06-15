require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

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

// ── Coordinator Routes ─────────────────────────────────────────────────────
app.get("/api/coordinators", async (req, res) => {
  try {
    const coords = await Coordinator.find().sort({ createdAt: 1 });
    res.json(coords);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post("/api/coordinators", async (req, res) => {
  try {
    const coord = await Coordinator.create(req.body);
    res.json(coord);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete("/api/coordinators/:id", async (req, res) => {
  try {
    await Coordinator.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Workspace Routes ───────────────────────────────────────────────────────
app.get("/api/workspace/:coordId", async (req, res) => {
  try {
    let ws = await Workspace.findOne({ coordId: req.params.coordId });
    if (!ws) ws = { students:[], financials:[], coordinatorLogs:[], gallery:[], timeline:[], followUps:[] };
    res.json(ws);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put("/api/workspace/:coordId", async (req, res) => {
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
