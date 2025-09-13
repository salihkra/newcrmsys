import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/Header'
import Navbar from './components/Navbar'
import Fleet from './components/Fleet'
import Dashboard from './components/Dashboard'
import Locations from './components/Locations'
import Customers from './components/Customers'
import Bookings from './components/Bookings'
import Reports from './components/Reports'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/fleet" element={<Fleet />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/invoices" element={<Dashboard title="Invoices" />} />
            <Route path="/locations" element={<Locations />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
