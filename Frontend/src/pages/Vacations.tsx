import { useState } from "react";
import { api, getErrorMessage } from "../api";
import { Pagination } from "../components/Pagination";
import { VacationCard } from "../components/VacationCard";
import type { Vacation, VacationFilter } from "../types";
import { useVacations } from "../useVacations";

const filters: { value: VacationFilter; label: string; empty: string }[] = [
    { value: "all", label: "All vacations", empty: "There are no vacations yet." },
    { value: "liked", label: "Liked by me", empty: "You haven't liked any vacation yet." },
    { value: "active", label: "Active now", empty: "No vacation is active right now." },
    { value: "upcoming", label: "Not started yet", empty: "There are no upcoming vacations." }
];

export function Vacations() {
    const [filter, setFilter] = useState<VacationFilter>("all");
    return (
        <>
            <h1 className="page-title">Find your next vacation</h1>
            <div className="filters" role="group" aria-label="Filter vacations">
                {filters.map(({ value, label }) => (
                    <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
                ))}
            </div>
            {/* The key starts each filter from page 1 */}
            <VacationList key={filter} filter={filter} />
        </>
    );
}

function VacationList({ filter }: { filter: VacationFilter }) {
    const { data, error, setError, reload, setPage } = useVacations(filter);
    const [savingId, setSavingId] = useState<number | null>(null);

    async function toggleLike(vacation: Vacation) {
        setSavingId(vacation.vacationId);
        try {
            await api.setLike(vacation.vacationId, !vacation.isLiked);
            await reload();
        }
        catch (err) {
            setError(getErrorMessage(err));
        }
        finally {
            setSavingId(null);
        }
    }

    return (
        <>
            {error && <p className="error" role="alert">{error}</p>}
            {!data && !error && <p className="status">Loading…</p>}
            {data?.total === 0 && <p className="status">{filters.find(f => f.value === filter)!.empty}</p>}
            {data && (
                <>
                    <div className="cards">
                        {data.vacations.map(vacation => (
                            <VacationCard key={vacation.vacationId} vacation={vacation} actions={
                                <button
                                    className="like"
                                    aria-pressed={vacation.isLiked}
                                    aria-label={`Like ${vacation.destination}, ${vacation.likesCount} likes`}
                                    disabled={savingId === vacation.vacationId}
                                    onClick={() => toggleLike(vacation)}
                                >
                                    <span aria-hidden="true">{vacation.isLiked ? "♥" : "♡"}</span> Like {vacation.likesCount}
                                </button>
                            } />
                        ))}
                    </div>
                    <Pagination page={data.page} pages={data.pages} onChange={setPage} />
                </>
            )}
        </>
    );
}
