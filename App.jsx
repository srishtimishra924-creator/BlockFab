import React, { useEffect, useState } from "react";

import {
  LayoutDashboard,
  Database,
  Factory,
  ShieldCheck,
  Blocks,
  Activity,
  Cpu,
  CheckCircle2,
  Clock3,
  Menu,
  X,
  Plus,
  Search,
  ArrowUpRight,
  RefreshCw
} from "lucide-react";

import "./style.css";


/* =====================================================
   BACKEND
===================================================== */

const API = "http://localhost:5000";


/* =====================================================
   MAIN APP
===================================================== */

function App() {

  const [page, setPage] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  const [batches, setBatches] = useState([]);
  const [dashboard, setDashboard] = useState({
    totalBatches: 0,
    activeBatches: 0,
    completedBatches: 0,
    averageYield: "0.0",
    blockchainRecords: 0
  });

  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(false);


  /* =====================================================
     LOAD DATA
  ===================================================== */

  async function loadData() {

    try {

      setLoading(true);

      const [batchResponse, dashboardResponse] =
        await Promise.all([
          fetch(`${API}/api/batches`),
          fetch(`${API}/api/dashboard`)
        ]);

      if (!batchResponse.ok || !dashboardResponse.ok) {
        throw new Error("Backend error");
      }

      const batchData = await batchResponse.json();
      const dashboardData = await dashboardResponse.json();

      setBatches(batchData);
      setDashboard(dashboardData);

      setConnectionError(false);

    } catch (error) {

      console.error(error);

      setConnectionError(true);

    } finally {

      setLoading(false);

    }

  }


  useEffect(() => {

    loadData();

  }, []);


  /* =====================================================
     NAVIGATION
  ===================================================== */

  function navigate(target) {

    setPage(target);
    setMenuOpen(false);

  }


  return (

    <div className="app">


      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside
        className={
          menuOpen
            ? "sidebar open"
            : "sidebar"
        }
      >

        <div className="brand">

          <div className="brand-icon">
            <Blocks size={24} />
          </div>

          <div>

            <h2>BlockFab</h2>

            <span>
              Semiconductor Ledger
            </span>

          </div>

        </div>


        <nav>

          <NavItem
            icon={<LayoutDashboard size={19} />}
            text="Dashboard"
            active={page === "dashboard"}
            onClick={() => navigate("dashboard")}
          />

          <NavItem
            icon={<Database size={19} />}
            text="Wafer Batches"
            active={page === "batches"}
            onClick={() => navigate("batches")}
          />

          <NavItem
            icon={<Factory size={19} />}
            text="Manufacturing"
            active={page === "manufacturing"}
            onClick={() => navigate("manufacturing")}
          />

          <NavItem
            icon={<ShieldCheck size={19} />}
            text="Quality Control"
            active={page === "quality"}
            onClick={() => navigate("quality")}
          />

          <NavItem
            icon={<Blocks size={19} />}
            text="Blockchain Ledger"
            active={page === "ledger"}
            onClick={() => navigate("ledger")}
          />

          <NavItem
            icon={<Search size={19} />}
            text="Verify Record"
            active={page === "verify"}
            onClick={() => navigate("verify")}
          />

        </nav>


        <div className="network-card">

          <span
            className={
              connectionError
                ? "online offline"
                : "online"
            }
          ></span>

          <div>

            <strong>
              {connectionError
                ? "Network Offline"
                : "Network Online"}
            </strong>

            <small>
              Local BlockFab API
            </small>

          </div>

        </div>

      </aside>


      {/* =================================================
          MAIN
      ================================================= */}

      <main className="main">


        {/* TOPBAR */}

        <header className="topbar">

          <button
            className="menu-button"
            onClick={() =>
              setMenuOpen(!menuOpen)
            }
          >

            {menuOpen
              ? <X />
              : <Menu />
            }

          </button>


          <div>

            <h1>
              {getTitle(page)}
            </h1>

            <p>
              Blockchain-enabled semiconductor manufacturing
            </p>

          </div>


          <div className="connection">

            <span></span>

            {connectionError
              ? "Backend Disconnected"
              : "Backend Connected"}

          </div>

        </header>


        {/* CONTENT */}

        <section className="content">


          {loading ? (

            <div className="loading-card">

              <RefreshCw className="spin" />

              <h2>
                Connecting to BlockFab...
              </h2>

              <p>
                Loading manufacturing data from backend.
              </p>

            </div>

          ) : connectionError ? (

            <div className="loading-card">

              <X size={45} />

              <h2>
                Unable to connect to BlockFab backend
              </h2>

              <p>
                Make sure server.js is running on port 5000.
              </p>

              <button
                className="primary"
                onClick={loadData}
              >
                <RefreshCw size={18} />
                Retry Connection
              </button>

            </div>

          ) : (

            <>

              {page === "dashboard" && (

                <Dashboard
                  batches={batches}
                  dashboard={dashboard}
                  navigate={navigate}
                />

              )}


              {page === "batches" && (

                <Batches
                  batches={batches}
                  refresh={loadData}
                />

              )}


              {page === "manufacturing" && (

                <Manufacturing
                  batches={batches}
                  refresh={loadData}
                />

              )}


              {page === "quality" && (

                <Quality
                  batches={batches}
                />

              )}


              {page === "ledger" && (

                <Ledger
                  batches={batches}
                />

              )}


              {page === "verify" && (

                <Verify />

              )}

            </>

          )}

        </section>

      </main>

    </div>

  );

}


