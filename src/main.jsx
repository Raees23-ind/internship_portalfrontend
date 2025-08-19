// frontend/src/main.jsx
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./Layout";
import App from "./App";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import DashboardStudent from "./pages/DashboardStudent";
import DashboardRecruiter from "./pages/DashboardRecruiter";
import CreateJob from "./pages/CreateJob";
import JobDetail from "./pages/JobDetail";
import Profile from "./pages/Profile";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Internships from "./pages/Internships"
import './styles/styles.css';
;

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<App />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="dashboard-student" element={<DashboardStudent />} />
          <Route path="dashboard-recruiter" element={<DashboardRecruiter />} />
          <Route path="create-job" element={<CreateJob />} />
          <Route path="job/:id" element={<JobDetail />} />
          <Route path="profile" element={<Profile />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
