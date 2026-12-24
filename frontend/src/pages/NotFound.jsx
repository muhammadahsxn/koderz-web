import { Link } from "react-router-dom";
import { useTitle } from "../hooks/useTitle.js";

// Shown for every address that is not in App.jsx
export default function NotFound() {
    useTitle("Page not found");
    return (
        <div className="auth-page" style={{ minHeight: "100vh" }}>
            <main className="shell auth-shell">
                <section className="card tone-css profile-card">
                    <h1>We can't find that page</h1>
                    <p>The link may be old, or the address has a typo.</p>
                    <Link to="/" className="btn btn-primary">Go to the home page</Link>
                </section>
            </main>
        </div>
    );
}
