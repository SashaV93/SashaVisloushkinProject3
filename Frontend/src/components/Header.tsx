import { NavLink } from "react-router-dom";
import { useAuth } from "../AuthContext";

const guestLinks = [["/login", "Login"], ["/register", "Register"]];
const userLinks = [["/vacations", "Vacations"], ["/recommendation", "AI Recommendation"], ["/ask", "Ask a Question"]];
const adminLinks = [
    ["/admin", "Vacations"], ["/admin/add", "Add Vacation"], ["/admin/report", "Report"],
    ["/recommendation", "AI Recommendation"], ["/ask", "Ask a Question"]
];

export function Header() {
    const { user, logout } = useAuth();
    const links = !user ? guestLinks : user.role === "admin" ? adminLinks : userLinks;
    return (
        <header className="header">
            <span className="brand"><img src="/icon.svg" alt="" /> Vacations</span>
            <nav aria-label="Main">
                {[...links, ["/about", "About"]].map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}
            </nav>
            {user && (
                <div className="account">
                    <span>{user.firstName} {user.lastName}</span>
                    <button className="button small" onClick={logout}>Logout</button>
                </div>
            )}
        </header>
    );
}
