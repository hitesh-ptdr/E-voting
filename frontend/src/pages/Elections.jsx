import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function Elections(){
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=> {
    let mounted = true;
    api.get("/elections")
      .then(r => { if(mounted) setList(r.data || []); })
      .catch(()=>{})
      .finally(()=> mounted && setLoading(false));
    return () => mounted = false;
  },[]);

  return (
    <>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
        <div>
          <h1 style={{margin:0}}>Elections</h1>
          <div style={{color:'#6b7280'}}>Public information only — no voting here</div>
        </div>
      </div>

      <div style={{display:'grid',gap:12}}>
        {loading && <div className="card small">Loading…</div>}
        {!loading && list.length === 0 && <div className="card small">No elections found.</div>}

        {list.map(e => (
          <div key={e.id} className="card" style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:16}}>
            <div>
              <h3 style={{margin:0}}>{e.title}</h3>
              <p style={{margin:'6px 0',color:'#475569'}}>{e.description}</p>
              <div style={{color:'#6b7280',fontSize:13}}>
                <div><strong>Starts:</strong> {e.starts_at ? new Date(e.starts_at).toLocaleString() : "—"}</div>
                <div><strong>Ends:</strong> {e.ends_at ? new Date(e.ends_at).toLocaleString() : "—"}</div>
              </div>
            </div>

            <div style={{display:'flex',flexDirection:'column',gap:8,alignItems:'flex-end'}}>
              <Link to={`/elections/${e.id}`} className="btn ghost small">View details</Link>
              {/* NO Vote button here by design */}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
