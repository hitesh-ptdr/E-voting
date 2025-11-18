// src/pages/Admin/CreateElection.jsx
import React, { useState, useEffect } from "react";
import api from "../../api/axios";
import "../../styles/admin.css";

export default function CreateElection({ onClose, onCreated, initial, onUpdated }) {
  const isEdit = !!initial;
  const [title, setTitle] = useState(initial?.title || "");
  const [desc, setDesc] = useState(initial?.description || "");
  const [starts, setStarts] = useState(initial?.starts_at ? initial.starts_at.substring(0, 16) : "");
  const [ends, setEnds] = useState(initial?.ends_at ? initial.ends_at.substring(0, 16) : "");
  const [candidates, setCandidates] = useState(initial?.candidates?.map(c => ({ id: c.id || Date.now(), name: c.name || "", description: c.description || "" })) || [{ id: Date.now(), name: "", description: "" }]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (initial) {
      setTitle(initial.title || "");
      setDesc(initial.description || "");
      setStarts(initial.starts_at ? initial.starts_at.substring(0, 16) : "");
      setEnds(initial.ends_at ? initial.ends_at.substring(0, 16) : "");
      setCandidates(initial.candidates?.map(c => ({ id: c.id || Date.now(), name: c.name || "", description: c.description || "" })) || [{ id: Date.now(), name: "", description: "" }]);
    }
  }, [initial]);

  const addCandidate = () => setCandidates(p => [...p, { id: Date.now() + Math.random(), name: "", description: "" }]);
  const changeCandidate = (i, field, v) => setCandidates(p => p.map((c, idx) => idx === i ? { ...c, [field]: v } : c));
  const removeCandidate = (i) => setCandidates(p => p.filter((_, idx) => idx !== i));

  const gatherPayload = () => ({
    title: title.trim(),
    description: desc.trim() || undefined,
    starts_at: starts || undefined,
    ends_at: ends || undefined,
    candidates: candidates.map(c => ({ name: c.name, description: c.description }))
  });

  const submit = async (ev) => {
    ev.preventDefault();
    setErr("");
    if (!title.trim()) { setErr("Title is required"); return; }
    if (!starts || !ends) { setErr("Start and end date/time are required"); return; }
    if (new Date(starts) >= new Date(ends)) { setErr("Start must be before End"); return; }
    if (!candidates.some(c => c.name && c.name.trim())) { setErr("At least one candidate name required"); return; }

    const payload = gatherPayload();
    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/election/${initial.id}`, payload);
        onUpdated && onUpdated();
      } else {
        await api.post("/election", payload);
        onCreated && onCreated();
      }
      onClose && onClose();
    } catch (error) {
      console.error("create/edit", error);
      setErr(error?.response?.data?.msg || error?.message || "Failed to save election");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h3>{isEdit ? "Edit Election" : "Create Election"}</h3>
          <button className="close-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form className="drawer-form" onSubmit={submit}>
          {err && <div className="alert error">{err}</div>}

          <div className="form-field">
            <label className="small">Title</label>
            <input className="input" value={title} onChange={e => setTitle(e.target.value)} autoFocus />
          </div>

          <div className="form-field">
            <label className="small">Description</label>
            <textarea className="input" rows={3} value={desc} onChange={e => setDesc(e.target.value)} />
          </div>

          <div className="row" style={{ gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label className="small">Starts (local)</label>
              <input className="input" type="datetime-local" value={starts} onChange={e => setStarts(e.target.value)} />
            </div>
            <div style={{ flex: 1 }}>
              <label className="small">Ends (local)</label>
              <input className="input" type="datetime-local" value={ends} onChange={e => setEnds(e.target.value)} />
            </div>
          </div>

          <h4 style={{ marginTop: 12 }}>Candidates</h4>
          {candidates.map((c, i) => (
            <div key={c.id} className="candidate-input-row">
              <input className="input candidate-name-input" placeholder={`Candidate ${i + 1} name`} value={c.name} onChange={e => changeCandidate(i, "name", e.target.value)} />
              <input className="input candidate-desc-input" placeholder="Short description (optional)" value={c.description} onChange={e => changeCandidate(i, "description", e.target.value)} />
              {candidates.length > 1 && <button type="button" className="btn small" onClick={() => removeCandidate(i)}>Remove</button>}
            </div>
          ))}

          <div className="drawer-actions">
            <button type="button" className="btn ghost" onClick={addCandidate}>+ Add candidate</button>
            <div style={{ marginLeft: "auto" }}>
              <button type="submit" className="btn primary" disabled={loading}>
                {loading ? (isEdit ? "Updating..." : "Creating...") : (isEdit ? "Update election" : "Create election")}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
