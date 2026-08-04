import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({ title, breadcrumbs = [], action, actionLabel, actionIcon: ActionIcon, onAction }) {
    return (
        <div className="page-header">
            <div className="page-header-left">
                {breadcrumbs.length > 0 && (
                    <nav className="breadcrumbs" aria-label="Ruta de navegación">
                        {breadcrumbs.map((crumb, i) => (
                            <React.Fragment key={i}>
                                {i > 0 && <ChevronRight size={14} className="breadcrumb-sep" />}
                                {crumb.href ? (
                                    <Link to={crumb.href} className="breadcrumb-link">{crumb.label}</Link>
                                ) : (
                                    <span className="breadcrumb-current">{crumb.label}</span>
                                )}
                            </React.Fragment>
                        ))}
                    </nav>
                )}
                <h1 className="page-title">{title}</h1>
            </div>
            {actionLabel && (
                <div className="page-header-actions">
                    <button className="btn btn-action" onClick={onAction}>
                        {ActionIcon && <ActionIcon size={16} />}
                        {actionLabel}
                    </button>
                </div>
            )}
        </div>
    );
}
