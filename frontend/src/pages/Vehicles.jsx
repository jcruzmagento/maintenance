import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import ConfirmModal from '../components/ui/ConfirmModal';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/layout/PageHeader';
import api from '../services/api';
import { Car, Plus, Edit2, Trash2, Search, Shield, Eye, EyeOff, Wrench } from 'lucide-react';

const FUEL_TYPES = ['Gasolina', 'Diésel', 'Eléctrico', 'Híbrido', 'Gas LP', 'Gas Natural', 'Otro'];
const STATUSES = ['ACTIVO', 'EN_MANTENIMIENTO', 'FUERA_DE_SERVICIO', 'VENDIDO', 'DADO_DE_BAJA'];
const STATUS_LABELS = { ACTIVO: 'Activo', EN_MANTENIMIENTO: 'En mantenimiento', FUERA_DE_SERVICIO: 'Fuera de servicio', VENDIDO: 'Vendido', DADO_DE_BAJA: 'Dado de baja' };
const COVERAGE_TYPES = ['Responsabilidad civil', 'Limitada', 'Amplia', 'Cobertura especial', 'Otra'];

const emptyForm = {
    brand: '', model: '', year: '', mileage: '', plate: '',
    internalNumber: '', vin: '', fuelType: '', color: '', status: 'ACTIVO', notes: '',
    hasInsurance: false, insuranceCompany: '', policyNumber: '', coverageType: '',
    insuranceStartDate: '', insuranceEndDate: '', insuranceCost: '',
    insuranceContactName: '', insuranceContactPhone: '', insuranceNotes: '',
};

function calcInsuranceStatus(v) {
    if (!v.hasInsurance || !v.insuranceEndDate) return 'SIN_SEGURO';
    const hoy = new Date(), fin = new Date(v.insuranceEndDate);
    const dias = Math.ceil((fin - hoy) / 86400000);
    if (dias < 0) return 'VENCIDO';
    if (dias <= 30) return 'PROXIMO_A_VENCER';
    return 'VIGENTE';
}

function formatDate(d) { return d ? new Date(d).toLocaleDateString('es-MX') : '–'; }

function toInputDate(d) {
    if (!d) return '';
    return new Date(d).toISOString().split('T')[0];
}

