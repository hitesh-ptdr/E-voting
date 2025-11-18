import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
  
export default function ElectionDetail(){
  const { id } = useParams();
  const [election, setElection] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=> {
    let mounted = true;
    api.get(`/election/${id}`)
      .then(r => { if(mounted) setElection(r.data); })
      .catch(()=>{})
      .finally(()=> mounted && setLoading(false));
    return () => mounted = false;
  },[id]);

  if(loading) return <div className="card small">Loading…</div>;
  if(!election) return <div className="card small">Election not found.</div>;

  return (
    <>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
        <div>
          <h1 style={{margin:0}}>{election.title}</h1>
          <div style={{color:'#6b7280'}}>Read-only public details</div>
        </div>
        <div style={{textAlign:'right',color:'#6b7280'}}>
          <div>Created: {election.created_at ? new Date(election.created_at).toLocaleString() : "—"}</div>
          <div style={{marginTop:8,fontWeight:800}}>{(election.status||'UNKNOWN').toUpperCase()}</div>
        </div>
      </div>

      <div className="card">
        <h3>About</h3>
        <p style={{color:'#475569'}}>{election.description || "No description."}</p>

        <div style={{display:'flex',gap:12,marginTop:12}}>
          <div style={{flex:1,background:'#fbfdff',padding:12,borderRadius:8}}>
            <div style={{color:'#6b7280'}}>Starts</div>
            <div style={{fontWeight:700}}>{election.starts_at ? new Date(election.starts_at).toLocaleString() : "—"}</div>
          </div>
          <div style={{flex:1,background:'#fbfdff',padding:12,borderRadius:8}}>
            <div style={{color:'#6b7280'}}>Ends</div>
            <div style={{fontWeight:700}}>{election.ends_at ? new Date(election.ends_at).toLocaleString() : "—"}</div>
          </div>
          <div style={{flex:1,background:'#fbfdff',padding:12,borderRadius:8}}>
            <div style={{color:'#6b7280'}}>Status</div>
            <div style={{fontWeight:700}}>{election.status || "—"}</div>
          </div>
        </div>

        <div style={{marginTop:14}}>
          <Link to="/election" className="btn ghost">Back to elections</Link>
        </div>
      </div>
    </>
  );
}
