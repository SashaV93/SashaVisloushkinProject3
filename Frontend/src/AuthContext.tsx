import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { loadSession, onSessionEnd, saveSession } from "./api";
import type { Session, User } from "./types";

interface AuthContextValue {
    user: User | null;
    startSession: (session: Session) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(() => loadSession()?.user ?? null);

    function startSession(session: Session) {
        saveSession(session);
        setUser(session.user);
    }

    function logout() {
        saveSession(null);
        setUser(null);
    }

    useEffect(() => onSessionEnd(logout), []);

    return <AuthContext value={{ user, startSession, logout }}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
    const value = useContext(AuthContext);
    if (!value) throw new Error("useAuth must be used inside AuthProvider");
    return value;
}