export default function Vehicles() {
    const { user } = useAuth();
    const toast = useToast();
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [confirm, setConfirm] = useState(null);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterInsurance, setFilterInsurance] = useState('');

    useEffect(() => { fetchVehicles(); }, []);

    const fetchVehicles = async () => {
        setLoading(true);
        try {
            const res = await api.get('/api/vehicles');
            setVehicles(res.data);
        } catch { toast.error('No fue posible cargar los vehículos.'); }
        finally { setLoading(false); }
    };

    const validate = () => {
        const e = {};
        if (!formData.brand.trim()) e.brand = 'La marca es obligatoria.';
        if (!formData.model.trim()) e.model = 'El modelo es obligatorio.';
        if (!formData.year) e.year = 'El año es obligatorio.';
        else if (parseInt(formData.year) < 1900 || parseInt(formData.year) > new Date().getFullYear() + 1) e.year = `Año entre 1900 y ${new Date().getFullYear() + 1}.`;
        if (formData.mileage === '' || formData.mileage === undefined) e.mileage = 'El kilometraje es obligatorio.';
        else if (parseInt(formData.mileage) < 0) e.mileage = 'El kilometraje debe ser ≥ 0.';
        if (!formData.plate.trim()) e.plate = 'La placa es obligatoria.';
        if (formData.hasInsurance) {
            if (!formData.insuranceCompany.trim()) e.insuranceCompany = 'La aseguradora es obligatoria.';
            if (!formData.policyNumber.trim()) e.policyNumber = 'El número de póliza es obligatorio.';
            if (!formData.insuranceStartDate) e.insuranceStartDate = 'La fecha de inicio es obligatoria.';
            if (!formData.insuranceEndDate) e.insuranceEndDate = 'La fecha de vencimiento es obligatoria.';
            if (formData.insuranceStartDate && formData.insuranceEndDate && formData.insuranceEndDate < formData.insuranceStartDate) {
                e.insuranceEndDate = 'La fecha de vencimiento no puede ser anterior a la de inicio.';
            }
            if (formData.insuranceCost !== '' && parseFloat(formData.insuranceCost) < 0) e.insuranceCost = 'El costo debe ser ≥ 0.';
        }
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate() || submitting) return;
        setSubmitting(true);
        try {
            const payload = { ...formData, plate: formData.plate.toUpperCase() };
            if (editingId) {
                await api.put(`/api/vehicles/${editingId}`, payload);
                toast.success('Vehículo actualizado correctamente.');
            } else {
                await api.post('/api/vehicles', payload);
                toast.success('Vehículo registrado correctamente.');
            }
            await fetchVehicles();
            resetForm();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Error al guardar el vehículo.');
        } finally { setSubmitting(false); }
    };

    const handleDelete = (id) => {
        setConfirm({
            title: 'Eliminar vehículo',
            message: '¿Estás seguro de eliminar este vehículo? Esta acción eliminará también todos sus mantenimientos.',
            onConfirm: async () => {
                setConfirm(null);
                try {
                    await api.delete(`/api/vehicles/${id}`);
                    toast.success('Vehículo eliminado.');
                    fetchVehicles();
                } catch { toast.error('Error al eliminar el vehículo.'); }
            },
        });
    };

    const editVehicle = (v) => {
        setFormData({
            brand: v.brand || '', model: v.model || '', year: v.year || '', mileage: v.mileage ?? '',
            plate: v.plate || '', internalNumber: v.internalNumber || '', vin: v.vin || '',
            fuelType: v.fuelType || '', color: v.color || '', status: v.status || 'ACTIVO', notes: v.notes || '',
            hasInsurance: v.hasInsurance || false, insuranceCompany: v.insuranceCompany || '',
            policyNumber: v.policyNumber || '', coverageType: v.coverageType || '',
            insuranceStartDate: toInputDate(v.insuranceStartDate), insuranceEndDate: toInputDate(v.insuranceEndDate),
            insuranceCost: v.insuranceCost ?? '', insuranceContactName: v.insuranceContactName || '',
            insuranceContactPhone: v.insuranceContactPhone || '', insuranceNotes: v.insuranceNotes || '',
        });
        setEditingId(v.id);
        setErrors({});
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const resetForm = () => { setFormData(emptyForm); setEditingId(null); setErrors({}); setShowForm(false); };

    const set = (field, val) => setFormData(prev => ({ ...prev, [field]: val }));
    const setF = (e) => set(e.target.name, e.target.type === 'checkbox' ? e.target.checked : e.target.value);

    const filtered = vehicles.filter(v => {
        const q = search.toLowerCase();
        const matchSearch = !q || v.brand?.toLowerCase().includes(q) || v.model?.toLowerCase().includes(q) || v.plate?.toLowerCase().includes(q) || v.internalNumber?.toLowerCase().includes(q);
        const matchStatus = !filterStatus || v.status === filterStatus;
        const ins = calcInsuranceStatus(v);
        const matchIns = !filterInsurance || ins === filterInsurance;
        return matchSearch && matchStatus && matchIns;
    });

    const FormField = ({ id, label, required, error, children }) => (
        <div className="form-group">
            <label htmlFor={id} className="form-label">
                {label}{required && <span className="required" aria-hidden="true"> *</span>}
            </label>
            {children}
            {error && <span className="form-error" role="alert"><span>{error}</span></span>}
        </div>
    );

    const Input = ({ id, name, type = 'text', ...props }) => (
        <input id={id} name={name} type={type} className={`form-control${errors[name] ? ' error' : ''}`} onChange={setF} {...props} />
    );

    return (
        <div className="app-layout">
            <Navbar />
            <main className="page-content">
                <PageHeader
                    title="Vehículos"
                    breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Vehículos' }]}
                    actionLabel={showForm ? undefined : 'Agregar vehículo'}
                    actionIcon={Plus}
                    onAction={() => { setShowForm(true); setEditingId(null); setFormData(emptyForm); setErrors({}); }}
                />

                {/* FORMULARIO */}
                {showForm && (
                    <div className="card mb-6">
                        <div className="card-header">
                            <h2 className="card-title">{editingId ? 'Editar vehículo' : 'Nuevo vehículo'}</h2>
                            <button className="btn btn-secondary btn-sm" onClick={resetForm}>Cancelar</button>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleSubmit} noValidate>
                                {/* Información general */}
                                <h3 style={{ fontSize: 'var(--font-size-base)', fontWeight: 'var(--font-weight-semibold)', marginBottom: 'var(--space-4)', color: 'var(--color-text-secondary)' }}>
                                    Información general
                                </h3>
                                <div className="form-grid-2" style={{ marginBottom: 'var(--space-4)' }}>
                                    <FormField id="brand" label="Marca" required error={errors.brand}>
                                        <Input id="brand" name="brand" value={formData.brand} placeholder="Toyota, Ford, Nissan..." />
                                    </FormField>
                                    <FormField id="model" label="Modelo" required error={errors.model}>
                                        <Input id="model" name="model" value={formData.model} placeholder="Hilux, F-150, Frontier..." />
                                    </FormField>
                                    <FormField id="year" label="Año" required error={errors.year}>
                                        <Input id="year" name="year" type="number" value={formData.year} placeholder="2020" min="1900" max={new Date().getFullYear() + 1} />
                                    </FormField>
                                    <FormField id="mileage" label="Kilometraje" required error={errors.mileage}>
                                        <Input id="mileage" name="mileage" type="number" value={formData.mileage} placeholder="0" min="0" />
                                    </FormField>
                                    <FormField id="plate" label="Placa" required error={errors.plate}>
                                        <Input id="plate" name="plate" value={formData.plate} placeholder="ABC-123" onChange={e => set('plate', e.target.value.toUpperCase())} />
                                    </FormField>
                                    <FormField id="internalNumber" label="Número económico" error={errors.internalNumber}>
                                        <Input id="internalNumber" name="internalNumber" value={formData.internalNumber} placeholder="001, ECO-01..." />
                                    </FormField>
                                    <FormField id="vin" label="Número de serie (VIN)" error={errors.vin}>
                                        <Input id="vin" name="vin" value={formData.vin} placeholder="17 caracteres" maxLength={17} />
                                    </FormField>
                                    <FormField id="fuelType" label="Tipo de combustible" error={errors.fuelType}>
                                        <select id="fuelType" name="fuelType" className="form-control" value={formData.fuelType} onChange={setF}>
                                            <option value="">Seleccionar...</option>
                                            {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
                                        </select>
                                    </FormField>
                                    <FormField id="color" label="Color" error={errors.color}>
                                        <Input id="color" name="color" value={formData.color} placeholder="Blanco, Rojo, Negro..." />
                                    </FormField>
                                    <FormField id="status" label="Estado" required error={errors.status}>
                                        <select id="status" name="status" className="form-control" value={formData.status} onChange={setF}>
                                            {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                                        </select>
                                    </FormField>
                                </div>
                                <FormField id="notes" label="Observaciones generales" error={errors.notes}>
                                    <textarea id="notes" name="notes" className="form-control" value={formData.notes} onChange={setF} rows={2} placeholder="Observaciones adicionales..." />
                                </FormField>

                                {/* Seguro */}
                                <div className="divider" />
                                <div className="form-check" style={{ marginBottom: 'var(--space-4)' }}>
                                    <input
                                        type="checkbox" id="hasInsurance" name="hasInsurance"
                                        checked={formData.hasInsurance} onChange={setF}
                                        style={{ width: 18, height: 18 }}
                                    />
                                    <label htmlFor="hasInsurance" className="form-label" style={{ margin: 0, cursor: 'pointer' }}>
                                        <Shield size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle', color: 'var(--color-action)' }} />
                                        Este vehículo cuenta con seguro
                                    </label>
                                </div>
                                {formData.hasInsurance && (
                                    <div className="insurance-section">
                                        <div className="insurance-section-title">
                                            <Shield size={18} aria-hidden="true" />
                                            Información del Seguro
                                        </div>
                                        <div className="form-grid-2">
                                            <FormField id="insuranceCompany" label="Aseguradora" required error={errors.insuranceCompany}>
                                                <Input id="insuranceCompany" name="insuranceCompany" value={formData.insuranceCompany} placeholder="GNP, AXA, Qualitas..." />
                                            </FormField>
                                            <FormField id="policyNumber" label="Número de póliza" required error={errors.policyNumber}>
                                                <Input id="policyNumber" name="policyNumber" value={formData.policyNumber} placeholder="POL-123456" />
                                            </FormField>
                                            <FormField id="coverageType" label="Tipo de cobertura" error={errors.coverageType}>
                                                <select id="coverageType" name="coverageType" className="form-control" value={formData.coverageType} onChange={setF}>
                                                    <option value="">Seleccionar...</option>
                                                    {COVERAGE_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
                                                </select>
                                            </FormField>
                                            <FormField id="insuranceCost" label="Costo de la póliza" error={errors.insuranceCost}>
                                                <Input id="insuranceCost" name="insuranceCost" type="number" value={formData.insuranceCost} placeholder="0.00" min="0" step="0.01" />
                                            </FormField>
                                            <FormField id="insuranceStartDate" label="Fecha de inicio" required error={errors.insuranceStartDate}>
                                                <Input id="insuranceStartDate" name="insuranceStartDate" type="date" value={formData.insuranceStartDate} />
                                            </FormField>
                                            <FormField id="insuranceEndDate" label="Fecha de vencimiento" required error={errors.insuranceEndDate}>
                                                <Input id="insuranceEndDate" name="insuranceEndDate" type="date" value={formData.insuranceEndDate} min={formData.insuranceStartDate} />
                                            </FormField>
                                            <FormField id="insuranceContactName" label="Nombre del agente/contacto" error={errors.insuranceContactName}>
                                                <Input id="insuranceContactName" name="insuranceContactName" value={formData.insuranceContactName} placeholder="Nombre del agente" />
                                            </FormField>
                                            <FormField id="insuranceContactPhone" label="Teléfono de contacto" error={errors.insuranceContactPhone}>
                                                <Input id="insuranceContactPhone" name="insuranceContactPhone" type="tel" value={formData.insuranceContactPhone} placeholder="55 1234 5678" />
                                            </FormField>
                                        </div>
                                        <FormField id="insuranceNotes" label="Observaciones del seguro" error={errors.insuranceNotes}>
                                            <textarea id="insuranceNotes" name="insuranceNotes" className="form-control" value={formData.insuranceNotes} onChange={setF} rows={2} placeholder="Notas adicionales sobre el seguro..." />
                                        </FormField>
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-6)', flexWrap: 'wrap' }}>
                                    <button type="submit" disabled={submitting} className="btn btn-action">
                                        {submitting ? <><div className="spinner" aria-hidden="true" />Guardando...</> : (editingId ? 'Guardar cambios' : 'Registrar vehículo')}
                                    </button>
                                    <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancelar</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* FILTROS */}
                <div className="filters-bar">
                    <div className="input-wrapper" style={{ flex: 2 }}>
                        <input
                            type="search" className="form-control" placeholder="Buscar por marca, modelo, placa o número..."
                            value={search} onChange={e => setSearch(e.target.value)}
                            aria-label="Buscar vehículos"
                            style={{ paddingLeft: '2.25rem' }}
                        />
                        <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }}>
                            <Search size={16} />
                        </span>
                    </div>
                    <select className="form-control" value={filterStatus} onChange={e => setFilterStatus(e.target.value)} aria-label="Filtrar por estado">
                        <option value="">Todos los estados</option>
                        {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                    </select>
                    <select className="form-control" value={filterInsurance} onChange={e => setFilterInsurance(e.target.value)} aria-label="Filtrar por seguro">
                        <option value="">Todos los seguros</option>
                        <option value="VIGENTE">Seguro vigente</option>
                        <option value="PROXIMO_A_VENCER">Próximo a vencer</option>
                        <option value="VENCIDO">Seguro vencido</option>
                        <option value="SIN_SEGURO">Sin seguro</option>
                    </select>
                </div>

                {/* LISTADO */}
                {loading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                        {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 80, borderRadius: 'var(--radius-lg)' }} />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="card">
                        <EmptyState
                            icon={Car}
                            title={vehicles.length === 0 ? 'Sin vehículos registrados' : 'Sin resultados'}
                            description={vehicles.length === 0 ? 'Registra el primer vehículo de tu flotilla.' : 'No se encontraron vehículos con los filtros aplicados.'}
                            action={vehicles.length === 0 ? () => setShowForm(true) : null}
                            actionLabel="Agregar vehículo"
                        />
                    </div>
                ) : (
                    <div className="table-container">
                        {/* Desktop */}
                        <div className="table-scroll table-desktop">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Vehículo</th>
                                        <th>Placa / N° Econ.</th>
                                        <th>Año / km</th>
                                        <th>Estado</th>
                                        <th>Seguro</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map(v => (
                                        <tr key={v.id}>
                                            <td>
                                                <div style={{ fontWeight: 'var(--font-weight-semibold)' }}>{v.brand} {v.model}</div>
                                                {v.color && <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>{v.color} · {v.fuelType || '–'}</div>}
                                            </td>
                                            <td>
                                                <div style={{ fontFamily: 'monospace', fontWeight: 'var(--font-weight-medium)' }}>{v.plate}</div>
                                                {v.internalNumber && <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>N°: {v.internalNumber}</div>}
                                            </td>
                                            <td>
                                                <div>{v.year}</div>
                                                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>{v.mileage?.toLocaleString('es-MX')} km</div>
                                            </td>
                                            <td><StatusBadge status={v.status || 'ACTIVO'} /></td>
                                            <td><StatusBadge status={calcInsuranceStatus(v)} /></td>
                                            <td>
                                                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                                                    <button className="btn btn-secondary btn-sm" onClick={() => editVehicle(v)} aria-label={`Editar ${v.brand} ${v.model}`}>
                                                        <Edit2 size={14} /> Editar
                                                    </button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(v.id)} aria-label={`Eliminar ${v.brand} ${v.model}`}>
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {/* Mobile */}
                        <div className="table-cards">
                            {filtered.map(v => (
                                <div key={v.id} className="table-card">
                                    <div className="table-card-header">
                                        <div>
                                            <div style={{ fontWeight: 'var(--font-weight-semibold)' }}>{v.brand} {v.model}</div>
                                            <div style={{ fontFamily: 'monospace', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>{v.plate}</div>
                                        </div>
                                        <StatusBadge status={v.status || 'ACTIVO'} />
                                    </div>
                                    <div className="table-card-body">
                                        <div className="table-card-field"><span className="table-card-label">Año</span><span className="table-card-value">{v.year}</span></div>
                                        <div className="table-card-field"><span className="table-card-label">Kilometraje</span><span className="table-card-value">{v.mileage?.toLocaleString('es-MX')} km</span></div>
                                        {v.internalNumber && <div className="table-card-field"><span className="table-card-label">N° Econ.</span><span className="table-card-value">{v.internalNumber}</span></div>}
                                        <div className="table-card-field"><span className="table-card-label">Seguro</span><span className="table-card-value"><StatusBadge status={calcInsuranceStatus(v)} /></span></div>
                                    </div>
                                    <div className="table-card-actions">
                                        <button className="btn btn-secondary btn-sm" onClick={() => editVehicle(v)}>
                                            <Edit2 size={14} /> Editar
                                        </button>
                                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(v.id)}>
                                            <Trash2 size={14} /> Eliminar
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <ConfirmModal
                    isOpen={!!confirm}
                    title={confirm?.title}
                    message={confirm?.message}
                    confirmText="Eliminar"
                    confirmVariant="danger"
                    onConfirm={confirm?.onConfirm}
                    onCancel={() => setConfirm(null)}
                />
            </main>
        </div>
    );
}
