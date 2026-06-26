import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from '../pages/Home/Home';
import Login from '../pages/Login/Login';
import Signup from '../pages/Signup/Signup';
import Dashboard from '../pages/Dashboard/Dashboard';
import Chat from '../pages/Chat/Chat';
import Profile from '../pages/Profile/Profile';
import NotFound from '../pages/NotFound/NotFound';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';
import { DocumentProvider } from '../context/DocumentContext';

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DocumentProvider>
                <DashboardLayout>
                  <Dashboard />
                </DashboardLayout>
              </DocumentProvider>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/chat/:documentId"
          element={
            <ProtectedRoute>
              <DocumentProvider>
                <DashboardLayout>
                  <Chat />
                </DashboardLayout>
              </DocumentProvider>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <DocumentProvider>
                <DashboardLayout>
                  <Profile />
                </DashboardLayout>
              </DocumentProvider>
            </ProtectedRoute>
          }
        />

        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
