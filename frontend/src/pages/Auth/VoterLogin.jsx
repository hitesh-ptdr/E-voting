// src/pages/Auth/VoterLogin.jsx
import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import api from "../../api/axios";

export default function VoterLogin(){
  const [voterId, setVoterId] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const nav = useNavigate();
  const loc = useLocation();
  // loc.state?.from expected to be { pathname: '/vote/:id' } when redirected there
  const intended = loc.state?.from || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    if(!voterId.trim() || !password) { setErr("Voter ID and password required"); return; }
    setLoading(true);
    try {
      const res = await api.post("/voter/login", { voter_id: voterId.trim(), password });
      const token = res.data?.access_token || res.data?.token;
      const user = res.data?.user;
      if(!token || !user) throw new Error("Invalid response from server");
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      // redirect only to intended if present, otherwise go to voter dashboard or /voter-login landing
      if(intended && intended.pathname) {
        nav(intended.pathname, { replace: true });
      } else {
        // If you want to send logged in voter to a dedicated page, change "/voter-dashboard" here.
        nav("/voter-dashboard" /* or "/elections" if you prefer landing */, { replace: true });
      }
    } catch (error) {
      setErr(error?.response?.data?.msg || error?.message || "Login failed");
    } finally { setLoading(false); }
  };

  return (
    <div style={{display:'flex',justifyContent:'center',paddingTop:28}}>
      <div className="card" style={{width:520,padding:22}}>
        <h2 style={{margin:0}}>Voter Sign in</h2>
        <div style={{color:'#6b7280',marginBottom:12}}>Sign in to cast your vote</div>
        {err && <div style={{color:'#b91c1c',marginBottom:8}}>{err}</div>}

        <form onSubmit={handleSubmit}>
          <label style={{display:'block',color:'#6b7280'}}>Voter ID</label>
          <input className="input" value={voterId} onChange={e=>setVoterId(e.target.value)} placeholder="VID-xxxxxxxx" />

          <label style={{display:'block',color:'#6b7280',marginTop:10}}>Password</label>
          <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} />

          <div style={{display:'flex',gap:8,marginTop:14}}>
            <button className="btn primary" type="submit" disabled={loading}>{loading ? "Signing..." : "Sign in"}</button>
            <Link to="/elections" className="btn ghost">Back</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
