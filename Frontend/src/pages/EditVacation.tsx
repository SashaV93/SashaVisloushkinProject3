import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api, getErrorMessage } from "../api";
import { VacationForm } from "../components/VacationForm";
import type { Vacation } from "../types";

export function EditVacation() {
    const id = Number(useParams().id);
    const [vacation, setVacation] = useState<Vacation | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        api.getVacation(id).then(setVacation, err => setError(getErrorMessage(err)));
    }, [id]);

    if (error) return <p className="error" role="alert">{error}</p>;
    if (!vacation) return <p className="status">Loading…</p>;
    return (
        <VacationForm title="Edit Vacation" submitLabel="Update" vacation={vacation}
            onSave={data => api.updateVacation(id, data)} />
    );
}
