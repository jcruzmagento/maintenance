import React from 'react';

export default function EmptyState({ icon: Icon, title, description, action, actionLabel }) {
    return (
        <div className="empty-state">
            {Icon && (
                <div className="empty-state-icon">
                    <Icon size={32} />
                </div>
            )}
            <h3 className="empty-state-title">{title}</h3>
            {description && <p className="empty-state-desc">{description}</p>}
            {action && actionLabel && (
                <button className="btn btn-action" onClick={action}>
                    {actionLabel}
                </button>
            )}
        </div>
    );
}
