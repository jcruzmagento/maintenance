import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/ui/Toast';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import Maintenance from './pages/Maintenance';
import Users from './pages/Users';
import Profile from './pages/Profile';
import { ShieldOff } from 'lucide-react';

function ProtectedRoute({ children, adminOnly = false }) {
    const { token, user } = useAuth();
    if (!token) return <Navigate to="/login" replace />;
    if (adminOnly && user?.role !== 'admin') return <NotAuthorized />;
    return children;
}

function NotFound() {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)', flexDirection: 'column', gap: 'var(--space-4)', textAlign: 'center', padding: 'var(--space-6)' }}>
            <div style={{ fontSize: '4rem', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-border)' }}>404</div>
            <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 'var(--font-weight-bold)' }}>Página no encontrada</h1>
            <p style={{ color: 'var(--color-text-secondary)' }}>La página que buscas no existe o ha sido movida.</p>
            <Link to="/dashboard" className="btn btn-action">Ir al inicio</Link>
        </div>
    );
}

function NotAuthorized() {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)', flexDirection: 'column', gap: 'var(--space-4)', textAlign: 'center', padding: 'var(--space-6)' }}>
            <ShieldOff size={48} style={{ color: 'var(--color-error)' }} aria-hidden="true" />
            <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 'var(--font-weight-bold)' }}>Acceso denegado</h1>
            <p style={{ color: 'var(--color-text-secondary)' }}>No tienes permisos para ver esta página.</p>
            <Link to="/dashboard" className="btn btn-action">Volver al inicio</Link>
        </div>
    );
}

function App() {
    return (
        <AuthProvider>
            <ToastProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                        <Route path="/vehicles" element={<ProtectedRoute><Vehicles /></ProtectedRoute>} />
                        <Route path="/maintenance" element={<ProtectedRoute><Maintenance /></ProtectedRoute>} />
                        <Route path="/users" element={<ProtectedRoute adminOnly={true}><Users /></ProtectedRoute>} />
                        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </BrowserRouter>
            </ToastProvider>
        </AuthProvider>
    );
}

export default App;
