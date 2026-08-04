import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import PageHeader from '../components/layout/PageHeader';
import api from '../services/api';
import { User, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

export default function Profile() {
    const { user } = useAuth();
    const toast = useToast();

    const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' });
    const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [showPwd, setShowPwd] = useState({ current: false, new: false, confirm: false });
    const [profileErrors, setProfileErrors] = useState({});
    const [pwdErrors, setPwdErrors] = useState({});
    const [profileLoading, setProfileLoading] = useState(false);
    const [pwdLoading, setPwdLoading] = useState(false);

    const validateProfile = () => {
        const e = {};
        if (!profileForm.name.trim()) e.name = 'El nombre es obligatorio.';
        if (!profileForm.email.trim()) e.email = 'El correo es obligatorio.';
        setProfileErrors(e);
        return Object.keys(e).length === 0;
    };

    const validatePwd = () => {
        const e = {};
        if (!pwdForm.currentPassword) e.currentPassword = 'La contraseña actual es obligatoria.';
        if (!pwdForm.newPassword) e.newPassword = 'La nueva contraseña es obligatoria.';
        else if (pwdForm.newPassword.length < 8) e.newPassword = 'Mínimo 8 caracteres.';
        else {
            const hasLetters = /[a-zA-Z]/.test(pwdForm.newPassword);
            const hasNumbers = /[0-9]/.test(pwdForm.newPassword);
            if (!hasLetters || !hasNumbers) e.newPassword = 'Debe contener al menos una letra y un número.';
        }
        if (!pwdForm.confirmPassword) e.confirmPassword = 'Confirma la nueva contraseña.';
        else if (pwdForm.newPassword !== pwdForm.confirmPassword) e.confirmPassword = 'Las contraseñas no coinciden.';
        setPwdErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        if (!validateProfile() || profileLoading) return;
        setProfileLoading(true);
        try {
            await api.put(`/api/users/${user.id}`, profileForm);
            toast.success('Perfil actualizado correctamente.');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Error al actualizar el perfil.');
        } finally { setProfileLoading(false); }
    };

    const handlePwdSubmit = async (e) => {
        e.preventDefault();
        if (!validatePwd() || pwdLoading) return;
        setPwdLoading(true);
        try {
            await api.put(`/api/users/${user.id}/password`, { currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword });
            toast.success('Contraseña cambiada correctamente.');
            setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            toast.error(err.response?.data?.error || 'Error al cambiar la contraseña.');
        } finally { setPwdLoading(false); }
    };

    const rolLabel = user?.role === 'admin' ? 'Administrador' : 'Usuario';

    const FormField = ({ id, label, required, error, children }) => (
        <div className="form-group">
            <label htmlFor={id} className="form-label">{label}{required && <span className="required"> *</span>}</label>
            {children}
            {error && <span className="form-error" role="alert"><span>{error}</span></span>}
        </div>
    );

    const PwdInput = ({ id, name, label, placeholder, form, setForm, showKey, required }) => (
        <FormField id={id} label={label} required={required} error={pwdErrors[name]}>
            <div className="input-wrapper">
                <input
                    id={id} name={name}
                    type={showPwd[showKey] ? 'text' : 'password'}
                    className={`form-control${pwdErrors[name] ? ' error' : ''}`}
                    value={form[name]}
                    onChange={e => setForm(prev => ({ ...prev, [name]: e.target.value }))}
                    placeholder={placeholder}
                    style={{ paddingRight: '2.5rem' }}
                    autoComplete={name === 'currentPassword' ? 'current-password' : 'new-password'}
                />
                <button
                    type="button" className="input-icon-right"
                    onClick={() => setShowPwd(prev => ({ ...prev, [showKey]: !prev[showKey] }))}
                    aria-label={showPwd[showKey] ? 'Ocultar' : 'Mostrar'}
                >
                    {showPwd[showKey] ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
            {name === 'newPassword' && pwdForm.newPassword && !pwdErrors.newPassword && (
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle size={12} /> Contraseña válida
                </span>
            )}
        </FormField>
    );

    return (
        <div className="app-layout">
            <Navbar />
            <main className="page-content">
                <PageHeader
                    title="Mi Perfil"
                    breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Mi perfil' }]}
                />

                {/* Info del usuario */}
                <div className="card mb-6">
                    <div className="card-body">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                            <div style={{
                                width: 64, height: 64, borderRadius: '50%',
                                background: 'var(--color-primary)', color: 'white',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 'var(--font-size-2xl)', fontWeight: 'var(--font-weight-bold)',
                                flexShrink: 0,
                            }}>
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-text-primary)' }}>{user?.name}</div>
                                <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>{user?.email}</div>
                                <div style={{ marginTop: 'var(--space-1)' }}>
                                    <span className={`badge ${user?.role === 'admin' ? 'badge-primary' : 'badge-neutral'}`}>{rolLabel}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="profile-grid">
                    {/* Datos personales */}
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                <User size={20} style={{ color: 'var(--color-action)' }} aria-hidden="true" />
                                Datos personales
                            </h2>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleProfileSubmit} noValidate>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                                    <FormField id="name" label="Nombre completo" required error={profileErrors.name}>
                                        <input
                                            id="name" name="name" className={`form-control${profileErrors.name ? ' error' : ''}`}
                                            value={profileForm.name}
                                            onChange={e => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                                            placeholder="Tu nombre completo"
                                        />
                                    </FormField>
                                    <FormField id="email" label="Correo electrónico" required error={profileErrors.email}>
                                        <input
                                            id="email" name="email" type="email" className={`form-control${profileErrors.email ? ' error' : ''}`}
                                            value={profileForm.email}
                                            onChange={e => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                                            placeholder="correo@ejemplo.com"
                                        />
                                    </FormField>
                                    <button type="submit" disabled={profileLoading} className="btn btn-action">
                                        {profileLoading ? <><div className="spinner" /> Guardando...</> : 'Guardar cambios'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Cambiar contraseña */}
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                <Lock size={20} style={{ color: 'var(--color-action)' }} aria-hidden="true" />
                                Cambiar contraseña
                            </h2>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handlePwdSubmit} noValidate>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                                    <PwdInput
                                        id="currentPassword" name="currentPassword" showKey="current" required
                                        label="Contraseña actual" placeholder="Tu contraseña actual"
                                        form={pwdForm} setForm={setPwdForm}
                                    />
                                    <PwdInput
                                        id="newPassword" name="newPassword" showKey="new" required
                                        label="Nueva contraseña" placeholder="Mínimo 8 caracteres"
                                        form={pwdForm} setForm={setPwdForm}
                                    />
                                    <PwdInput
                                        id="confirmPassword" name="confirmPassword" showKey="confirm" required
                                        label="Confirmar nueva contraseña" placeholder="Repite la nueva contraseña"
                                        form={pwdForm} setForm={setPwdForm}
                                    />
                                    <p className="form-hint" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                                        <AlertCircle size={12} aria-hidden="true" />
                                        Mínimo 8 caracteres. Debe incluir letras y números.
                                    </p>
                                    <button type="submit" disabled={pwdLoading} className="btn btn-primary">
                                        {pwdLoading ? <><div className="spinner" /> Cambiando...</> : 'Cambiar contraseña'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
