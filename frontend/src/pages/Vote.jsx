// src/pages/Vote.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

function getToken(){ return localStorage.getItem("token"); }

const DEMO_PARTIES = [
  { id: "p1", name: "Demo A", leader: "A. Sharma", symbol: "🌿" },
  { id: "p2", name: "Demo B", leader: "R. Khan", symbol: "⭐" },
];

export default function Vote(){
  const { id } = useParams();
  const nav = useNavigate();
  const [candidates, setCandidates] = useState(null); // null = loading
  const [loading, setLoading] = useState(true);
  const [lastError, setLastError] = useState(null);
  const [voting, setVoting] = useState(false);
  const token = getToken();

  useEffect(()=> {
    let mounted = true;
    if(!token){
      nav("/voter-login", { replace: true, state: { from: { pathname: `/vote/${id}` } } });
      return;
    }

    const fetchCandidates = async () => {
      setLoading(true); setLastError(null);
      try {
        // your admin uses GET /election/:id which returns candidates — use that first
        const res = await api.get(`/election/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        const payload = res.data || {};
        // prefer payload.candidates, fallback to payload.parties or top-level array
        const cand = Array.isArray(payload.candidates) ? payload.candidates
                    : Array.isArray(payload.parties) ? payload.parties
                    : Array.isArray(payload) ? payload
                    : (Array.isArray(payload.data) ? payload.data : []);
        if (mounted) setCandidates(cand);
      } catch (err) {
        console.warn("GET /election/:id failed", err?.response?.status, err?.response?.data || err.message);
        setLastError({ stage: "fetch", status: err?.response?.status, body: err?.response?.data || err?.message });
        // fallback attempts (optional)
        try {
          const r2 = await api.get(`/election/${id}/parties`, { headers: { Authorization: `Bearer ${token}` } });
          if (mounted) setCandidates(Array.isArray(r2.data) ? r2.data : (r2.data?.parties || []));
        } catch (e2) {
          console.warn("fallback GET endpoints failed", e2?.response?.status, e2?.response?.data || e2.message);
          if (mounted) setCandidates([]); // empty
          setLastError({ stage: "fetch-fallback", status: e2?.response?.status, body: e2?.response?.data || e2?.message });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchCandidates();
    return () => { mounted = false; };
  }, [id, token, nav]);

  const handleVote = async (candidateId) => {
    if(!window.confirm("Confirm your vote? This action cannot be undone.")) return;
    setVoting(true);
    setLastError(null);

    // Primary try: singular endpoint with candidate_id (what backend expects)
    try {
      const res = await api.post(`/election/${id}/vote`, { candidate_id: candidateId }, { headers: { Authorization: `Bearer ${token}` } });
      alert(res.data?.message || "Vote recorded. Thank you!");
      nav("/voter-dashboard");
      return;
    } catch (err) {
      console.warn("Primary vote POST failed", err?.response?.status, err?.response?.data || err?.message);
      // If 422, show backend message (e.g. missing/invalid field)
      if (err?.response?.status === 422) {
        setLastError({ endpoint: `/election/${id}/vote`, status: 422, body: err.response.data });
        setVoting(false);
        return;
      }
      // If primary fails with 404/other, try a couple fallbacks but with correct field name
    }

    const fallbacks = [
      `/elections/${id}/vote`,
      `/election/${id}/vote/`,
      `/elections/${id}/vote/`
    ];
    for (const ep of fallbacks) {
      try {
        const r = await api.post(ep, { candidate_id: candidateId }, { headers: { Authorization: `Bearer ${token}` } });
        alert(r.data?.message || "Vote recorded. Thank you!");
        nav("/voter-dashboard");
        return;
      } catch (e) {
        console.warn("Fallback vote POST failed", ep, e?.response?.status, e?.response?.data || e?.message);
        if (e?.response?.status === 422) {
          setLastError({ endpoint: ep, status: 422, body: e.response.data });
          setVoting(false);
          return;
        }
        setLastError({ endpoint: ep, status: e?.response?.status, body: e?.response?.data || e?.message });
      }
    }

    setVoting(false);
    alert("Vote failed. See error details below.");
  };

  const useDemo = () => setCandidates(DEMO_PARTIES);

  if (loading || candidates === null) return <div className="card small">Loading voting options…</div>;

  return (
    <>
      <div style={{marginBottom:12, display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <div>
          <h1 style={{margin:0}}>Cast your vote</h1>
          <div style={{color:'#6b7280'}}>Election ID: {id}</div>
        </div>
      </div>

      <div className="card" style={{padding:0}}>
        {candidates.length === 0 ? (
          <div style={{padding:18}}>
            <div style={{fontWeight:800, marginBottom:8}}>No candidates found for this election.</div>
            <div style={{color:'#475569', marginBottom:12}}>
              Admin must add candidates; backend should expose them via <code>GET /election/:id</code> (with <code>candidates</code> array) or <code>GET /election/:id/parties</code>.
            </div>
            <div style={{display:'flex', gap:8}}>
              <button className="btn ghost" onClick={()=>window.location.reload()}>Retry</button>
              <button className="btn primary" onClick={useDemo}>Use demo candidates (test)</button>
              <button className="btn ghost" onClick={()=>nav("/elections")}>Back</button>
            </div>

            {lastError && (
              <div style={{marginTop:12, background:'#fff7f6', padding:10, borderRadius:8}}>
                <div style={{fontWeight:700}}>Last error</div>
                <div>Endpoint: <code>{lastError.endpoint || lastError.tried || lastError.stage}</code></div>
                <div>Status: {String(lastError.status)}</div>
                <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(lastError.body, null, 2)}</pre>
              </div>
            )}
          </div>
        ) : (
          <div>
            {candidates.map((c, idx) => (
              <div key={c.id || idx} className="party-row" style={{padding:12, display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #eef6fb'}}>
                <div>
                  <div style={{fontWeight:800, fontSize:16}}>{c.name} {c.symbol ? <span style={{marginLeft:8}}>{c.symbol}</span> : null}</div>
                  {c.leader && <div className="small" style={{color:'#6b7280'}}>{c.leader}</div>}
                </div>

                <div style={{display:'flex', gap:8}}>
                  <button className="btn ghost small" disabled>{c.symbol || "—"}</button>
                  <button className="btn primary small" onClick={()=>handleVote(c.id)} disabled={voting}>{voting ? "Voting…" : "Vote"}</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
