// src/pages/Auth/AdminRegister.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
export default function AdminRegister(){
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [adminKey, setAdminKey] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    if(!username.trim() || !password || !adminKey) { setErr("All fields required"); return; }
    setLoading(true);
    try {
      await api.post("/admin/register", { username: username.trim(), password, admin_key: adminKey });
      // success -> redirect to admin login
      nav("/admin-login");
    } catch (error) {
      setErr(error?.response?.data?.msg || error.message || "Register failed");
    } finally { setLoading(false); }
  };

  return (
    <div style={{maxWidth:560, margin:"28px auto"}}>
      <div className="card">
        <h2 className="h1">Admin Register</h2>
        <p className="small">Create admin account (requires admin key)</p>
        {err && <div style={{color:'#b91c1c'}}>{err}</div>}
        <form onSubmit={submit} style={{marginTop:12}}>
          <div className="form-field">
            <label className="small">Username</label>
            <input className="input" value={username} onChange={e=>setUsername(e.target.value)} />
          </div>
          <div className="form-field">
            <label className="small">Password</label>
            <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          </div>
          <div className="form-field">
            <label className="small">Admin Key</label>
            <input className="input" value={adminKey} onChange={e=>setAdminKey(e.target.value)} />
          </div>

          <div style={{display:'flex', gap:8, marginTop:8}}>
            <button className="btn primary" type="submit" disabled={loading}>{loading ? "Registering..." : "Register as Admin"}</button>
            <button type="button" className="btn" onClick={()=>nav("/admin-login")} style={{background:'#fff', color:'var(--primary)'}}>Go to admin login</button>
          </div>
        </form>
      </div>
    </div>
  );
}
