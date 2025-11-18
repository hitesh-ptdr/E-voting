// src/pages/Results.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";

export default function Results(){
  const { id } = useParams();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(()=> {
    let mounted = true;
    api.get(`/election/${id}/results`).then(r=>{
      if(!mounted) return;
      setRows(r.data || []);
    }).catch(e=>{
      setErr(e?.response?.data?.msg || "Results not available");
    }).finally(()=> mounted && setLoading(false));
    return ()=> mounted=false;
  }, [id]);

  if(loading) return <div className="center-page"><div className="card small">Loading…</div></div>;
  if(err) return <div className="center-page"><div className="alert">{err}</div></div>;

  const total = rows.reduce((s,r)=> s + (r.votes||0), 0) || 1;

  return (
    <div className="container">
      <div className="card">
        <h2>Results</h2>
        <div className="small">Total votes: {rows.reduce((s,r)=> s + (r.votes||0), 0)}</div>

        <div style={{marginTop:12}}>
          {rows.map((r,i)=>(
            <div key={r.candidate_id} className="result-row">
              <div style={{flex:1}}>
                <div style={{fontWeight:800}}>{r.name}</div>
                <div className="small">{Math.round(((r.votes||0)/total)*100)}% • {r.votes} votes</div>
              </div>
              <div style={{width:160, marginLeft:12}}>
                <div className="bar" style={{width:`${(r.votes||0)/total*100}%`}}/>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
