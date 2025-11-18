// src/pages/Auth/AdminLogin.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

export default function AdminLogin(){
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    if(!username.trim() || !password) { setErr("Username and password required"); return; }
    setLoading(true);
    try {
      // use admin_login endpoint which enforces is_admin
      const res = await api.post("/admin/login", { username: username.trim(), password });
      const token = res.data?.access_token;
      const user = res.data?.user;
      if(!token || !user) throw new Error("Invalid admin login");
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      nav("/admin");
    } catch (error) {
      setErr(error?.response?.data?.msg || error.message || "Login failed");
    } finally { setLoading(false); }
  };

  return (
    <div style={{maxWidth:560, margin:"28px auto"}}>
      <div className="card">
        <h2 className="h1">Admin Login</h2>
        <p className="small">Sign in as admin</p>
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

          <div style={{display:'flex', gap:8, marginTop:8}}>
            <button className="btn primary" type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in (admin)"}</button>
            <button type="button" className="btn" onClick={()=>nav("/admin-register")} style={{background:'#fff', color:'var(--primary)'}}>Register admin</button>
          </div>
        </form>
      </div>
    </div>
  );
}
