import express from "express";
import cors from "cors";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "batches.json");


function ensureDataFile() {

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DATA_FILE)) {

    const batches = [
      {
        id: "BF-001",
        waferId: "WF-2026-001",
        product: "3nm Logic Wafer",
        technology: "3nm FinFET",
        customer: "TSMC Demo Customer",
        location: "Taiwan Fab",
        status: "Completed",
        yield: 96.8,
        events: [
          {
            type: "Wafer Created",
            description: "Initial wafer batch registered.",
            timestamp: new Date().toISOString(),
            hash: createHash("BF-001-Wafer-Created")
          },
          {
            type: "Lithography",
            description: "Advanced lithography process completed.",
            timestamp: new Date().toISOString(),
            hash: createHash("BF-001-Lithography")
          },
          {
            type: "Inspection",
            description: "Final wafer inspection completed.",
            timestamp: new Date().toISOString(),
            hash: createHash("BF-001-Inspection")
          }
        ]
      },

      {
        id: "BF-002",
        waferId: "WF-2026-002",
        product: "5nm Logic Wafer",
        technology: "5nm FinFET",
        customer: "Semiconductor Client",
        location: "Fab 18",
        status: "In Production",
        yield: 94.2,
        events: [
          {
            type: "Wafer Created",
            description: "Production wafer registered.",
            timestamp: new Date().toISOString(),
            hash: createHash("BF-002-Wafer-Created")
          },
          {
            type: "Deposition",
            description: "Thin film deposition process started.",
            timestamp: new Date().toISOString(),
            hash: createHash("BF-002-Deposition")
          }
        ]
      },

      {
        id: "BF-003",
        waferId: "WF-2026-003",
        product: "7nm SoC Wafer",
        technology: "7nm FinFET",
        customer: "Global Semiconductor Client",
        location: "Fab 12",
        status: "Completed",
        yield: 97.4,
        events: [
          {
            type: "Wafer Created",
            description: "SoC wafer batch created.",
            timestamp: new Date().toISOString(),
            hash: createHash("BF-003-Wafer-Created")
          },
          {
            type: "Inspection",
            description: "Quality inspection passed.",
            timestamp: new Date().toISOString(),
            hash: createHash("BF-003-Inspection")
          }
        ]
      }
    ];

    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify(batches, null, 2)
    );
  }
}


function readBatches() {
  ensureDataFile();

  return JSON.parse(
    fs.readFileSync(DATA_FILE, "utf8")
  );
}


function saveBatches(batches) {

  fs.writeFileSync(
    DATA_FILE,
    JSON.stringify(batches, null, 2)
  );
}


function createHash(data) {

  return (
    "0x" +
    crypto
      .createHash("sha256")
      .update(String(data))
      .digest("hex")
  );
}


/* =========================
   HOME
========================= */

app.get("/", (req, res) => {

  res.json({
    application: "BlockFab",
    status: "online",
    message: "Blockchain Semiconductor Traceability API"
  });

});


/* =========================
   HEALTH
========================= */

app.get("/api/health", (req, res) => {

  res.json({
    status: "online",
    application: "BlockFab"
  });

});


/* =========================
   DASHBOARD
========================= */

app.get("/api/dashboard", (req, res) => {

  const batches = readBatches();

  const totalBatches = batches.length;

  const activeBatches = batches.filter(
    batch => batch.status !== "Completed"
  ).length;

  const completedBatches = batches.filter(
    batch => batch.status === "Completed"
  ).length;

  const averageYield =
    totalBatches > 0
      ? (
          batches.reduce(
            (sum, batch) =>
              sum + Number(batch.yield || 0),
            0
          ) / totalBatches
        ).toFixed(1)
      : "0.0";

  const blockchainRecords =
    batches.reduce(
      (sum, batch) =>
        sum + batch.events.length,
      0
    );

  res.json({
    totalBatches,
    activeBatches,
    completedBatches,
    averageYield,
    blockchainRecords
  });

});


/* =========================
   GET BATCHES
========================= */

app.get("/api/batches", (req, res) => {

  res.json(readBatches());

});


/* =========================
   GET SINGLE BATCH
========================= */

app.get("/api/batches/:id", (req, res) => {

  const batches = readBatches();

  const batch = batches.find(
    item =>
      item.id === req.params.id ||
      item.waferId === req.params.id
  );

  if (!batch) {

    return res.status(404).json({
      message: "Batch not found"
    });

  }

  res.json(batch);

});


/* =========================
   CREATE BATCH
========================= */

