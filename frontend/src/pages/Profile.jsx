import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import PageHeader from '../components/layout/PageHeader';
import { FormField, FormInput } from '../components/ui/FormField';
import api from '../services/api';
import { User, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

// ── PasswordInput (declarado a nivel de módulo, NO dentro de Profile) ────────
// Esto es fundamental: si se declarara dentro de Profile, React lo trataría como
// un tipo nuevo en cada render, desmontando el input y perdiendo el foco.
function PasswordInput({ id, name, label, placeholder, value, onChange, showPwd, onToggleShow, error, autoComplete, hint }) {
    return (
        <FormField id={id} label={label} required error={error}>
            <div className="input-wrapper">
                <FormInput
                    id={id}
                    name={name}
                    type={showPwd ? 'text' : 'password'}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    style={{ paddingRight: '2.5rem' }}
                    autoComplete={autoComplete}
                    error={error}
                />
                <button
                    type="button"
                    className="input-icon-right"
                    onClick={onToggleShow}
                    aria-label={showPwd ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    tabIndex={-1}
                >
                    {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
            {hint && !error && (
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle size={12} /> {hint}
                </span>
            )}
        </FormField>
    );
}

// ── Componente principal ─────────────────────────────────────────────────────
export default function Profile() {
    const { user } = useAuth();
    const toast = useToast();

    const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' });
    const [pwdForm, setPwdForm]         = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [showPwd, setShowPwd]         = useState({ current: false, new: false, confirm: false });
    const [profileErrors, setProfileErrors] = useState({});
    const [pwdErrors, setPwdErrors]         = useState({});
    const [profileLoading, setProfileLoading] = useState(false);
    const [pwdLoading, setPwdLoading]         = useState(false);

    const validateProfile = () => {
        const e = {};
        if (!profileForm.name.trim())  e.name  = 'El nombre es obligatorio.';
        if (!profileForm.email.trim()) e.email = 'El correo es obligatorio.';
        setProfileErrors(e);
        return Object.keys(e).length === 0;
    };

    const validatePwd = () => {
        const e = {};
        if (!pwdForm.currentPassword) e.currentPassword = 'La contraseña actual es obligatoria.';
        if (!pwdForm.newPassword)     e.newPassword     = 'La nueva contraseña es obligatoria.';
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
            await api.put(`/api/users/${user.id}/password`, {
                currentPassword: pwdForm.currentPassword,
                newPassword: pwdForm.newPassword,
            });
            toast.success('Contraseña cambiada correctamente.');
            setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            toast.error(err.response?.data?.error || 'Error al cambiar la contraseña.');
        } finally { setPwdLoading(false); }
    };

    const setProfileF = (e) => setProfileForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    const setPwdF     = (e) => setPwdForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    const togglePwd   = (key) => setShowPwd(prev => ({ ...prev, [key]: !prev[key] }));

    const rolLabel = user?.role === 'admin' ? 'Administrador' : 'Usuario';

    const isNewPasswordValid = pwdForm.newPassword.length >= 8
        && /[a-zA-Z]/.test(pwdForm.newPassword)
        && /[0-9]/.test(pwdForm.newPassword);

    return (
        <div className="app-layout">
            <Navbar />
            <main className="page-content">
                <PageHeader
                    title="Mi Perfil"
                    breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Mi perfil' }]}
                />

                {/* Avatar */}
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
                                <User size={20} style={{ color: 'var(--color-action)' }} />
                                Datos personales
                            </h2>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleProfileSubmit} noValidate>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                                    <FormField id="profileName" label="Nombre completo" required error={profileErrors.name}>
                                        <FormInput
                                            id="profileName" name="name"
                                            value={profileForm.name} onChange={setProfileF}
                                            placeholder="Tu nombre completo"
                                            error={profileErrors.name}
                                        />
                                    </FormField>
                                    <FormField id="profileEmail" label="Correo electrónico" required error={profileErrors.email}>
                                        <FormInput
                                            id="profileEmail" name="email" type="email"
                                            value={profileForm.email} onChange={setProfileF}
                                            placeholder="correo@ejemplo.com"
                                            error={profileErrors.email}
                                        />
                                    </FormField>
                                    <button type="submit" disabled={profileLoading} className="btn btn-action">
                                        {profileLoading ? <><div className="spinner" />Guardando...</> : 'Guardar cambios'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Cambiar contraseña */}
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                <Lock size={20} style={{ color: 'var(--color-action)' }} />
                                Cambiar contraseña
                            </h2>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handlePwdSubmit} noValidate>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                                    <PasswordInput
                                        id="currentPassword" name="currentPassword"
                                        label="Contraseña actual" placeholder="Tu contraseña actual"
                                        value={pwdForm.currentPassword} onChange={setPwdF}
                                        showPwd={showPwd.current} onToggleShow={() => togglePwd('current')}
                                        error={pwdErrors.currentPassword}
                                        autoComplete="current-password"
                                    />
                                    <PasswordInput
                                        id="newPassword" name="newPassword"
                                        label="Nueva contraseña" placeholder="Mínimo 8 caracteres"
                                        value={pwdForm.newPassword} onChange={setPwdF}
                                        showPwd={showPwd.new} onToggleShow={() => togglePwd('new')}
                                        error={pwdErrors.newPassword}
                                        autoComplete="new-password"
                                        hint={isNewPasswordValid ? 'Contraseña válida' : null}
                                    />
                                    <PasswordInput
                                        id="confirmPassword" name="confirmPassword"
                                        label="Confirmar nueva contraseña" placeholder="Repite la nueva contraseña"
                                        value={pwdForm.confirmPassword} onChange={setPwdF}
                                        showPwd={showPwd.confirm} onToggleShow={() => togglePwd('confirm')}
                                        error={pwdErrors.confirmPassword}
                                        autoComplete="new-password"
                                    />
                                    <p className="form-hint" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                                        <AlertCircle size={12} aria-hidden="true" />
                                        Mínimo 8 caracteres. Debe incluir letras y números.
                                    </p>
                                    <button type="submit" disabled={pwdLoading} className="btn btn-primary">
                                        {pwdLoading ? <><div className="spinner" />Cambiando...</> : 'Cambiar contraseña'}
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