/* =====================================================
   NAV ITEM
===================================================== */

function NavItem({
  icon,
  text,
  active,
  onClick
}) {

  return (

    <button
      className={
        active
          ? "nav-item active"
          : "nav-item"
      }
      onClick={onClick}
    >

      {icon}

      <span>
        {text}
      </span>

    </button>

  );

}


/* =====================================================
   PAGE TITLE
===================================================== */

function getTitle(page) {

  const titles = {

    dashboard:
      "Operations Dashboard",

    batches:
      "Wafer Batches",

    manufacturing:
      "Manufacturing Events",

    quality:
      "Quality Control",

    ledger:
      "Blockchain Ledger",

    verify:
      "Record Verification"

  };

  return titles[page];

}


/* =====================================================
   DASHBOARD
===================================================== */

function Dashboard({
  batches,
  dashboard,
  navigate
}) {

  return (

    <>


      {/* HERO */}

      <div className="hero">

        <div className="hero-text">

          <span className="eyebrow">
            BLOCKCHAIN ENABLED FAB
          </span>


          <h2>

            Manufacturing data

            <br />

            <span>
              you can trust.
            </span>

          </h2>


          <p>

            Track semiconductor wafer batches,
            manufacturing events and quality records
            using tamper-evident blockchain technology.

          </p>


          <button
            className="primary"
            onClick={() =>
              navigate("batches")
            }
          >

            Explore Wafer Batches

            <ArrowUpRight size={17} />

          </button>

        </div>


        <div className="chip-visual">

          <div className="chip-core">

            <Cpu size={60} />

            <strong>
              5nm
            </strong>

          </div>


          <div className="block block1">
            BLOCK
          </div>

          <div className="block block2">
            BLOCK
          </div>

          <div className="block block3">
            BLOCK
          </div>

        </div>

      </div>


      {/* STATS */}

      <div className="stats">


        <Stat
          icon={<Database />}
          title="Total Batches"
          value={dashboard.totalBatches}
          text="Registered wafers"
        />


        <Stat
          icon={<Activity />}
          title="Active Production"
          value={dashboard.activeBatches}
          text="Batches in process"
        />


        <Stat
          icon={<CheckCircle2 />}
          title="Average Yield"
          value={`${dashboard.averageYield}%`}
          text="Current production"
        />


        <Stat
          icon={<Blocks />}
          title="Ledger Records"
          value={dashboard.blockchainRecords}
          text="Verified events"
        />


      </div>


      {/* RECENT BATCHES */}

      <div className="section-title">

        <div>

          <h3>
            Recent Wafer Batches
          </h3>

          <p>
            Latest manufacturing activity
          </p>

        </div>


        <button
          className="view-button"
          onClick={() =>
            navigate("batches")
          }
        >
          View all
        </button>

      </div>


      <BatchTable
        batches={batches}
      />

    </>

  );

}


/* =====================================================
   STAT
===================================================== */

function Stat({
  icon,
  title,
  value,
  text
}) {

  return (

    <div className="stat-card">

      <div className="stat-icon">
        {icon}
      </div>

      <div>

        <span>
          {title}
        </span>

        <strong>
          {value}
        </strong>

        <small>
          {text}
        </small>

      </div>

    </div>

  );

}


/* =====================================================
   BATCHES PAGE
===================================================== */

