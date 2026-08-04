import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Truck, Eye, EyeOff, AlertCircle } from 'lucide-react';

function Login() {
    const [isRegister, setIsRegister] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [showPwd, setShowPwd] = useState(false);
    const [error, setError] = useState('');
    const { login, register, loading } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const result = isRegister
            ? await register(formData.name, formData.email, formData.password)
            : await login(formData.email, formData.password);
        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.error);
        }
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const switchMode = () => { setIsRegister(!isRegister); setError(''); setFormData({ name: '', email: '', password: '' }); };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-logo">
                    <div className="login-logo-icon" aria-hidden="true">
                        <Truck size={28} />
                    </div>
                    <div>
                        <div className="login-app-name">Gestión de Flotilla</div>
                        <div className="login-subtitle">Mantenimiento Vehicular</div>
                    </div>
                </div>

                <h1 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'var(--font-weight-semibold)', marginBottom: 'var(--space-6)', color: 'var(--color-text-primary)' }}>
                    {isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
                </h1>

                {error && (
                    <div className="alert alert-error mb-4" role="alert">
                        <AlertCircle size={16} aria-hidden="true" />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                        {isRegister && (
                            <div className="form-group">
                                <label htmlFor="name" className="form-label">
                                    Nombre completo <span className="required" aria-hidden="true">*</span>
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    autoComplete="name"
                                    placeholder="Tu nombre completo"
                                    className="form-control"
                                    aria-required="true"
                                />
                            </div>
                        )}

                        <div className="form-group">
                            <label htmlFor="email" className="form-label">
                                Correo electrónico <span className="required" aria-hidden="true">*</span>
                            </label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                autoComplete="email"
                                placeholder="correo@ejemplo.com"
                                className="form-control"
                                aria-required="true"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password" className="form-label">
                                Contraseña <span className="required" aria-hidden="true">*</span>
                            </label>
                            <div className="input-wrapper">
                                <input
                                    id="password"
                                    type={showPwd ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                                    placeholder={isRegister ? 'Mínimo 8 caracteres' : '••••••••'}
                                    className="form-control"
                                    style={{ paddingRight: '2.5rem' }}
                                    aria-required="true"
                                />
                                <button
                                    type="button"
                                    className="input-icon-right"
                                    onClick={() => setShowPwd(!showPwd)}
                                    aria-label={showPwd ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                >
                                    {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn btn-primary btn-full btn-lg"
                            aria-busy={loading}
                        >
                            {loading ? (
                                <><div className="spinner" aria-hidden="true" />Procesando...</>
                            ) : (
                                isRegister ? 'Crear cuenta' : 'Iniciar sesión'
                            )}
                        </button>
                    </div>
                </form>

                <div className="divider" />

                <p style={{ textAlign: 'center', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                    {isRegister ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}{' '}
                    <button
                        onClick={switchMode}
                        style={{ background: 'none', border: 'none', color: 'var(--color-action)', cursor: 'pointer', fontWeight: 'var(--font-weight-semibold)', fontSize: 'inherit' }}
                    >
                        {isRegister ? 'Inicia sesión' : 'Regístrate'}
                    </button>
                </p>
            </div>
        </div>
    );
}

export default Login;
