import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loading from "./Loading.jsx";

// A guard: the admin page opens only for admins.
// This only hides the page. The real protection is requireAdmin in the backend
export default function RequireAdmin() {
    const { profile } = useAuth();

    if (!profile) return <Loading />;                  // the profile (with the role) is still loading
    if (profile.role === "admin") return <Outlet />;   // an admin: show the page

    // Everyone else sees this message
    return (
        <main className="main">
            <section className="panel empty-state">
                <h1>Admins only</h1>
                <p>Only an administrator account can open this page.</p>
                <Link className="btn btn-primary" to="/dashboard">Back to dashboard</Link>
            </section>
        </main>
    );
}