function Batches({
  batches,
  refresh
}) {

  const [showForm, setShowForm] =
    useState(false);

  const [waferId, setWaferId] =
    useState("");

  const [product, setProduct] =
    useState("");

  const [technology, setTechnology] =
    useState("");

  const [customer, setCustomer] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [saving, setSaving] =
    useState(false);


  async function registerBatch(e) {

    e.preventDefault();

    setMessage("");


    if (
      !waferId ||
      !product ||
      !technology
    ) {

      setMessage(
        "Please fill all required fields."
      );

      return;

    }


    try {

      setSaving(true);


      const response = await fetch(
        `${API}/api/batches`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json"
          },

          body: JSON.stringify({

            waferId,

            product,

            technology,

            customer

          })

        }
      );


      const data =
        await response.json();


      if (!response.ok) {

        throw new Error(
          data.message ||
          "Unable to register batch."
        );

      }


      setMessage(
        "✓ Wafer batch registered successfully."
      );


      setWaferId("");
      setProduct("");
      setTechnology("");
      setCustomer("");

      setShowForm(false);

      await refresh();

    } catch (error) {

      setMessage(
        `Error: ${error.message}`
      );

    } finally {

      setSaving(false);

    }

  }


  return (

    <>


      <div className="page-heading">

        <div>

          <h2>
            Wafer Batch Registry
          </h2>

          <p>
            Digital identity for every semiconductor wafer.
          </p>

        </div>


        <button
          className="primary"
          onClick={() =>
            setShowForm(!showForm)
          }
        >

          <Plus size={18} />

          Register Batch

        </button>

      </div>


      {message && (

        <div className="message">
          {message}
        </div>

      )}


      {showForm && (

        <div className="form-card batch-form">

          <div className="card-heading">

            <Database size={25} />

            <div>

              <h2>
                Register New Wafer
              </h2>

              <p>
                Create a digital identity for a wafer batch.
              </p>

            </div>

          </div>


          <form
            onSubmit={registerBatch}
          >

            <label>

              Wafer ID

              <input
                value={waferId}
                onChange={(e) =>
                  setWaferId(e.target.value)
                }
                placeholder="WF-2026-004"
              />

            </label>


            <label>

              Product

              <input
                value={product}
                onChange={(e) =>
                  setProduct(e.target.value)
                }
                placeholder="3nm Logic Wafer"
              />

            </label>


            <label>

              Technology

              <input
                value={technology}
                onChange={(e) =>
                  setTechnology(e.target.value)
                }
                placeholder="3nm FinFET"
              />

            </label>


            <label>

              Customer

              <input
                value={customer}
                onChange={(e) =>
                  setCustomer(e.target.value)
                }
                placeholder="Demo Customer"
              />

            </label>


            <button
              className="primary"
              disabled={saving}
            >

              <Plus size={18} />

              {saving
                ? "Registering..."
                : "Register Batch"}

            </button>

          </form>

        </div>

      )}


      <BatchTable
        batches={batches}
      />

    </>

  );

}


/* =====================================================
   BATCH TABLE
===================================================== */

function BatchTable({
  batches
}) {

  if (!batches.length) {

    return (

      <div className="table-card">

        <div className="empty-state">

          <Database size={40} />

          <h3>
            No wafer batches found
          </h3>

          <p>
            Register your first wafer batch.
          </p>

        </div>

      </div>

    );

  }


  return (

    <div className="table-card">

      <table>

        <thead>

          <tr>

            <th>
              Wafer ID
            </th>

            <th>
              Product
            </th>

            <th>
              Technology
            </th>

            <th>
              Status
            </th>

            <th>
              Yield
            </th>

            <th>
              Ledger
            </th>

          </tr>

        </thead>


        <tbody>

          {batches.map(
            (batch) => (

              <tr
                key={batch.id}
              >

                <td>

                  <strong>
                    {batch.waferId}
                  </strong>

                  <small>
                    {batch.id}
                  </small>

                </td>


                <td>
                  {batch.product}
                </td>


                <td>

                  <span className="technology">
                    {batch.technology}
                  </span>

                </td>


                <td>

                  <Status
                    status={
                      batch.status
                    }
                  />

                </td>


                <td>

                  <div className="yield">

                    <span>
                      {Number(
                        batch.yield || 0
                      ).toFixed(1)}
                      %
                    </span>


                    <div>

                      <i
                        style={{
                          width:
                            `${Number(
                              batch.yield || 0
                            )}%`
                        }}
                      ></i>

                    </div>

                  </div>

                </td>


                <td>

                  <span className="verified">

                    <CheckCircle2
                      size={14}
                    />

                    {batch.events?.length || 0}
                    {" "}Records

                  </span>

                </td>

              </tr>

            )
          )}

        </tbody>

      </table>

    </div>

  );

}


