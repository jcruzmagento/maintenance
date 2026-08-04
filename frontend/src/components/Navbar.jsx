import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Truck, LayoutDashboard, Car, Wrench, Users, User, LogOut, Menu, X, ChevronRight } from 'lucide-react';

const navItems = [
    { to: '/dashboard', label: 'Inicio', Icon: LayoutDashboard },
    { to: '/vehicles', label: 'Vehículos', Icon: Car },
    { to: '/maintenance', label: 'Mantenimientos', Icon: Wrench },
];

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const menuRef = useRef(null);
    const triggerRef = useRef(null);

    const handleLogout = () => {
        setMobileOpen(false);
        logout();
        navigate('/login');
    };

    // Cerrar menú al navegar
    useEffect(() => { setMobileOpen(false); }, [location.pathname]);

    // Cerrar con Escape
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape' && mobileOpen) setMobileOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [mobileOpen]);

    // Bloquear scroll del body cuando el menú esté abierto
    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [mobileOpen]);

    const rolLabel = user?.role === 'admin' ? 'Administrador' : 'Usuario';

    return (
        <>
            <nav className="navbar" role="navigation" aria-label="Navegación principal">
                <div className="navbar-inner">
                    {/* Brand */}
                    <Link to="/dashboard" className="navbar-brand" aria-label="Gestión de Flotilla - Inicio">
                        <div className="navbar-brand-icon" aria-hidden="true">
                            <Truck size={20} />
                        </div>
                        <span className="navbar-brand-name">Gestión de Flotilla</span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="navbar-nav" role="menubar">
                        {navItems.map(({ to, label, Icon }) => (
                            <Link
                                key={to}
                                to={to}
                                className={`nav-link${location.pathname === to ? ' active' : ''}`}
                                aria-current={location.pathname === to ? 'page' : undefined}
                            >
                                <Icon size={16} aria-hidden="true" />
                                {label}
                            </Link>
                        ))}
                        {user?.role === 'admin' && (
                            <Link
                                to="/users"
                                className={`nav-link${location.pathname === '/users' ? ' active' : ''}`}
                                aria-current={location.pathname === '/users' ? 'page' : undefined}
                            >
                                <Users size={16} aria-hidden="true" />
                                Usuarios
                            </Link>
                        )}
                    </div>

                    {/* Desktop User */}
                    <div className="navbar-user">
                        <div className="navbar-user-info" aria-label={`Usuario: ${user?.name}, Rol: ${rolLabel}`}>
                            <span className="navbar-user-name">{user?.name}</span>
                            <span className="navbar-user-role">{rolLabel}</span>
                        </div>
                        <Link to="/profile" className="navbar-btn" aria-label="Mi perfil">
                            <User size={16} aria-hidden="true" />
                            <span>Mi perfil</span>
                        </Link>
                        <button onClick={handleLogout} className="navbar-btn" aria-label="Cerrar sesión">
                            <LogOut size={16} aria-hidden="true" />
                            <span>Salir</span>
                        </button>
                    </div>

                    {/* Hamburger */}
                    <button
                        ref={triggerRef}
                        className="hamburger-btn"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Abrir menú de navegación"
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-menu"
                    >
                        <Menu size={24} />
                    </button>
                </div>
            </nav>

            {/* Mobile Menu */}
            <div
                id="mobile-menu"
                className={`mobile-menu-overlay${mobileOpen ? ' open' : ''}`}
                role="dialog"
                aria-modal="true"
                aria-label="Menú de navegación"
                onClick={() => setMobileOpen(false)}
            >
                <div
                    ref={menuRef}
                    className="mobile-menu-panel"
                    onClick={e => e.stopPropagation()}
                >
                    {/* Header del panel */}
                    <div className="mobile-menu-header">
                        <div className="navbar-brand" style={{ color: 'white' }}>
                            <div className="navbar-brand-icon" aria-hidden="true"><Truck size={20} /></div>
                            <span className="navbar-brand-name">Gestión de Flotilla</span>
                        </div>
                        <button
                            className="mobile-menu-close"
                            onClick={() => setMobileOpen(false)}
                            aria-label="Cerrar menú"
                        >
                            <X size={22} />
                        </button>
                    </div>

                    {/* Info usuario */}
                    <div className="mobile-menu-user">
                        <div className="mobile-menu-user-name">{user?.name}</div>
                        <div className="mobile-menu-user-role">{rolLabel}</div>
                    </div>

                    {/* Nav links */}
                    <nav className="mobile-menu-nav">
                        {navItems.map(({ to, label, Icon }) => (
                            <Link
                                key={to}
                                to={to}
                                className={`mobile-nav-link${location.pathname === to ? ' active' : ''}`}
                                aria-current={location.pathname === to ? 'page' : undefined}
                            >
                                <Icon size={20} aria-hidden="true" />
                                {label}
                                <ChevronRight size={16} style={{ marginLeft: 'auto', opacity: 0.5 }} aria-hidden="true" />
                            </Link>
                        ))}
                        {user?.role === 'admin' && (
                            <Link
                                to="/users"
                                className={`mobile-nav-link${location.pathname === '/users' ? ' active' : ''}`}
                            >
                                <Users size={20} aria-hidden="true" />
                                Usuarios
                                <ChevronRight size={16} style={{ marginLeft: 'auto', opacity: 0.5 }} aria-hidden="true" />
                            </Link>
                        )}
                        <Link
                            to="/profile"
                            className={`mobile-nav-link${location.pathname === '/profile' ? ' active' : ''}`}
                        >
                            <User size={20} aria-hidden="true" />
                            Mi perfil
                            <ChevronRight size={16} style={{ marginLeft: 'auto', opacity: 0.5 }} aria-hidden="true" />
                        </Link>
                    </nav>

                    {/* Footer: Cerrar sesión */}
                    <div className="mobile-menu-footer">
                        <button className="mobile-logout-btn" onClick={handleLogout}>
                            <LogOut size={20} aria-hidden="true" />
                            Cerrar sesión
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Navbar;
