import { lazy, Suspense } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { Header } from "./components/Header";
import { About } from "./pages/About";
import { AddVacation } from "./pages/AddVacation";
import { Admin } from "./pages/Admin";
import { Ask } from "./pages/Ask";
import { EditVacation } from "./pages/EditVacation";
import { Login } from "./pages/Login";
import { Recommendation } from "./pages/Recommendation";
import { Register } from "./pages/Register";
import { Vacations } from "./pages/Vacations";
import type { User } from "./types";

// The chart library is large, so it is loaded only for the report page
const Report = lazy(() => import("./pages/Report"));

const homeOf = (user: User | null) => !user ? "/login" : user.role === "admin" ? "/admin" : "/vacations";

/** Lets only the given roles in. Guests go to the login page, other users to their own home page. */
function Allow({ roles }: { roles: User["role"][] }) {
    const { user } = useAuth();
    return user && roles.includes(user.role) ? <Outlet /> : <Navigate to={homeOf(user)} replace />;
}

function GuestsOnly() {
    const { user } = useAuth();
    return user ? <Navigate to={homeOf(user)} replace /> : <Outlet />;
}

export function App() {
    const { user } = useAuth();
    return (
        <>
            <Header />
            <main>
                <Suspense fallback={<p className="status">Loading…</p>}>
                    <Routes>
                        <Route path="/about" element={<About />} />
                        <Route element={<GuestsOnly />}>
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                        </Route>
                        <Route element={<Allow roles={["user"]} />}>
                            <Route path="/vacations" element={<Vacations />} />
                        </Route>
                        <Route element={<Allow roles={["user", "admin"]} />}>
                            <Route path="/recommendation" element={<Recommendation />} />
                            <Route path="/ask" element={<Ask />} />
                        </Route>
                        <Route element={<Allow roles={["admin"]} />}>
                            <Route path="/admin" element={<Admin />} />
                            <Route path="/admin/add" element={<AddVacation />} />
                            <Route path="/admin/edit/:id" element={<EditVacation />} />
                            <Route path="/admin/report" element={<Report />} />
                        </Route>
                        <Route path="*" element={<Navigate to={homeOf(user)} replace />} />
                    </Routes>
                </Suspense>
            </main>
        </>
    );
}
