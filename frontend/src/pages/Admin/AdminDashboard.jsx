// src/pages/Admin/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import CreateElection from "./CreateElection";
import { Link } from "react-router-dom";
import "../../styles/admin.css"; // make sure this file exists (below)

/* ----------------- Helpers / Small UI bits ----------------- */

function formatShort(dtIso) {
  if (!dtIso) return "—";
  try {
    const d = new Date(dtIso);
    return d.toLocaleString();
  } catch {
    return dtIso;
  }
}

function StatusBadge({ status }) {
  const cls = {
    upcoming: "badge badge-upcoming",
    ongoing: "badge badge-ongoing",
    closed: "badge badge-closed"
  }[status] || "badge";
  return <span className={cls}>{status}</span>;
}

function StatCard({ title, value, hint }) {
  return (
    <div className="stat-card card">
      <div className="stat-title">{title}</div>
      <div className="stat-value">{value}</div>
      {hint && <div className="small muted">{hint}</div>}
    </div>
  );
}

function BarChart({ data = [], height = 220 }) {
  // very small, responsive svg bar chart
  const max = Math.max(1, ...data.map(d => d.votes || 0));
  const gap = 12;
  const bars = data.length || 1;
  const barW = Math.max(18, (Math.max(320, bars * 60) - gap * (bars - 1)) / bars);
  const colors = ["#0ea57a", "#0b6b63", "#d4a017", "#ff8c42", "#7c3aed", "#06b6d4"];
  return (
    <div className="barchart-wrap" style={{ height }}>
      <svg viewBox={`0 0 ${bars * (barW + gap)} ${height}`} preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: "100%" }}>
        {data.map((d, i) => {
          const h = ((d.votes || 0) / max) * (height - 30);
          const x = i * (barW + gap) + 8;
          const y = height - h - 20;
          return (
            <g key={i}>
              <rect x={x} y={y} width={barW} height={h} rx={6} fill={colors[i % colors.length]} />
              <text x={x + barW / 2} y={height - 4} fontSize="11" textAnchor="middle" fill="#09433a">{d.name}</text>
              <text x={x + barW / 2} y={y - 6} fontSize="11" textAnchor="middle" fill="#022" fontWeight="700">{d.votes}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function MiniPie({ data = [], size = 120 }) {
  const total = data.reduce((s, d) => s + (d.votes || 0), 0) || 1;
  let angle = -90;
  const cx = size / 2, cy = size / 2, r = size / 2 - 6;
  const colors = ["#0ea57a", "#0b6b63", "#d4a017", "#ff8c42", "#7c3aed", "#06b6d4"];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {data.map((d, i) => {
        const portion = (d.votes || 0) / total;
        const sweep = portion * 360;
        const start = angle;
        const end = angle + sweep;
        const large = sweep > 180 ? 1 : 0;
        const sx = cx + r * Math.cos(Math.PI * start / 180);
        const sy = cy + r * Math.sin(Math.PI * start / 180);
        const ex = cx + r * Math.cos(Math.PI * end / 180);
        const ey = cy + r * Math.sin(Math.PI * end / 180);
        const path = `M ${cx} ${cy} L ${sx} ${sy} A ${r} ${r} 0 ${large} 1 ${ex} ${ey} Z`;
        angle = end;
        return <path key={i} d={path} fill={colors[i % colors.length]} stroke="#fff" strokeWidth="0.6" />;
      })}
      <circle cx={cx} cy={cy} r={12} fill="#fff" />
    </svg>
  );
}

/* ----------------- Main Admin Dashboard ----------------- */

export default function AdminDashboard() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editInitial, setEditInitial] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [candidatesRows, setCandidatesRows] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadElections = async () => {
    setLoading(true); setError(null);
    try {
      const res = await api.get("/elections");
      const data = Array.isArray(res.data) ? res.data : (res.data?.elections || []);
      setList(data);
      if (!selectedId && data.length) setSelectedId(data[0].id);
      // keep selected if exists
      if (selectedId) {
        const still = data.find(d => d.id === selectedId);
        if (!still && data.length) setSelectedId(data[0].id);
      }
    } catch (err) {
      console.error("loadElections", err);
      setError("Could not load elections. Is backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadElections(); }, []);

  // load candidates results for selected election (polling)
  useEffect(() => {
    let mounted = true;
    const loadResults = async () => {
      if (!selectedId) { setCandidatesRows([]); setTotalVotes(0); return; }
      try {
        const res = await api.get(`/election/${selectedId}/results`);
        const rows = Array.isArray(res.data) ? res.data : (res.data?.results || []);
        if (!mounted) return;
        setCandidatesRows(rows);
        setTotalVotes(rows.reduce((s, r) => s + (r.votes || 0), 0));
      } catch (e) {
        // results return 403 until closed; that's expected -> clear UI
        if (e?.response?.status === 403) {
          setCandidatesRows([]);
          setTotalVotes(0);
        } else {
          console.error("loadResults err", e);
          setCandidatesRows([]); setTotalVotes(0);
        }
      }
    };
    loadResults();
    const id = setInterval(loadResults, 3500);
    return () => { mounted = false; clearInterval(id); };
  }, [selectedId]);

  const onOpenCreate = () => { setEditInitial(null); setDrawerOpen(true); };
  const onOpenEdit = async (id) => {
    if (!id) return alert("Select election to edit");
    try {
      const r = await api.get(`/election/${id}`);
      setEditInitial(r.data);
      setDrawerOpen(true);
    } catch (err) {
      console.error("openEdit", err);
      alert("Could not load election for edit.");
    }
  };

  const onDelete = async (id) => {
    if (!id) return;
    if (!window.confirm("Delete election and ALL its data? This cannot be undone.")) return;
    setActionLoading(true);
    try {
      await api.delete(`/election/${id}`);
      alert("Deleted");
      await loadElections();
      setSelectedId(null);
    } catch (err) {
      console.error("delete", err);
      alert(err?.response?.data?.msg || "Delete failed");
    } finally { setActionLoading(false); }
  };

  const selected = list.find(l => l.id === selectedId) || null;

  return (
    <div className="admin-root container-compact">
      <div className="admin-header">
        <div>
          <h2 className="h2">Admin Dashboard</h2>
          <div className="small muted">Create and manage elections — edit schedule, candidates, and view results.</div>
        </div>

        <div className="admin-actions">
          <button className="btn" onClick={loadElections}>Refresh</button>
          <button className="btn primary" onClick={onOpenCreate}>Create Election</button>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}

      <div className="stats-row">
        <StatCard title="Total elections" value={list.length} hint="Items in DB" />
        <StatCard title="Ongoing" value={list.filter(l => l.status === "ongoing").length} hint="Currently running" />
        <StatCard title="Selected votes" value={totalVotes} hint={selected ? selected.title : "Select an election"} />
      </div>

      <div className="card layout-card">
        <div className="layout-left">
          <div className="form-row">
            <div style={{minWidth: 280, flex: 1}}>
              <label className="small">Select election</label>
              <select className="input" value={selectedId || ""} onChange={e => setSelectedId(Number(e.target.value) || null)}>
                <option value="">{list.length ? "Choose an election" : "No elections"}</option>
                {list.map(l => <option key={l.id} value={l.id}>{l.title} — {l.status}</option>)}
              </select>
            </div>

            <div style={{display: "flex", flexDirection: "column", gap: 6, marginLeft: 12}}>
              <div style={{fontWeight: 800}}>{selected ? selected.title : "—"}</div>
              <div className="small muted">{selected ? `${selected.status} • ${formatShort(selected.starts_at)} → ${formatShort(selected.ends_at)}` : ""}</div>
            </div>
          </div>

          <div className="controls-row">
            <Link to={selected ? `/results/${selected.id}` : "/results/1"} className="btn ghost">Open Results</Link>
            <button className="btn" onClick={loadElections}>Reload</button>
            <button className="btn" onClick={() => onOpenEdit(selected?.id)} disabled={!selected}>Edit</button>
            <button className="btn danger" onClick={() => onDelete(selected?.id)} disabled={!selected || actionLoading}>Delete</button>
          </div>

          <div className="card small">
            <div className="flex-space">
              <div style={{fontWeight:800}}>Votes by candidate</div>
              <div className="small muted">Auto refresh</div>
            </div>

            <div style={{marginTop:12}}>
              <BarChart data={candidatesRows.map(r => ({ name: r.name, votes: r.votes }))} />
            </div>
          </div>
        </div>

        <div className="layout-right">
          <div className="card small">
            <div className="flex-space">
              <div style={{fontWeight:800}}>Candidates</div>
              <div className="small muted">{candidatesRows.length} items</div>
            </div>

            <div style={{marginTop:12}}>
              {candidatesRows.length === 0 && <div className="small muted">No candidates or results unavailable (results show after election closed).</div>}
              {candidatesRows.map((c, i) => (
                <div key={c.candidate_id || c.id || i} className="candidate-row">
                  <div className="color-dot" style={{ background: ["#0ea57a", "#0b6b63", "#d4a017", "#ff8c42"][i % 4] }} />
                  <div style={{flex:1}}>
                    <div className="candidate-name">{c.name}</div>
                    <div className="small muted">{(c.votes || 0).toLocaleString()} votes</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pie-wrap">
              <MiniPie data={candidatesRows} size={120} />
            </div>
          </div>
        </div>
      </div>

      {drawerOpen && (
        <CreateElection
          initial={editInitial}
          onClose={() => { setDrawerOpen(false); setEditInitial(null); }}
          onCreated={() => { loadElections(); }}
          onUpdated={() => { loadElections(); }}
        />
      )}
    </div>
  );
}


