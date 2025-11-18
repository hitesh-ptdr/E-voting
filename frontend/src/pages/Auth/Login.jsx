import React, { useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";

export default function Login(){
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await api.post("/login", { username, password });
      const token = res.data?.access_token;
      const user = res.data?.user;
      if (!token || !user) throw new Error("Invalid login");
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      nav("/elections");
    } catch (err) {
      setError(err?.response?.data?.msg || err.message || "Login failed");
    } finally { setLoading(false); }
  };

  return (
    <div style={{maxWidth:560, margin:"28px auto"}}>
      <div className="card">
        <h2 className="h1">Sign in</h2>
        <p className="small">Login with your portal credentials</p>

        {error && <div style={{color:'#b91c1c', marginTop:12}}>{error}</div>}

        <form onSubmit={submit} style={{marginTop:16}}>
          <div className="form-field">
            <label className="small">Username</label>
            <input className="input" value={username} onChange={e=>setUsername(e.target.value)} />
          </div>

          <div className="form-field">
            <label className="small">Password</label>
            <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          </div>

          <div style={{display:'flex', gap:8, marginTop:8}}>
            <button className="btn primary" type="submit" disabled={loading}>{loading ? "Signing..." : "Sign in"}</button>
            <button type="button" className="btn" onClick={()=>nav("/register")} style={{background:'#fff', color:'var(--primary)'}}>Create account</button>
          </div>
        </form>
      </div>
    </div>
  );
}
