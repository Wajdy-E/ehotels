import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { RoleProvider } from './context/RoleContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Search from './pages/Search';
import Payment from './pages/Payment';
import CustomerDashboard from './components/CustomerDashboard';
import EmployeeHub from './pages/EmployeeHub';
import SqlViews from './pages/SqlViews';
import DataManagement from './pages/DataManagement';

function App() {
  return (
    <RoleProvider>
      <Router>
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-sand-50 via-white to-sand-100/80">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/payment" element={<Payment />} />
              <Route path="/customer-dashboard" element={<CustomerDashboard />} />
              <Route path="/employee-dashboard" element={<Navigate to="/employee-hub" replace />} />
              <Route path="/employee-hub" element={<EmployeeHub />} />
              <Route path="/sql-views" element={<SqlViews />} />
              <Route path="/manage-data" element={<DataManagement />} />
            </Routes>
          </main>
          <footer className="border-t border-stone-200/80 bg-white/60 backdrop-blur py-8 mt-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-stone-500">
              <span>© {new Date().getFullYear()} eHotels · Demo booking system</span>
              <span className="text-stone-400">Built for CSI2132</span>
            </div>
          </footer>
        </div>
      </Router>
    </RoleProvider>
  );
}

export default App;
