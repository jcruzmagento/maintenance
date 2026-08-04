/**
 * Componentes de formulario reutilizables declarados a nivel de módulo.
 *
 * IMPORTANTE: estos componentes NUNCA deben declararse dentro de otra función
 * de componente React — eso causaría que React los trate como tipos nuevos en
 * cada render, desmontando y remontando los inputs y perdiendo el foco del usuario.
 */
import React from 'react';

/**
 * Envuelve un campo de formulario con etiqueta y mensaje de error.
 */
export function FormField({ id, label, required, error, hint, children }) {
    return (
        <div className="form-group">
            <label htmlFor={id} className="form-label">
                {label}
                {required && <span className="required" aria-hidden="true"> *</span>}
            </label>
            {children}
            {error && (
                <span className="form-error" role="alert">
                    <span>{error}</span>
                </span>
            )}
            {hint && !error && (
                <span className="form-hint">{hint}</span>
            )}
        </div>
    );
}

/**
 * Input genérico controlado. Recibe `error` para aplicar la clase .error al borde.
 */
export function FormInput({ id, name, type = 'text', error, className = '', ...props }) {
    return (
        <input
            id={id}
            name={name}
            type={type}
            className={`form-control${error ? ' error' : ''}${className ? ` ${className}` : ''}`}
            {...props}
        />
    );
}

/**
 * Select genérico controlado.
 */
export function FormSelect({ id, name, error, children, ...props }) {
    return (
        <select
            id={id}
            name={name}
            className={`form-control${error ? ' error' : ''}`}
            {...props}
        >
            {children}
        </select>
    );
}

/**
 * Textarea genérica controlada.
 */
export function FormTextarea({ id, name, error, ...props }) {
    return (
        <textarea
            id={id}
            name={name}
            className={`form-control${error ? ' error' : ''}`}
            {...props}
        />
    );
}
