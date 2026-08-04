import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { useToast } from '../components/ui/Toast';
import ConfirmModal from '../components/ui/ConfirmModal';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/layout/PageHeader';
import { FormField, FormInput, FormSelect } from '../components/ui/FormField';
import api from '../services/api';
import { Users, Plus, Edit2, UserX, Search } from 'lucide-react';

const ROLES = ['user', 'admin'];
const ROLE_LABELS = { user: 'Usuario', admin: 'Administrador' };
const emptyForm = { name: '', email: '', password: '', role: 'user' };

export default function UsersPage() {
    const toast = useToast();
    const [users, setUsers]           = useState([]);
    const [loading, setLoading]       = useState(true);
    const [showForm, setShowForm]     = useState(false);
    const [editingId, setEditingId]   = useState(null);
    const [formData, setFormData]     = useState(emptyForm);
    const [errors, setErrors]         = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [confirm, setConfirm]       = useState(null);
    const [search, setSearch]         = useState('');

    useEffect(() => { fetchUsers(); }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try { const r = await api.get('/api/users'); setUsers(r.data); }
        catch { toast.error('Error al cargar los usuarios.'); }
        finally { setLoading(false); }
    };

    const validate = () => {
        const e = {};
        if (!formData.name.trim())  e.name  = 'El nombre es obligatorio.';
        if (!formData.email.trim()) e.email = 'El correo es obligatorio.';
        if (!editingId && !formData.password)               e.password = 'La contraseña es obligatoria.';
        if (!editingId && formData.password && formData.password.length < 8) e.password = 'Mínimo 8 caracteres.';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate() || submitting) return;
        setSubmitting(true);
        try {
            const payload = { ...formData };
            if (editingId && !payload.password) delete payload.password;
            if (editingId) {
                await api.put(`/api/users/${editingId}`, payload);
                toast.success('Usuario actualizado.');
            } else {
                await api.post('/api/users', payload);
                toast.success('Usuario creado correctamente.');
            }
            await fetchUsers();
            resetForm();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Error al guardar el usuario.');
        } finally { setSubmitting(false); }
    };

    const handleDeactivate = (u) => {
        setConfirm({
            title: `${u.active ? 'Desactivar' : 'Activar'} usuario`,
            message: u.active
                ? `¿Desactivar a "${u.name}"? No podrá iniciar sesión.`
                : `¿Activar a "${u.name}"?`,
            confirmText: u.active ? 'Desactivar' : 'Activar',
            confirmVariant: u.active ? 'danger' : 'success',
            onConfirm: async () => {
                setConfirm(null);
                try {
                    await api.put(`/api/users/${u.id}`, { active: !u.active });
                    toast.success(u.active ? 'Usuario desactivado.' : 'Usuario activado.');
                    fetchUsers();
                } catch { toast.error('Error al actualizar el estado.'); }
            },
        });
    };

    const editUser = (u) => {
        setFormData({ name: u.name, email: u.email, password: '', role: u.role });
        setEditingId(u.id); setErrors({}); setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const resetForm = () => { setFormData(emptyForm); setEditingId(null); setErrors({}); setShowForm(false); };
    const setF = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const filtered = users.filter(u => {
        const q = search.toLowerCase();
        return !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
    });

    return (
        <div className="app-layout">
            <Navbar />
            <main className="page-content">
                <PageHeader
                    title="Usuarios"
                    breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Usuarios' }]}
                    actionLabel={showForm ? undefined : 'Agregar usuario'}
                    actionIcon={Plus}
                    onAction={() => { setShowForm(true); setEditingId(null); setFormData(emptyForm); setErrors({}); }}
                />

                {showForm && (
                    <div className="card mb-6">
                        <div className="card-header">
                            <h2 className="card-title">{editingId ? 'Editar usuario' : 'Nuevo usuario'}</h2>
                            <button className="btn btn-secondary btn-sm" onClick={resetForm}>Cancelar</button>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleSubmit} noValidate>
                                <div className="form-grid-2">
                                    <FormField id="name" label="Nombre completo" required error={errors.name}>
                                        <FormInput id="name" name="name" value={formData.name} onChange={setF} placeholder="Nombre del usuario" error={errors.name} />
                                    </FormField>
                                    <FormField id="email" label="Correo electrónico" required error={errors.email}>
                                        <FormInput id="email" name="email" type="email" value={formData.email} onChange={setF} placeholder="correo@ejemplo.com" error={errors.email} />
                                    </FormField>
                                    <FormField
                                        id="password"
                                        label={editingId ? 'Nueva contraseña (dejar en blanco para no cambiar)' : 'Contraseña'}
                                        required={!editingId}
                                        error={errors.password}
                                    >
                                        <FormInput
                                            id="password" name="password" type="password"
                                            value={formData.password} onChange={setF}
                                            placeholder="Mínimo 8 caracteres"
                                            autoComplete="new-password"
                                            error={errors.password}
                                        />
                                    </FormField>
                                    <FormField id="role" label="Rol" required error={errors.role}>
                                        <FormSelect id="role" name="role" value={formData.role} onChange={setF}>
                                            {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                                        </FormSelect>
                                    </FormField>
                                </div>
                                <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-5)', flexWrap: 'wrap' }}>
                                    <button type="submit" disabled={submitting} className="btn btn-action">
                                        {submitting ? <><div className="spinner" />Guardando...</> : (editingId ? 'Guardar cambios' : 'Crear usuario')}
                                    </button>
                                    <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancelar</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Búsqueda */}
                <div className="filters-bar">
                    <div className="input-wrapper" style={{ flex: 1 }}>
                        <input type="search" className="form-control"
                            placeholder="Buscar por nombre o correo..."
                            value={search} onChange={e => setSearch(e.target.value)}
                            style={{ paddingLeft: '2.25rem' }} aria-label="Buscar usuarios" />
                        <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }}>
                            <Search size={16} />
                        </span>
                    </div>
                </div>

                {/* Listado */}
                {loading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                        {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 72 }} />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="card">
                        <EmptyState icon={Users} title="Sin usuarios" description="No se encontraron usuarios."
                            action={() => setShowForm(true)} actionLabel="Agregar usuario" />
                    </div>
                ) : (
                    <div className="table-container">
                        <div className="table-scroll table-desktop">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Nombre</th><th>Correo</th><th>Rol</th>
                                        <th>Estado</th><th>Vehículos</th><th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map(u => (
                                        <tr key={u.id}>
                                            <td style={{ fontWeight: 'var(--font-weight-medium)' }}>{u.name}</td>
                                            <td style={{ color: 'var(--color-text-secondary)' }}>{u.email}</td>
                                            <td><StatusBadge status={u.role} /></td>
                                            <td><StatusBadge status={u.active ? 'activo' : 'inactivo'} /></td>
                                            <td>{u._count?.vehicles ?? 0}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                                                    <button className="btn btn-secondary btn-sm" onClick={() => editUser(u)}><Edit2 size={14} /> Editar</button>
                                                    <button className={`btn btn-sm ${u.active ? 'btn-danger' : 'btn-success'}`} onClick={() => handleDeactivate(u)}>
                                                        <UserX size={14} /> {u.active ? 'Desactivar' : 'Activar'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="table-cards">
                            {filtered.map(u => (
                                <div key={u.id} className="table-card">
                                    <div className="table-card-header">
                                        <div>
                                            <div style={{ fontWeight: 'var(--font-weight-semibold)' }}>{u.name}</div>
                                            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>{u.email}</div>
                                        </div>
                                        <StatusBadge status={u.role} />
                                    </div>
                                    <div className="table-card-body">
                                        <div className="table-card-field"><span className="table-card-label">Estado</span><span className="table-card-value"><StatusBadge status={u.active ? 'activo' : 'inactivo'} /></span></div>
                                        <div className="table-card-field"><span className="table-card-label">Vehículos</span><span className="table-card-value">{u._count?.vehicles ?? 0}</span></div>
                                    </div>
                                    <div className="table-card-actions">
                                        <button className="btn btn-secondary btn-sm" onClick={() => editUser(u)}><Edit2 size={14} /> Editar</button>
                                        <button className={`btn btn-sm ${u.active ? 'btn-danger' : 'btn-success'}`} onClick={() => handleDeactivate(u)}>
                                            <UserX size={14} /> {u.active ? 'Desactivar' : 'Activar'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <ConfirmModal
                    isOpen={!!confirm} title={confirm?.title} message={confirm?.message}
                    confirmText={confirm?.confirmText || 'Confirmar'}
                    confirmVariant={confirm?.confirmVariant || 'danger'}
                    onConfirm={confirm?.onConfirm} onCancel={() => setConfirm(null)}
                />
            </main>
        </div>
    );
}
