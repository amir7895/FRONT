import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ReservationPage from './pages/ReservationPage';
import CartPage from './pages/CartPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import FeedbackPage from './pages/FeedbackPage';
import { migrateExistingPasswords } from './utils/migratePasswords';
import ReservationsKDS from './pages/ReservationsKDS';
import OrdersKDS from './pages/OrdersKDS';
import InventoryPage from './pages/InventoryPage';
import InventoryEditPage from './pages/InventoryEditPage';
import AnalyticsPage from './pages/AnalyticsPage';
import StaffManagementPage from './pages/StaffManagementPage';
import GlobalControlsPage from './pages/GlobalControlsPage';
import BranchManagementPage from './pages/BranchManagementPage';
import FeedbackKDS from './pages/FeedbackKDS';
// Multi-Branch Enhancement
import BranchSettingsPage from './pages/BranchSettingsPage';
// SAFE TEST ONLY / Multi-Branch Enhancement
import TestBranchInventoryPage from './pages/TestBranchInventoryPage';
import TestBranchStaffPage from './pages/TestBranchStaffPage';
import TestBranchPricesPage from './pages/TestBranchPricesPage';
import StaffEditPage from './pages/StaffEditPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  useEffect(() => {
    // Auto-migrate existing passwords on app load
    migrateExistingPasswords();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      <Navbar />
      <Routes>
        <Route path="/" element={<><HomePage /><Footer /></>} />
        <Route path="/menu" element={<><MenuPage /><Footer /></>} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/reservation" element={<><ReservationPage /><Footer /></>} />
        <Route path="/cart" element={<><CartPage /><Footer /></>} />
        <Route path="/orders" element={<><OrderHistoryPage /><Footer /></>} />
        <Route path="/feedback" element={<><FeedbackPage /><Footer /></>} />
        {/* Role-specific pages */}
        <Route
          path="/dashboard/reservations"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'STAFF']} requireBranchMatch>
              <><ReservationsKDS /><Footer /></>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/orders"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'CHEF', 'STAFF']} requireBranchMatch chefOrdersOnly>
              <><OrdersKDS /><Footer /></>
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} requireBranchMatch>
              <><InventoryPage /><Footer /></>
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory/edit"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} requireBranchMatch>
              <><InventoryEditPage /><Footer /></>
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} requireBranchMatch>
              <><AnalyticsPage /><Footer /></>
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} requireBranchMatch>
              <><StaffManagementPage /><Footer /></>
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/edit"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} requireBranchMatch>
              <><StaffEditPage /><Footer /></>
            </ProtectedRoute>
          }
        />
        <Route
          path="/feedback/moderate"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} requireBranchMatch>
              <><FeedbackKDS /><Footer /></>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/global"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <><GlobalControlsPage /><Footer /></>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/branches"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <><BranchManagementPage /><Footer /></>
            </ProtectedRoute>
          }
        />
        {/* Multi-Branch Enhancement: Branch settings page route (MANAGER/ADMIN will handle access within component) */}
        <Route
          path="/admin/branch-settings"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} requireBranchMatch>
              <><BranchSettingsPage /><Footer /></>
            </ProtectedRoute>
          }
        />
        {/* SAFE TEST ONLY / Multi-Branch Enhancement: Test routes (MANAGER/ADMIN only) */}
        <Route
          path="/test/inventory"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} requireBranchMatch>
              <><TestBranchInventoryPage /><Footer /></>
            </ProtectedRoute>
          }
        />
        <Route
          path="/test/staff"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} requireBranchMatch>
              <><TestBranchStaffPage /><Footer /></>
            </ProtectedRoute>
          }
        />
        <Route
          path="/test/prices"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} requireBranchMatch>
              <><TestBranchPricesPage /><Footer /></>
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
