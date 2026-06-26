import React from 'react'
import Navbar from './components/Navbar/Navbar'
import Sidebar from './components/Sidebar/Sidebar'
import { Routes, Route, Navigate } from 'react-router-dom'
import Add from './pages/Add/Add'
import List from './pages/List/List'
import Orders from './pages/Orders/Orders'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

const App = () => {
  const url = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

  return (
    <div>
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
      <Navbar />
      <hr />

      <div className="app-content" style={{ display: "flex" }}>
        <Sidebar />

        <div style={{ flex: 1, padding: "20px" }}>
          <Routes>

            {/* Default Route */}
            <Route path="/" element={<Navigate to="/add" />} />

            <Route path="/add" element={<Add url={url} />} />
            <Route path="/list" element={<List url={url} />} />
            <Route path="/orders" element={<Orders url={url} />} />

          </Routes>
        </div>
      </div>
    </div>
  )
}

export default App
