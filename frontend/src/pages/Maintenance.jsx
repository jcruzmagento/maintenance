import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { useToast } from '../components/ui/Toast';
import ConfirmModal from '../components/ui/ConfirmModal';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/layout/PageHeader';
import { FormField, FormInput, FormSelect, FormTextarea } from '../components/ui/FormField';
import api from '../services/api';
import { Wrench, Plus, Edit2, Trash2, Search, Download } from 'lucide-react';

// ── Constantes ───────────────────────────────────────────────────────────────
const CATEGORIES = ['Preventivo', 'Correctivo', 'Verificación', 'Llantas', 'Frenos', 'Motor', 'Suspensión', 'Eléctrico', 'Carrocería', 'Seguro', 'Otro'];
const STATUSES   = ['PROGRAMADO', 'EN_PROCESO', 'COMPLETADO', 'CANCELADO'];
const STATUS_LABELS = { PROGRAMADO: 'Programado', EN_PROCESO: 'En proceso', COMPLETADO: 'Completado', CANCELADO: 'Cancelado' };

const emptyForm = {
    vehicleId: '', type: '', category: '', date: new Date().toISOString().split('T')[0],
    mileage: '', cost: '', workshop: '', invoiceNumber: '', description: '', parts: '',
    nextMaintenanceDate: '', nextMaintenanceMileage: '', maintenanceStatus: 'COMPLETADO', observations: '',
};

// ── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(d) {
    return d ? new Date(d).toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '–';
}
function formatCurrency(n) {
    return n ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0 }).format(n) : '–';
}
function toInputDate(d) { return d ? new Date(d).toISOString().split('T')[0] : ''; }

