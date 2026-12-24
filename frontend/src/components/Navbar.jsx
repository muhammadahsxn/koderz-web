import { Link } from "react-router-dom"; // a link that does not reload the page
import { useAuth } from "../context/AuthContext.jsx";

// The menu at the top of the home page. (Inside the app, Sidebar.jsx is the menu)
export default function Navbar() {
    const { user } = useAuth(); // null when nobody is logged in

    return (
        // className replaces class, because "class" is a reserved word in JavaScript
        <header className="landing-header">
            <Link to="/" className="logo">Koderz</Link>

            <nav className="landing-nav" aria-label="Main">
                <Link to="/playground" className="text-link nav-playground">Playground</Link>

                {/* condition ? A : B  -> members see Dashboard, visitors see Log in and Sign up */}
                {user ? (
                    <Link to="/dashboard" className="btn btn-primary btn-sm">Dashboard</Link>
                ) : (
                    <span>
                        <Link to="/login" className="text-link">Log in</Link>
                        <Link to="/signup" className="btn btn-primary btn-sm">Sign up</Link>
                    </span>
                )}
            </nav>
        </header>
    );
}