/* =====================================================
   STATUS
===================================================== */

function Status({
  status
}) {

  const completed =
    status === "Completed";


  return (

    <span
      className={
        completed
          ? "status completed"
          : "status production"
      }
    >

      {completed
        ? <CheckCircle2 size={14} />
        : <Clock3 size={14} />
      }

      {status}

    </span>

  );

}


/* =====================================================
   MANUFACTURING
===================================================== */

function Manufacturing({
  batches,
  refresh
}) {

  const [selected, setSelected] =
    useState("");

  const [stage, setStage] =
    useState("Lithography");

  const [description, setDescription] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [saving, setSaving] =
    useState(false);


  async function submit(e) {

    e.preventDefault();

    setMessage("");


    if (!selected) {

      setMessage(
        "Please select a wafer batch."
      );

      return;

    }


    try {

      setSaving(true);


      const response =
        await fetch(
          `${API}/api/batches/${selected}/events`,
          {

            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body: JSON.stringify({

              type: stage,

              description:
                description ||
                `${stage} process completed successfully.`

            })

          }
        );


      const data =
        await response.json();


      if (!response.ok) {

        throw new Error(
          data.message ||
          "Unable to save event."
        );

      }


      setMessage(
        `✓ ${stage} manufacturing event recorded successfully.`
      );


      setDescription("");

      await refresh();

    } catch (error) {

      setMessage(
        `Error: ${error.message}`
      );

    } finally {

      setSaving(false);

    }

  }


  return (

    <div className="two-column">


      <div className="form-card">

        <div className="card-heading">

          <Factory size={25} />

          <div>

            <h2>
              Record Manufacturing Event
            </h2>

            <p>
              Create a traceable manufacturing record.
            </p>

          </div>

        </div>


        <form
          onSubmit={submit}
        >

          <label>

            Wafer Batch

            <select
              value={selected}
              onChange={(e) =>
                setSelected(e.target.value)
              }
            >

              <option value="">
                Select batch
              </option>


              {batches.map(
                (batch) => (

                  <option
                    key={batch.id}
                    value={batch.id}
                  >

                    {batch.waferId}
                    {" — "}
                    {batch.product}

                  </option>

                )
              )}

            </select>

          </label>


          <label>

            Process Stage

            <select
              value={stage}
              onChange={(e) =>
                setStage(e.target.value)
              }
            >

              <option>
                Lithography
              </option>

              <option>
                Etching
              </option>

              <option>
                Deposition
              </option>

              <option>
                Ion Implantation
              </option>

              <option>
                CMP
              </option>

              <option>
                Inspection
              </option>

            </select>

          </label>


          <label>

            Event Description

            <textarea
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value
                )
              }
              placeholder="Describe manufacturing event..."
            />

          </label>


          <button
            className="primary"
            disabled={saving}
          >

            <Blocks size={18} />

            {saving
              ? "Writing to Ledger..."
              : "Write to Ledger"}

          </button>

        </form>


        {message && (

          <div className="message">
            {message}
          </div>

        )}

      </div>


      <div className="info-card">

        <Blocks size={40} />

        <h2>
          Immutable Manufacturing History
        </h2>

        <p>

          Each manufacturing event receives
          a cryptographic identity and is
          stored in the BlockFab ledger.

        </p>


        <div className="chain">

          <div>

            <span>
              BLOCK #001
            </span>

            <strong>
              Wafer Created
            </strong>

          </div>


          <div>

            <span>
              BLOCK #002
            </span>

            <strong>
              Manufacturing Event
            </strong>

          </div>


          <div>

            <span>
              BLOCK #003
            </span>

            <strong>
              Inspection
            </strong>

          </div>

        </div>

      </div>

    </div>

  );

}


/* =====================================================
   QUALITY
===================================================== */

