import type { ReactNode } from "react";

/** A label, an input and its validation error. */
export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return (
        <div className="field">
            <label>
                <span>{label}</span>
                {children}
            </label>
            {error && <p className="field-error" role="alert">{error}</p>}
        </div>
    );
}