// ── Componente principal ─────────────────────────────────────────────────────
export default function Maintenance() {
    const toast = useToast();
    const [maintenances, setMaintenances] = useState([]);
    const [vehicles, setVehicles]         = useState([]);
    const [loading, setLoading]           = useState(true);
    const [showForm, setShowForm]         = useState(false);
    const [editingId, setEditingId]       = useState(null);
    const [formData, setFormData]         = useState(emptyForm);
    const [errors, setErrors]             = useState({});
    const [submitting, setSubmitting]     = useState(false);
    const [confirm, setConfirm]           = useState(null);
    const [search, setSearch]             = useState('');
    const [filterVehicle, setFilterVehicle]   = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [filterStatus, setFilterStatus]     = useState('');

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [mr, vr] = await Promise.all([api.get('/api/maintenance'), api.get('/api/vehicles')]);
            setMaintenances(mr.data);
            setVehicles(vr.data);
        } catch { toast.error('Error al cargar los datos.'); }
        finally { setLoading(false); }
    };

    const validate = () => {
        const e = {};
        if (!formData.vehicleId)   e.vehicleId = 'Selecciona un vehículo.';
        if (!formData.type.trim()) e.type      = 'El tipo de mantenimiento es obligatorio.';
        if (!formData.date)        e.date      = 'La fecha es obligatoria.';
        if (formData.mileage === '' || formData.mileage === undefined)
            e.mileage = 'El kilometraje es obligatorio.';
        else if (parseInt(formData.mileage) < 0)
            e.mileage = 'El kilometraje debe ser ≥ 0.';
        if (formData.cost !== '' && parseFloat(formData.cost) < 0)
            e.cost = 'El costo debe ser ≥ 0.';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate() || submitting) return;
        setSubmitting(true);
        try {
            if (editingId) {
                await api.put(`/api/maintenance/${editingId}`, formData);
                toast.success('Mantenimiento actualizado correctamente.');
            } else {
                await api.post('/api/maintenance', formData);
                toast.success('Mantenimiento registrado correctamente.');
            }
            await fetchData();
            resetForm();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Error al guardar el mantenimiento.');
        } finally { setSubmitting(false); }
    };

    const handleDelete = (id) => {
        setConfirm({
            title: 'Eliminar mantenimiento',
            message: '¿Estás seguro de eliminar este registro de mantenimiento?',
            onConfirm: async () => {
                setConfirm(null);
                try {
                    await api.delete(`/api/maintenance/${id}`);
                    toast.success('Mantenimiento eliminado.');
                    fetchData();
                } catch { toast.error('Error al eliminar.'); }
            },
        });
    };

    const editMaintenance = (m) => {
        setFormData({
            vehicleId: m.vehicleId, type: m.type || '', category: m.category || '',
            date: toInputDate(m.date), mileage: m.mileage ?? '', cost: m.cost ?? '',
            workshop: m.workshop || '', invoiceNumber: m.invoiceNumber || '',
            description: m.description || '', parts: m.parts || '',
            nextMaintenanceDate:     toInputDate(m.nextMaintenanceDate),
            nextMaintenanceMileage:  m.nextMaintenanceMileage ?? '',
            maintenanceStatus: m.maintenanceStatus || 'COMPLETADO',
            observations: m.observations || '',
        });
        setEditingId(m.id); setErrors({}); setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const resetForm = () => { setFormData(emptyForm); setEditingId(null); setErrors({}); setShowForm(false); };
    const setF = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const filtered = maintenances.filter(m => {
        const q = search.toLowerCase();
        const matchSearch   = !q || m.type?.toLowerCase().includes(q) || m.vehicle?.brand?.toLowerCase().includes(q) || m.vehicle?.plate?.toLowerCase().includes(q) || m.workshop?.toLowerCase().includes(q);
        const matchVehicle  = !filterVehicle  || String(m.vehicleId) === String(filterVehicle);
        const matchCategory = !filterCategory || m.category === filterCategory;
        const matchStatus   = !filterStatus   || m.maintenanceStatus === filterStatus;
        return matchSearch && matchVehicle && matchCategory && matchStatus;
    });

    const totalCosto = filtered.reduce((acc, m) => acc + (parseFloat(m.cost) || 0), 0);

    const exportCSV = () => {
        const rows = [
            ['Vehículo', 'Placa', 'Tipo', 'Categoría', 'Fecha', 'Km', 'Costo', 'Taller', 'Estado'],
            ...filtered.map(m => [
                `${m.vehicle?.brand} ${m.vehicle?.model}`, m.vehicle?.plate,
                m.type, m.category || '', formatDate(m.date), m.mileage,
                m.cost || '', m.workshop || '', STATUS_LABELS[m.maintenanceStatus] || m.maintenanceStatus,
            ]),
        ];
        const csv  = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href = url; a.download = `mantenimientos_${new Date().toISOString().split('T')[0]}.csv`;
        a.click(); URL.revokeObjectURL(url);
    };

    return (
        <div className="app-layout">
            <Navbar />
            <main className="page-content">
                <PageHeader
                    title="Mantenimientos"
                    breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Mantenimientos' }]}
                    actionLabel={showForm ? undefined : 'Registrar mantenimiento'}
                    actionIcon={Plus}
                    onAction={() => { setShowForm(true); setEditingId(null); setFormData(emptyForm); setErrors({}); }}
                />

                {/* ── Formulario ─────────────────────────────────────────── */}
                {showForm && (
                    <div className="card mb-6">
                        <div className="card-header">
                            <h2 className="card-title">{editingId ? 'Editar mantenimiento' : 'Nuevo mantenimiento'}</h2>
                            <button className="btn btn-secondary btn-sm" onClick={resetForm}>Cancelar</button>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleSubmit} noValidate>
                                <div className="form-grid-2" style={{ marginBottom: 'var(--space-4)' }}>
                                    <FormField id="vehicleId" label="Vehículo" required error={errors.vehicleId}>
                                        <FormSelect id="vehicleId" name="vehicleId" value={formData.vehicleId} onChange={setF} error={errors.vehicleId}>
                                            <option value="">Seleccionar vehículo...</option>
                                            {vehicles.map(v => <option key={v.id} value={v.id}>{v.brand} {v.model} — {v.plate}</option>)}
                                        </FormSelect>
                                    </FormField>
                                    <FormField id="type" label="Tipo de mantenimiento" required error={errors.type}>
                                        <FormInput id="type" name="type" value={formData.type} onChange={setF} placeholder="Ej: Cambio de aceite" error={errors.type} />
                                    </FormField>
                                    <FormField id="category" label="Categoría" error={errors.category}>
                                        <FormSelect id="category" name="category" value={formData.category} onChange={setF}>
                                            <option value="">Sin categoría</option>
                                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                        </FormSelect>
                                    </FormField>
                                    <FormField id="maintenanceStatus" label="Estado" error={errors.maintenanceStatus}>
                                        <FormSelect id="maintenanceStatus" name="maintenanceStatus" value={formData.maintenanceStatus} onChange={setF}>
                                            {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                                        </FormSelect>
                                    </FormField>
                                    <FormField id="date" label="Fecha del servicio" required error={errors.date}>
                                        <FormInput id="date" name="date" type="date" value={formData.date} onChange={setF} error={errors.date} />
                                    </FormField>
                                    <FormField id="mileage" label="Kilometraje al servicio" required error={errors.mileage}>
                                        <FormInput id="mileage" name="mileage" type="number" value={formData.mileage} onChange={setF} placeholder="0" min="0" error={errors.mileage} />
                                    </FormField>
                                    <FormField id="cost" label="Costo (opcional)" error={errors.cost}>
                                        <FormInput id="cost" name="cost" type="number" step="0.01" value={formData.cost} onChange={setF} placeholder="0.00" min="0" error={errors.cost} />
                                    </FormField>
                                    <FormField id="workshop" label="Taller / Proveedor" error={errors.workshop}>
                                        <FormInput id="workshop" name="workshop" value={formData.workshop} onChange={setF} placeholder="Nombre del taller" />
                                    </FormField>
                                    <FormField id="invoiceNumber" label="Número de factura" error={errors.invoiceNumber}>
                                        <FormInput id="invoiceNumber" name="invoiceNumber" value={formData.invoiceNumber} onChange={setF} placeholder="FAC-001" />
                                    </FormField>
                                    <FormField id="nextMaintenanceDate" label="Próximo servicio (fecha)" error={errors.nextMaintenanceDate}>
                                        <FormInput id="nextMaintenanceDate" name="nextMaintenanceDate" type="date" value={formData.nextMaintenanceDate} onChange={setF} />
                                    </FormField>
                                    <FormField id="nextMaintenanceMileage" label="Próximo servicio (km)" error={errors.nextMaintenanceMileage}>
                                        <FormInput id="nextMaintenanceMileage" name="nextMaintenanceMileage" type="number" value={formData.nextMaintenanceMileage} onChange={setF} placeholder="0" min="0" />
                                    </FormField>
                                </div>
                                <div className="form-grid-2">
                                    <FormField id="description" label="Descripción del trabajo" error={errors.description}>
                                        <FormTextarea id="description" name="description" value={formData.description} onChange={setF} rows={2} placeholder="Describe el trabajo realizado..." />
                                    </FormField>
                                    <FormField id="parts" label="Refacciones utilizadas" error={errors.parts}>
                                        <FormTextarea id="parts" name="parts" value={formData.parts} onChange={setF} rows={2} placeholder="Lista de refacciones..." />
                                    </FormField>
                                </div>
                                <FormField id="observations" label="Observaciones" error={errors.observations}>
                                    <FormTextarea id="observations" name="observations" value={formData.observations} onChange={setF} rows={2} placeholder="Notas adicionales..." />
                                </FormField>
                                <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-6)', flexWrap: 'wrap' }}>
                                    <button type="submit" disabled={submitting} className="btn btn-action">
                                        {submitting ? <><div className="spinner" />Guardando...</> : (editingId ? 'Guardar cambios' : 'Registrar mantenimiento')}
                                    </button>
                                    <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancelar</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* ── Filtros ────────────────────────────────────────────── */}
                <div className="filters-bar">
                    <div className="input-wrapper" style={{ flex: 2 }}>
                        <input type="search" className="form-control"
                            placeholder="Buscar por tipo, vehículo, taller..."
                            value={search} onChange={e => setSearch(e.target.value)}
                            style={{ paddingLeft: '2.25rem' }} aria-label="Buscar" />
                        <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }}>
                            <Search size={16} />
                        </span>
                    </div>
                    <FormSelect id="filterVehicle" name="filterVehicle" value={filterVehicle} onChange={e => setFilterVehicle(e.target.value)} aria-label="Filtrar por vehículo">
                        <option value="">Todos los vehículos</option>
                        {vehicles.map(v => <option key={v.id} value={v.id}>{v.brand} {v.model} — {v.plate}</option>)}
                    </FormSelect>
                    <FormSelect id="filterCategory" name="filterCategory" value={filterCategory} onChange={e => setFilterCategory(e.target.value)} aria-label="Filtrar por categoría">
                        <option value="">Todas las categorías</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </FormSelect>
                    <FormSelect id="filterStatus" name="filterStatus" value={filterStatus} onChange={e => setFilterStatus(e.target.value)} aria-label="Filtrar por estado">
                        <option value="">Todos los estados</option>
                        {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                    </FormSelect>
                    <button className="btn btn-secondary btn-sm" onClick={exportCSV} aria-label="Exportar a CSV">
                        <Download size={16} /> CSV
                    </button>
                </div>

                {/* Totales */}
                {filtered.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 'var(--space-3)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                        <strong>{filtered.length} registro{filtered.length !== 1 ? 's' : ''}</strong>
                        {totalCosto > 0 && (
                            <span style={{ marginLeft: 'var(--space-4)' }}>
                                Total: <strong style={{ color: 'var(--color-text-primary)' }}>
                                    {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0 }).format(totalCosto)}
                                </strong>
                            </span>
                        )}
                    </div>
                )}

                {/* ── Listado ────────────────────────────────────────────── */}
                {loading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                        {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 72 }} />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="card">
                        <EmptyState icon={Wrench}
                            title={maintenances.length === 0 ? 'Sin mantenimientos registrados' : 'Sin resultados'}
                            description={maintenances.length === 0 ? 'Registra el primer mantenimiento.' : 'Ajusta los filtros para ver más resultados.'}
                            action={maintenances.length === 0 ? () => setShowForm(true) : null}
                            actionLabel="Registrar mantenimiento" />
                    </div>
                ) : (
                    <div className="table-container">
                        {/* Desktop */}
                        <div className="table-scroll table-desktop">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Vehículo</th><th>Tipo / Categoría</th>
                                        <th>Fecha</th><th>Kilometraje</th>
                                        <th>Costo</th><th>Estado</th><th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map(m => (
                                        <tr key={m.id}>
                                            <td>
                                                <div style={{ fontWeight: 'var(--font-weight-medium)' }}>{m.vehicle?.brand} {m.vehicle?.model}</div>
                                                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>{m.vehicle?.plate}</div>
                                            </td>
                                            <td>
                                                <div>{m.type}</div>
                                                {m.category && <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>{m.category}</div>}
                                            </td>
                                            <td>{formatDate(m.date)}</td>
                                            <td>{m.mileage?.toLocaleString('es-MX')} km</td>
                                            <td>{formatCurrency(m.cost)}</td>
                                            <td><StatusBadge status={m.maintenanceStatus || 'COMPLETADO'} /></td>
                                            <td>
                                                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                                                    <button className="btn btn-secondary btn-sm" onClick={() => editMaintenance(m)}><Edit2 size={14} /> Editar</button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(m.id)} aria-label="Eliminar"><Trash2 size={14} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {/* Mobile */}
                        <div className="table-cards">
                            {filtered.map(m => (
                                <div key={m.id} className="table-card">
                                    <div className="table-card-header">
                                        <div>
                                            <div style={{ fontWeight: 'var(--font-weight-semibold)' }}>{m.vehicle?.brand} {m.vehicle?.model}</div>
                                            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>{m.vehicle?.plate}</div>
                                        </div>
                                        <StatusBadge status={m.maintenanceStatus || 'COMPLETADO'} />
                                    </div>
                                    <div className="table-card-body">
                                        <div className="table-card-field"><span className="table-card-label">Tipo</span><span className="table-card-value">{m.type}</span></div>
                                        {m.category && <div className="table-card-field"><span className="table-card-label">Categoría</span><span className="table-card-value">{m.category}</span></div>}
                                        <div className="table-card-field"><span className="table-card-label">Fecha</span><span className="table-card-value">{formatDate(m.date)}</span></div>
                                        <div className="table-card-field"><span className="table-card-label">Costo</span><span className="table-card-value">{formatCurrency(m.cost)}</span></div>
                                        {m.workshop && <div className="table-card-field"><span className="table-card-label">Taller</span><span className="table-card-value">{m.workshop}</span></div>}
                                    </div>
                                    <div className="table-card-actions">
                                        <button className="btn btn-secondary btn-sm" onClick={() => editMaintenance(m)}><Edit2 size={14} /> Editar</button>
                                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(m.id)}><Trash2 size={14} /> Eliminar</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <ConfirmModal
                    isOpen={!!confirm} title={confirm?.title} message={confirm?.message}
                    confirmText="Eliminar" confirmVariant="danger"
                    onConfirm={confirm?.onConfirm} onCancel={() => setConfirm(null)}
                />
            </main>
        </div>
    );
}