app.post("/api/batches", (req, res) => {

  const batches = readBatches();

  const {
    waferId,
    product,
    technology,
    customer
  } = req.body;

  if (!waferId || !product || !technology) {

    return res.status(400).json({
      message:
        "waferId, product and technology are required"
    });

  }

  const existing = batches.find(
    batch => batch.waferId === waferId
  );

  if (existing) {

    return res.status(409).json({
      message: "Wafer ID already exists"
    });

  }

  const timestamp =
    new Date().toISOString();

  const batch = {

    id:
      "BF-" +
      Date.now(),

    waferId,

    product,

    technology,

    customer:
      customer || "Internal",

    location:
      "Fab-01",

    status:
      "Registered",

    yield:
      0,

    createdAt:
      timestamp,

    events: []

  };

  const eventData = {

    batchId: batch.id,

    type: "Wafer Created",

    timestamp

  };

  batch.events.push({

    type: "Wafer Created",

    description:
      "Wafer batch registered in BlockFab.",

    timestamp,

    hash:
      createHash(
        JSON.stringify(eventData)
      )

  });

  batches.push(batch);

  saveBatches(batches);

  res.status(201).json(batch);

});


/* =========================
   MANUFACTURING EVENT
========================= */

app.post(
  "/api/batches/:id/events",
  (req, res) => {

    const batches = readBatches();

    const batch = batches.find(
      item => item.id === req.params.id
    );

    if (!batch) {

      return res.status(404).json({
        message: "Batch not found"
      });

    }

    const {
      type,
      description
    } = req.body;

    if (!type) {

      return res.status(400).json({
        message: "Event type is required"
      });

    }

    const timestamp =
      new Date().toISOString();

    const previousHash =
      batch.events.length
        ? batch.events[
            batch.events.length - 1
          ].hash
        : null;

    const eventData = {

      batchId: batch.id,

      waferId: batch.waferId,

      type,

      description,

      timestamp,

      previousHash

    };

    const event = {

      type,

      description:
        description ||
        "Manufacturing event recorded.",

      timestamp,

      hash:
        createHash(
          JSON.stringify(eventData)
        )

    };

    batch.events.push(event);

    if (type === "Inspection") {
      batch.status = "Completed";
    } else {
      batch.status = "In Production";
    }

    saveBatches(batches);

    res.status(201).json(event);

  }
);


/* =========================
   UPDATE YIELD
========================= */

app.patch(
  "/api/batches/:id/yield",
  (req, res) => {

    const batches = readBatches();

    const batch = batches.find(
      item => item.id === req.params.id
    );

    if (!batch) {

      return res.status(404).json({
        message: "Batch not found"
      });

    }

    const value =
      Number(req.body.yield);

    if (
      Number.isNaN(value) ||
      value < 0 ||
      value > 100
    ) {

      return res.status(400).json({
        message:
          "Yield must be between 0 and 100"
      });

    }

    batch.yield = value;

    saveBatches(batches);

    res.json(batch);

  }
);


/* =========================
   VERIFY
========================= */

app.post("/api/verify", (req, res) => {

  const {
    batchId,
    hash
  } = req.body;

  if (!batchId || !hash) {

    return res.json({
      verified: false,
      message:
        "Batch ID and hash are required"
    });

  }

  const batches = readBatches();

  const batch = batches.find(
    item =>
      item.id === batchId ||
      item.waferId === batchId
  );

  if (!batch) {

    return res.json({
      verified: false,
      message: "Batch does not exist"
    });

  }

  const event = batch.events.find(
    item =>
      item.hash.trim() === hash.trim()
  );

  res.json({

    verified:
      Boolean(event),

    message:
      event
        ? "Blockchain record verified successfully"
        : "Hash not found in ledger"

  });

});


/* =========================
   404
========================= */

app.use((req, res) => {

  res.status(404).json({
    message: "API endpoint not found",
    endpoint: req.originalUrl
  });

});


/* =========================
   START SERVER
========================= */

ensureDataFile();

app.listen(PORT, () => {

  console.log("");
  console.log("====================================");
  console.log("      BLOCKFAB BACKEND SERVER");
  console.log("====================================");
  console.log(
    `Server running on http://localhost:${PORT}`
  );
  console.log(
    `Health: http://localhost:${PORT}/api/health`
  );
  console.log(
    `Dashboard: http://localhost:${PORT}/api/dashboard`
  );
  console.log(
    `Batches: http://localhost:${PORT}/api/batches`
  );
  console.log("====================================");
  console.log("");

});