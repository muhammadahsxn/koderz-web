import { Link } from "react-router-dom";

// The frame of the login, signup and password pages: logo, title, the form (children), a message
// and the three coloured cards on the right. "message" looks like { text, isError }
export default function AuthCard({ title, intro, message, footer, children }) {
    return (
        // minHeight makes the page as high as the screen, so the card sits in the middle
        <div className="auth-page" style={{ minHeight: "100vh" }}>
            <div className="shell auth-shell">
                <main className="auth-card">
                    <Link to="/" className="logo">Koderz</Link>

                    <div className="auth-body">
                        <h1>{title}</h1>
                        <p>{intro}</p>

                        {/* children = whatever the page puts between <AuthCard> and </AuthCard> */}
                        {children}

                        {/* Red for an error, green for good news */}
                        <p className={`form-status ${message.isError ? "is-error" : "is-success"}`} role="status">{message.text}</p>
                        <p className="auth-switch">{footer}</p>
                    </div>
                </main>

                {/* Decoration only, so screen readers skip it (aria-hidden) */}
                <aside className="auth-side" aria-hidden="true">
                    <div className="card tone-html"><div className="card-top">HTML</div><h2>Give every page a solid structure</h2></div>
                    <div className="card tone-css"><div className="card-top">CSS</div><h2>Make it look the way you imagined</h2></div>
                    <div className="card tone-javascript"><div className="card-top">JavaScript</div><h2>Bring it to life with code</h2></div>
                </aside>
            </div>
        </div>
    );
}
