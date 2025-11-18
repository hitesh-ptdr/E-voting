import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function getUser(){
  try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
}

export default function Nav(){
  const nav = useNavigate();
  const user = getUser();
  const [openUser, setOpenUser] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    nav("/login");
  };

  const isAdmin = user && (user.is_admin === true || user.role === "admin" || user.roles?.includes?.("admin"));

  return (
    <header className="gov-header">
      <div className="row">
        <Link to="/" className="brand">
          <div className="logo" aria-hidden>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="#fff" strokeWidth="1.4" />
            </svg>
          </div>
          <div>
            <div className="title">Secure Voting Portal</div>
            <div className="sub">Government Verified • Digital Ballot</div>
          </div>
        </Link>

        <nav className="navlinks">
          <Link to="/elections" className="navlink">Elections</Link>
          <Link to="/results/1" className="navlink">Results</Link>
          <Link to="/voter-login" className="navlink">Voter Login</Link>
          {isAdmin && <Link to="/admin" className="navlink">Admin</Link>}
        </nav>

        <div className="actions">
          {!user ? (
            <>
              <Link to="/login" className="action-btn ghost" style={{textDecoration:'none',color:'#fff'}}>Login</Link>
              <Link to="/register" className="action-btn" style={{textDecoration:'none'}}>Register</Link>
            </>
          ) : (
            <div style={{position:'relative'}}>
              <div className="user-pill" onClick={()=>setOpenUser(v => !v)}>
                <div className="avatar">{user.username?.charAt(0)?.toUpperCase()}</div>
                <div style={{color:'#fff', fontWeight:700}}>{user.username}</div>
              </div>
              {openUser && (
                <div style={{position:'absolute', right:0, top:44, background:'#fff', color:'#052429', borderRadius:8, boxShadow:'0 12px 30px rgba(2,28,78,0.12)', overflow:'hidden', minWidth:180}}>
                  <div style={{padding:12, borderBottom:'1px solid #f2f6fb'}}><strong>{user.username}</strong><div className="small">Member</div></div>
                  <div style={{display:'flex',flexDirection:'column'}}>
                    <Link to="/profile" style={{padding:10, textDecoration:'none', color:'inherit'}}>Profile</Link>
                    <Link to="/elections" style={{padding:10, textDecoration:'none', color:'inherit'}}>My votes</Link>
                    <button onClick={logout} style={{padding:10, border:'none', background:'transparent', textAlign:'left', cursor:'pointer'}}>Logout</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
