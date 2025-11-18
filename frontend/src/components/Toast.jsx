// FILE: src/components/Toast.jsx
import React, { useEffect } from "react";

export function showToast(msg, timeout=3000){
  const ev = new CustomEvent("app:toast", { detail: { msg, timeout }});
  window.dispatchEvent(ev);
}

export default function ToastMount(){
  const [toasts, setToasts] = React.useState([]);
  useEffect(()=>{
    const h = (e) => {
      const id = Date.now() + Math.random();
      setToasts(t => [...t, { id, msg: e.detail.msg }]);
      setTimeout(()=> setToasts(t => t.filter(x => x.id !== id)), e.detail.timeout || 3000);
    };
    window.addEventListener("app:toast", h);
    return () => window.removeEventListener("app:toast", h);
  },[]);
  return (
    <div className="toast-wrap">
      {toasts.map(t => <div key={t.id} className="toast">{t.msg}</div>)}
    </div>
  );
}
