// src/pages/VoterDashboard.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

function getUser(){
  try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
}

export default function VoterDashboard(){
  const user = getUser();
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    api.get("/elections")
      .then(r => setElections(r.data || []))
      .finally(()=> setLoading(false));
  },[]);

  return (
    <div style={{maxWidth:900, margin:"20px auto"}}>
      <div className="card" style={{padding:20}}>
        <h2 style={{margin:0}}>Welcome, {user?.username}</h2>
        <p style={{color:"#6b7280", marginTop:4}}>
          You can vote in ongoing elections.
        </p>
      </div>

      <h3 style={{marginTop:20, marginBottom:12}}>Available Elections</h3>

      {loading && <div className="card small">Loading…</div>}
      {!loading && elections.length === 0 && <div className="card small">No elections found.</div>}

      <div style={{display:"grid", gap:12}}>
        {elections
          .filter(e => (e.status || "").toLowerCase() === "ongoing")
          .map(e => (
            <div key={e.id} className="card" style={{padding:16}}>
              <h3 style={{margin:0}}>{e.title}</h3>
              <p style={{color:"#475569"}}>{e.description}</p>
              <Link
                to={`/vote/${e.id}`}
                className="btn primary"
                style={{marginTop:10, display:"inline-block"}}
              >
                Vote Now
              </Link>
            </div>
        ))}
      </div>
    </div>
  );
}
