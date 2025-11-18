// // // src/components/PrivateRoute.jsx
// // import React from "react";
// // import { Navigate, useLocation } from "react-router-dom";

// // export default function PrivateRoute({ children, adminOnly = false }) {
// //   const token = localStorage.getItem("token");
// //   const user = JSON.parse(localStorage.getItem("user") || "null");
// //   const loc = useLocation();

// //   // no token -> send to voter login for normal routes, or admin login for adminOnly
// //   if (!token) {
// //     const to = adminOnly ? "/login" : "/voter-login";
// //     // pass original location so login can redirect back
// //     return <Navigate to={to} state={{ from: loc }} replace />;
// //   }

// //   // token exists: if adminOnly required, ensure user.is_admin
// //   if (adminOnly && !(user && user.is_admin)) {
// //     // if token exists but not admin, send to login (or deny)
// //     return <Navigate to="/login" replace />;
// //   }

// //   // allowed
// //   return children;
// // }

// // src/components/PrivateRoute.jsx
// import React from "react";
// import { Navigate, useLocation } from "react-router-dom";

// export default function PrivateRoute({ children, adminOnly=false }) {
//   const token = localStorage.getItem("token");
//   const user = JSON.parse(localStorage.getItem("user") || "null");
//   const loc = useLocation();

//   if (!token) {
//     // if adminOnly route: send to admin login, else voter-login
//     const to = adminOnly ? "/login" : "/voter-login";
//     return <Navigate to={to} state={{ from: loc }} replace />;
//   }

//   if (adminOnly && !(user && user.is_admin)) {
//     // logged-in but not admin -> restrict
//     return <Navigate to="/login" replace />;
//   }

//   return children;
// }


// src/components/PrivateRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";

function getUser() {
  try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
}
function getToken(){ return localStorage.getItem("token"); }

export default function PrivateRoute({ children, adminOnly = false }) {
  const location = useLocation();
  const user = getUser();
  const token = getToken();

  if(!token) {
    // User not logged in: send voters to voter-login, admins to admin login (adminOnly only matters if route requested admin)
    if(adminOnly) {
      return <Navigate to="/login" replace />;
    } else {
      return <Navigate to="/voter-login" replace state={{ from: { pathname: location.pathname } }} />;
    }
  }

  // token exists: if adminOnly, ensure user has admin role
  if(adminOnly) {
    const isAdmin = user && (user.is_admin === true || user.role === "admin" || user.roles?.includes?.("admin"));
    if(!isAdmin) return <Navigate to="/login" replace />; // or show 403 page
  }

  // logged in (and authorized)
  return children;
}
