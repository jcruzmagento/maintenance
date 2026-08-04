import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, Shield, ShieldOff, ShieldAlert, Clock, Truck, Wrench, User } from 'lucide-react';

const configs = {
    // Estado vehículo
    ACTIVO: { label: 'Activo', cls: 'badge-success', Icon: CheckCircle },
    EN_MANTENIMIENTO: { label: 'En mantenimiento', cls: 'badge-warning', Icon: Wrench },
    FUERA_DE_SERVICIO: { label: 'Fuera de servicio', cls: 'badge-error', Icon: XCircle },
    VENDIDO: { label: 'Vendido', cls: 'badge-neutral', Icon: Truck },
    DADO_DE_BAJA: { label: 'Dado de baja', cls: 'badge-neutral', Icon: XCircle },

    // Estado seguro
    VIGENTE: { label: 'Vigente', cls: 'badge-success', Icon: Shield },
    PROXIMO_A_VENCER: { label: 'Próximo a vencer', cls: 'badge-warning', Icon: ShieldAlert },
    VENCIDO: { label: 'Vencido', cls: 'badge-error', Icon: ShieldOff },
    SIN_SEGURO: { label: 'Sin seguro', cls: 'badge-neutral', Icon: ShieldOff },

    // Estado mantenimiento
    PROGRAMADO: { label: 'Programado', cls: 'badge-info', Icon: Clock },
    EN_PROCESO: { label: 'En proceso', cls: 'badge-warning', Icon: Wrench },
    COMPLETADO: { label: 'Completado', cls: 'badge-success', Icon: CheckCircle },
    CANCELADO: { label: 'Cancelado', cls: 'badge-neutral', Icon: XCircle },

    // Rol usuario
    admin: { label: 'Administrador', cls: 'badge-primary', Icon: User },
    user: { label: 'Usuario', cls: 'badge-neutral', Icon: User },

    // Activo/Inactivo usuario
    activo: { label: 'Activo', cls: 'badge-success', Icon: CheckCircle },
    inactivo: { label: 'Inactivo', cls: 'badge-error', Icon: XCircle },
};

export default function StatusBadge({ status, showIcon = true }) {
    const config = configs[status] || { label: status, cls: 'badge-neutral', Icon: AlertTriangle };
    const { label, cls, Icon } = config;

    return (
        <span className={`badge ${cls}`}>
            {showIcon && <Icon size={11} />}
            {label}
        </span>
    );
}
