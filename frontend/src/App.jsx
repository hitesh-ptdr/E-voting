// // src/App.jsx
// import React from "react";
// import { Routes, Route } from "react-router-dom";
// import "./styles/govt.css";
// import Nav from "./components/Nav";
// import Home from "./pages/Home";
// import Elections from "./pages/Elections";
// import Vote from "./pages/Vote";
// import Results from "./pages/Results";
// import Login from "./pages/Auth/Login";
// import Register from "./pages/Auth/Register";
// import VoterLogin from "./pages/Auth/VoterLogin";
// import AdminDashboard from "./pages/Admin/AdminDashboard";
// import PrivateRoute from "./components/PrivateRoute";

// export default function App(){
//   return (
//     <>
//       <Nav />
//       <div className="container" style={{paddingTop:20}}>
//         <Routes>
//           <Route path="/" element={<Home />} />
//           <Route path="/elections" element={<Elections />} />
//           <Route path="/vote/:id" element={<PrivateRoute><Vote /></PrivateRoute>} />
//           <Route path="/results/:id" element={<Results />} />
//           <Route path="/login" element={<Login />} />
//           <Route path="/voter-login" element={<VoterLogin />} />
//           <Route path="/register" element={<Register />} />
//           <Route path="/admin" element={<PrivateRoute adminOnly={true}><AdminDashboard /></PrivateRoute>} />
//         </Routes>
//       </div>
//     </>
//   );
// }

// src/App.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import "./styles/govt.css";
import Nav from "./components/Nav";
import Home from "./pages/Home";
import Elections from "./pages/Elections";
import Vote from "./pages/Vote";
import Results from "./pages/Results";
import Login from "./pages/Auth/Login"; // admin login
import VoterLogin from "./pages/Auth/VoterLogin";
import Register from "./pages/Auth/Register";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import PrivateRoute from "./components/PrivateRoute";
import ElectionDetail from "./pages/ElectionDetail";
import VoterDashboard from "./pages/VoterDashboard";


export default function App(){
  return (
    <>
      <Nav />
      <main className="app-container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/elections" element={<Elections />} />
        <Route path="/elections/:id" element={<ElectionDetail />} />
        <Route path="/voter-dashboard" element={<PrivateRoute><VoterDashboard /></PrivateRoute>} />


          {/* Voter flow */}
          <Route path="/voter-login" element={<VoterLogin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/vote/:id" element={<PrivateRoute><Vote /></PrivateRoute>} />
          <Route path="/results/:id" element={<Results />} />

          {/* Admin */}
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<PrivateRoute adminOnly={true}><AdminDashboard /></PrivateRoute>} />
        </Routes>
      </main>
    </>
  );
}
