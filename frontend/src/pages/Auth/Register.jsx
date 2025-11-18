// src/pages/Auth/Register.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

export default function Register(){
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [voterId, setVoterId] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setMsg(""); setVoterId("");
    if(!username.trim() || !password) { setErr("Username and password required"); return; }
    setLoading(true);
    try {
      const res = await api.post("/register", { username: username.trim(), password });
      const vid = res.data?.voter_id;
      setVoterId(vid);
      setMsg("Registered successfully. Save your Voter ID — you'll need it to login.");
      // optionally redirect to login (but keep voter id visible)
      // setTimeout(()=>nav("/voter-login"), 1400);
    } catch (error) {
      setErr(error?.response?.data?.msg || error?.message || "Register failed");
    } finally { setLoading(false); }
  };

  const copy = () => {
    if(!voterId) return;
    navigator.clipboard.writeText(voterId).then(()=> alert("Copied voter id to clipboard"));
  };

  return (
    <div style={{maxWidth:560, margin:"28px auto"}}>
      <div className="card">
        <h2 className="h1">Create an account</h2>
        <p className="small">Register to vote. After registration you'll get a unique Voter ID.</p>

        {msg && <div style={{color:'green', marginTop:10}}>{msg}</div>}
        {err && <div style={{color:'#b91c1c', marginTop:10}}>{err}</div>}

        <form onSubmit={submit} style={{marginTop:12}}>
          <div className="form-field">
            <label className="small">Username</label>
            <input className="input" value={username} onChange={e=>setUsername(e.target.value)} />
          </div>
          <div className="form-field">
            <label className="small">Password</label>
            <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          </div>

          <div style={{display:'flex', gap:8}}>
            <button className="btn primary" type="submit" disabled={loading}>{loading ? "Registering..." : "Register"}</button>
            <button type="button" className="btn" onClick={()=>nav("/login")} style={{background:'#fff', color:'var(--primary)'}}>Back to login</button>
          </div>
        </form>

        {voterId && (
          <div style={{marginTop:14, padding:12, background:'#f7fff9', borderRadius:8}}>
            <div style={{fontWeight:800}}>Your Voter ID</div>
            <div style={{display:'flex', alignItems:'center', gap:8, marginTop:8}}>
              <div style={{padding:'8px 12px', background:'#fff', borderRadius:8, border:'1px solid #e6eef0'}}>{voterId}</div>
              <button className="btn" onClick={copy}>Copy</button>
            </div>
            <div className="small muted" style={{marginTop:8}}>Save this ID — you will use it to login as a voter.</div>
          </div>
        )}
      </div>
    </div>
  );
}
