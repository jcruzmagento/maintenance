import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import StatusBadge from '../components/ui/StatusBadge';
import { Car, Wrench, ShieldAlert, TrendingUp, AlertTriangle, CheckCircle, Clock, DollarSign, ShieldOff } from 'lucide-react';

function formatDate(d) {
    if (!d) return '-';
    return new Date(d).toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatCurrency(n) {
    if (!n && n !== 0) return '-';
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0 }).format(n);
}

function diasRestantes(fecha) {
    if (!fecha) return null;
    return Math.ceil((new Date(fecha) - new Date()) / (1000 * 60 * 60 * 24));
}

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchStats(); }, []);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const res = await api.get('/api/dashboard/stats');
            setStats(res.data);
        } catch (e) {
            console.error('Error fetching stats:', e);
        } finally {
            setLoading(false);
        }
    };

    const StatCard = ({ icon: Icon, label, value, variant = 'primary', sub }) => (
        <div className="stat-card">
            <div className={`stat-icon ${variant}`} aria-hidden="true">
                <Icon size={22} />
            </div>
            <div>
                <div className="stat-value">{loading ? '–' : value}</div>
                <div className="stat-label">{label}</div>
                {sub && <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginTop: 2 }}>{sub}</div>}
            </div>
        </div>
    );

    const AlertRow = ({ Icon, iconColor, label, sub }) => (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', padding: 'var(--space-3) 0', borderBottom: '1px solid var(--color-border)' }}>
            <Icon size={18} style={{ color: iconColor, flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <div>
                <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-primary)' }}>{label}</div>
                {sub && <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 2 }}>{sub}</div>}
            </div>
        </div>
    );

    const totalAlertas = stats
        ? (stats.seguros?.vencidos ?? 0) + (stats.seguros?.proximos ?? 0) + (stats.mantenimientos?.vencidosPorFecha ?? 0)
        : 0;

    return (
        <div className="app-layout">
            <Navbar />
            <main className="page-content">
                {/* Bienvenida */}
                <div style={{ marginBottom: 'var(--space-6)' }}>
                    <h1 className="page-title">Inicio</h1>
                    <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
                        Bienvenido, <strong>{user?.name}</strong>. Aquí tienes el resumen de tu flotilla.
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid">
                    <StatCard icon={Car} label="Total de vehículos" value={stats?.vehiculos.total ?? 0} variant="primary" />
                    <StatCard icon={CheckCircle} label="Vehículos activos" value={stats?.vehiculos.activos ?? 0} variant="success" />
                    <StatCard icon={Wrench} label="Mantenimientos totales" value={stats?.mantenimientos.total ?? 0} variant="secondary" />
                    <StatCard
                        icon={TrendingUp}
                        label="Gasto del mes"
                        value={formatCurrency(stats?.gastos.mes)}
                        variant="secondary"
                        sub={`Año: ${formatCurrency(stats?.gastos.anio)}`}
                    />
                </div>

                {/* Alertas + Datos principales */}
                {totalAlertas > 0 && (
                    <div className="alert alert-warning mb-6" role="alert">
                        <AlertTriangle size={18} aria-hidden="true" />
                        <span>
                            <strong>Atención:</strong> Tienes {totalAlertas} alerta{totalAlertas !== 1 ? 's' : ''} pendiente{totalAlertas !== 1 ? 's' : ''} que requieren acción.
                        </span>
                    </div>
                )}

                <div className="section-grid-2" style={{ marginBottom: 'var(--space-6)' }}>
                    {/* Alertas de seguro */}
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                <ShieldAlert size={20} style={{ color: 'var(--color-warning)' }} aria-hidden="true" />
                                Alertas de Seguro
                            </h2>
                            <span className="badge badge-warning">{(stats?.seguros.vencidos || 0) + (stats?.seguros.proximos || 0)}</span>
                        </div>
                        <div className="card-body">
                            {loading ? (
                                <div className="skeleton" style={{ height: 80 }} />
                            ) : stats?.seguros.listaVencidos.length === 0 && stats?.seguros.listaProximos.length === 0 ? (
                                <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                    <CheckCircle size={14} style={{ display: 'inline', marginRight: 6, color: 'var(--color-success)' }} />
                                    Todos los seguros están vigentes.
                                </p>
                            ) : (
                                <>
                                    {stats.seguros.listaVencidos.map(v => (
                                        <AlertRow
                                            key={v.id}
                                            Icon={ShieldOff}
                                            iconColor="var(--color-error)"
                                            label={`${v.brand} ${v.model} · ${v.plate}`}
                                            sub={`Seguro vencido: ${formatDate(v.insuranceEndDate)} · ${v.insuranceCompany || 'Sin aseguradora'}`}
                                        />
                                    ))}
                                    {stats.seguros.listaProximos.map(v => {
                                        const dias = diasRestantes(v.insuranceEndDate);
                                        return (
                                            <AlertRow
                                                key={v.id}
                                                Icon={ShieldAlert}
                                                iconColor="var(--color-warning)"
                                                label={`${v.brand} ${v.model} · ${v.plate}`}
                                                sub={`Vence en ${dias} día${dias !== 1 ? 's' : ''}: ${formatDate(v.insuranceEndDate)}`}
                                            />
                                        );
                                    })}
                                </>
                            )}
                        </div>
                    </div>

                    {/* Próximos mantenimientos */}
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                <Clock size={20} style={{ color: 'var(--color-action)' }} aria-hidden="true" />
                                Próximos Mantenimientos
                            </h2>
                            <span className="badge badge-info">{stats?.mantenimientos.proximosPorFecha || 0}</span>
                        </div>
                        <div className="card-body">
                            {loading ? (
                                <div className="skeleton" style={{ height: 80 }} />
                            ) : !stats?.mantenimientos.listaProximos?.length ? (
                                <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                    No hay mantenimientos programados en los próximos 30 días.
                                </p>
                            ) : (
                                stats.mantenimientos.listaProximos.map(m => (
                                    <AlertRow
                                        key={m.id}
                                        Icon={Wrench}
                                        iconColor="var(--color-action)"
                                        label={`${m.vehicle?.brand} ${m.vehicle?.model} · ${m.vehicle?.plate}`}
                                        sub={`${m.type} · Programado: ${formatDate(m.nextMaintenanceDate)}`}
                                    />
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Últimos Mantenimientos */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">Últimos Mantenimientos</h2>
                        <Link to="/maintenance" className="btn btn-secondary btn-sm">Ver todos</Link>
                    </div>
                    {loading ? (
                        <div className="card-body">
                            {[1,2,3].map(i => <div key={i} className="skeleton mb-4" style={{ height: 44 }} />)}
                        </div>
                    ) : !stats?.mantenimientos.recientes?.length ? (
                        <div className="card-body">
                            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>No hay mantenimientos registrados aún.</p>
                        </div>
                    ) : (
                        <>
                            {/* Desktop */}
                            <div className="table-scroll table-desktop">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Vehículo</th>
                                            <th>Tipo</th>
                                            <th>Fecha</th>
                                            <th>Kilometraje</th>
                                            <th>Costo</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stats.mantenimientos.recientes.map(m => (
                                            <tr key={m.id}>
                                                <td>
                                                    <div style={{ fontWeight: 'var(--font-weight-medium)' }}>{m.vehicle?.brand} {m.vehicle?.model}</div>
                                                    <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>{m.vehicle?.plate}</div>
                                                </td>
                                                <td>{m.type}</td>
                                                <td>{formatDate(m.date)}</td>
                                                <td>{m.mileage?.toLocaleString('es-MX')} km</td>
                                                <td>{m.cost ? formatCurrency(m.cost) : '–'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {/* Mobile */}
                            <div className="table-cards">
                                {stats.mantenimientos.recientes.map(m => (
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
                                            <div className="table-card-field"><span className="table-card-label">Fecha</span><span className="table-card-value">{formatDate(m.date)}</span></div>
                                            <div className="table-card-field"><span className="table-card-label">Costo</span><span className="table-card-value">{m.cost ? formatCurrency(m.cost) : '–'}</span></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
