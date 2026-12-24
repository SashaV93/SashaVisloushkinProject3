import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api, getErrorMessage } from "../api";
import { Pagination } from "../components/Pagination";
import { VacationCard } from "../components/VacationCard";
import type { Vacation } from "../types";
import { useVacations } from "../useVacations";

export function Admin() {
    const { data, error, setError, reload, setPage } = useVacations("all");
    const [selected, setSelected] = useState<Vacation | null>(null);
    const dialog = useRef<HTMLDialogElement>(null);

    function askToDelete(vacation: Vacation) {
        setSelected(vacation);
        dialog.current?.showModal();
    }

    async function deleteSelected() {
        dialog.current?.close();
        if (!selected) return;
        try {
            await api.deleteVacation(selected.vacationId);
            await reload();
        }
        catch (err) {
            setError(getErrorMessage(err));
        }
    }

    return (
        <>
            <div className="title-row">
                <h1 className="page-title">Manage vacations</h1>
                <Link className="button primary" to="/admin/add">Add vacation</Link>
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            {!data && !error && <p className="status">Loading…</p>}
            {data?.total === 0 && <p className="status">There are no vacations yet.</p>}
            {data && (
                <>
                    <div className="cards">
                        {data.vacations.map(vacation => (
                            <VacationCard key={vacation.vacationId} vacation={vacation} actions={
                                <>
                                    <Link className="button small" to={`/admin/edit/${vacation.vacationId}`}
                                        aria-label={`Edit ${vacation.destination}`}>Edit</Link>
                                    <button className="button small" onClick={() => askToDelete(vacation)}
                                        aria-label={`Delete ${vacation.destination}`}>Delete</button>
                                </>
                            } />
                        ))}
                    </div>
                    <Pagination page={data.page} pages={data.pages} onChange={setPage} />
                </>
            )}
            <dialog ref={dialog} aria-labelledby="delete-title">
                <h2 id="delete-title">Delete {selected?.destination}?</h2>
                <p>The vacation, its image and its likes will be deleted. This cannot be undone.</p>
                <div className="dialog-buttons">
                    <button className="button" onClick={() => dialog.current?.close()}>Cancel</button>
                    <button className="button danger" onClick={deleteSelected}>Delete</button>
                </div>
            </dialog>
        </>
    );
}