function Quality({
  batches
}) {

  return (

    <>

      <div className="page-heading">

        <div>

          <h2>
            Quality Control
          </h2>

          <p>
            Semiconductor manufacturing yield monitoring.
          </p>

        </div>

      </div>


      <div className="quality-grid">

        {batches.map(
          (batch) => (

            <div
              className="quality-card"
              key={batch.id}
            >

              <div className="quality-top">

                <div>

                  <strong>
                    {batch.waferId}
                  </strong>

                  <span>
                    {batch.product}
                  </span>

                </div>


                <CheckCircle2
                  size={25}
                />

              </div>


              <div className="quality-value">

                {Number(
                  batch.yield || 0
                ).toFixed(1)}%

                <span>
                  yield
                </span>

              </div>


              <div className="quality-progress">

                <i
                  style={{
                    width:
                      `${Number(
                        batch.yield || 0
                      )}%`
                  }}
                ></i>

              </div>


              <p>

                Production quality is within
                monitoring range.

              </p>

            </div>

          )
        )}

      </div>

    </>

  );

}


/* =====================================================
   LEDGER
===================================================== */

function Ledger({
  batches
}) {

  const events = [];


  batches.forEach(
    (batch) => {

      (batch.events || []).forEach(
        (event) => {

          events.push({

            ...event,

            batchId: batch.id,

            waferId: batch.waferId,

            product: batch.product

          });

        }
      );

    }
  );


  events.sort(
    (a, b) =>
      new Date(b.timestamp) -
      new Date(a.timestamp)
  );


  return (

    <>

      <div className="page-heading">

        <div>

          <h2>
            Blockchain Ledger
          </h2>

          <p>
            Tamper-evident manufacturing records.
          </p>

        </div>


        <div className="ledger-online">

          ● Network synchronized

        </div>

      </div>


      <div className="ledger-list">

        {events.map(
          (event, index) => (

            <div
              className="ledger-item"
              key={
                event.hash ||
                index
              }
            >

              <div className="block-number">

                #{String(
                  index + 1
                ).padStart(3, "0")}

              </div>


              <div>

                <strong>

                  {event.type}

                </strong>


                <span>

                  {event.waferId}
                  {" · "}
                  {event.product}

                </span>


                <span>

                  {event.description}

                </span>


                <code>

                  {event.hash}

                </code>

              </div>


              <CheckCircle2 />

            </div>

          )
        )}

      </div>

    </>

  );

}


/* =====================================================
   VERIFY
===================================================== */

function Verify() {

  const [batch, setBatch] =
    useState("");

  const [hash, setHash] =
    useState("");

  const [result, setResult] =
    useState(null);

  const [loading, setLoading] =
    useState(false);


  async function verify() {

    setResult(null);


    if (
      !batch.trim() ||
      !hash.trim()
    ) {

      setResult({

        verified: false,

        message:
          "Please enter Batch/Wafer ID and blockchain hash."

      });

      return;

    }


    try {

      setLoading(true);


      const response =
        await fetch(
          `${API}/api/verify`,
          {

            method: "POST",

            headers: {

              "Content-Type":
                "application/json"

            },

            body: JSON.stringify({

              batchId:
                batch.trim(),

              hash:
                hash.trim()

            })

          }
        );


      const data =
        await response.json();


      setResult({

        verified:
          Boolean(data.verified),

        message:
          data.message

      });


    } catch (error) {

      setResult({

        verified: false,

        message:
          "Unable to connect to BlockFab backend."

      });

    } finally {

      setLoading(false);

    }

  }


  return (

    <div className="verify-wrapper">

      <div className="verify-card">


        <div className="verify-icon">

          <ShieldCheck
            size={42}
          />

        </div>


        <h2>
          Verify Manufacturing Record
        </h2>


        <p>

          Verify whether a manufacturing
          record exists in the BlockFab ledger.

        </p>


        <label>

          Batch / Wafer ID

          <input
            value={batch}
            onChange={(e) =>
              setBatch(e.target.value)
            }
            placeholder="WF-2026-001"
          />

        </label>


        <label>

          Blockchain Hash

          <input
            value={hash}
            onChange={(e) =>
              setHash(e.target.value)
            }
            placeholder="0x..."
          />

        </label>


        <button
          className="primary"
          onClick={verify}
          disabled={loading}
        >

          <Search size={18} />

          {loading
            ? "Verifying..."
            : "Verify Record"}

        </button>


        {result && (

          <div
            className={
              result.verified
                ? "verify-result success"
                : "verify-result error"
            }
          >

            {result.verified
              ? <CheckCircle2 />
              : <X />
            }


            <div>

              <strong>

                {result.verified
                  ? "Record Verified"
                  : "Verification Failed"}

              </strong>


              <span>

                {result.message}

              </span>

            </div>

          </div>

        )}

      </div>

    </div>

  );

}


export default App;