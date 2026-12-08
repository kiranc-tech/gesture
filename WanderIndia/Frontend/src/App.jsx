import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import IndiaHome from './pages/IndiaHome.jsx';
import PackageDetails from './pages/PackageDetails.jsx';
import TripMemories from './pages/TripMemories.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import CustomerLogin from './pages/CustomerLogin.jsx';
import CustomerRegister from './pages/CustomerRegister.jsx';
import PaymentReturn from './pages/PaymentReturn.jsx';
import CustomerDashboard from './pages/CustomerDashboard.jsx';
import ComparePackages from './pages/ComparePackages.jsx';
import IndiaInfoPage from './pages/IndiaInfoPage.jsx';
import './india.css';
import './brand-polish.css';

function NotFound(){ React.useEffect(()=>{document.title='Page not found | WanderIndia';},[]); return <main className="wi-not-found"><a href="/" className="wi-brand"><span className="wi-brand-mark">✦</span><span>Wander<span className="wi-brand-accent">India</span></span></a><div className="wi-not-found-code">404</div><h1>This path took a detour.</h1><p>We can’t find the page you’re looking for. Let’s get you back to discovering India.</p><a className="wi-nav-cta" href="/">Back to homepage ↗</a></main> }

export default function App() {
  return <BrowserRouter><Routes><Route path="/" element={<IndiaHome />} /><Route path="/info/:section" element={<IndiaInfoPage />} /><Route path="/packages/:packageId" element={<PackageDetails />} /><Route path="/payment/return" element={<PaymentReturn />} /><Route path="/compare" element={<ComparePackages />} /><Route path="/memories" element={<TripMemories />} /><Route path="/login" element={<CustomerLogin />} /><Route path="/register" element={<CustomerRegister />} /><Route path="/dashboard" element={<CustomerDashboard />} /><Route path="/admin" element={<AdminDashboard />} /><Route path="*" element={<NotFound />} /></Routes></BrowserRouter>;
}
