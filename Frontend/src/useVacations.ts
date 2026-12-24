import { useCallback, useEffect, useRef, useState } from "react";
import { api, getErrorMessage } from "./api";
import type { VacationFilter, VacationsPage } from "./types";

/** Loads one page of vacations, and loads it again on demand. */
export function useVacations(filter: VacationFilter) {
    const [page, setPage] = useState(1);
    const [data, setData] = useState<VacationsPage | null>(null);
    const [error, setError] = useState("");
    const lastRequest = useRef(0);

    const reload = useCallback(async () => {
        const request = ++lastRequest.current;
        try {
            const result = await api.getVacations(page, filter);
            if (request !== lastRequest.current) return;    // A newer request has already started
            setData(result);
            setPage(result.page);
            setError("");
        }
        catch (err) {
            if (request === lastRequest.current) setError(getErrorMessage(err));
        }
    }, [page, filter]);

    useEffect(() => { void reload(); }, [reload]);

    function changePage(newPage: number) {
        setPage(newPage);
        window.scrollTo({ top: 0 });
    }

    return { data, error, setError, reload, setPage: changePage };
}
