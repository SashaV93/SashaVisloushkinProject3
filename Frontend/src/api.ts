import axios from "axios";
import type { ReportRow, Session, Vacation, VacationFilter, VacationsPage } from "./types";

const storageKey = "session";

export function loadSession(): Session | null {
    try {
        return JSON.parse(localStorage.getItem(storageKey) ?? "null");
    }
    catch {
        return null;
    }
}

export function saveSession(session: Session | null): void {
    if (session) localStorage.setItem(storageKey, JSON.stringify(session));
    else localStorage.removeItem(storageKey);
}

const http = axios.create({ baseURL: "/api" });

http.interceptors.request.use(request => {
    const token = loadSession()?.token;
    if (token) request.headers.set("Authorization", `Bearer ${token}`);
    return request;
});

/** Calls the handler when the server says that the login is no longer valid. Returns a cleanup function. */
export function onSessionEnd(handler: () => void): () => void {
    const id = http.interceptors.response.use(undefined, error => {
        if (error.response?.status === 401 && loadSession()) handler();
        return Promise.reject(error);
    });
    return () => http.interceptors.response.eject(id);
}

export function getErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        return error.response?.data?.message ?? "The server is not available. Please try again later";
    }
    return "Something went wrong. Please try again";
}

export const imageUrl = (imageName: string) => `/api/images/${imageName}`;

export interface LoginFields { email: string; password: string }
export interface RegisterFields extends LoginFields { firstName: string; lastName: string }

export const api = {
    login: async (fields: LoginFields) => (await http.post<Session>("/auth/login", fields)).data,
    register: async (fields: RegisterFields) => (await http.post<Session>("/auth/register", fields)).data,

    getVacations: async (page: number, filter: VacationFilter) =>
        (await http.get<VacationsPage>("/vacations", { params: { page, filter } })).data,
    getVacation: async (id: number) => (await http.get<Vacation>(`/vacations/${id}`)).data,
    addVacation: (data: FormData) => http.post("/vacations", data),
    updateVacation: (id: number, data: FormData) => http.put(`/vacations/${id}`, data),
    deleteVacation: (id: number) => http.delete(`/vacations/${id}`),
    setLike: (id: number, liked: boolean) =>
        liked ? http.post(`/vacations/${id}/like`) : http.delete(`/vacations/${id}/like`),

    getReport: async () => (await http.get<ReportRow[]>("/reports/likes")).data,
    getReportCsv: async () => (await http.get<Blob>("/reports/likes/csv", { responseType: "blob" })).data,

    recommend: async (destination: string) =>
        (await http.post<{ answer: string }>("/ai/recommendation", { destination })).data.answer,
    ask: async (question: string) => (await http.post<{ answer: string }>("/ai/ask", { question })).data.answer
};
