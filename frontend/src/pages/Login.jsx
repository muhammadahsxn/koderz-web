import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom"; // useNavigate = change page from code
import { supabase } from "../lib/supabase.js";
import { EMAIL_PATTERN } from "../lib/password.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useTitle } from "../hooks/useTitle.js";
import AuthCard from "../components/AuthCard.jsx";

export default function Login() {
    useTitle("Log in");
    const navigate = useNavigate();
    const { user } = useAuth();
    const [email, setEmail] = useState("");       // what is typed in the email box
    const [password, setPassword] = useState(""); // what is typed in the password box
    const [message, setMessage] = useState({ text: "", isError: false }); // the message under the form
    const [busy, setBusy] = useState(false);      // true while waiting for Supabase

    // Someone who is already logged in does not need this page
    if (user) return <Navigate to="/dashboard" replace />;

    async function handleSubmit(event) {
        event.preventDefault(); // stop the browser's own form reload
        // Check the form first, so we don't ask Supabase for nothing
        if (!EMAIL_PATTERN.test(email.trim())) return setMessage({ text: "Please enter a valid email address.", isError: true });
        if (!password) return setMessage({ text: "Please enter your password.", isError: true });

        setBusy(true);
        // Supabase checks the password. We never store passwords ourselves
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        setBusy(false);
        if (error) return setMessage({ text: error.message, isError: true });
        navigate("/dashboard"); // success: go to the dashboard page
    }

    return (
        <AuthCard title="Welcome back" intro="Log in to pick up where you left off." message={message}
            footer={<>New to Koderz? <Link to="/signup">Create an account</Link></>}>
            <form className="form-grid" onSubmit={handleSubmit} noValidate>
                <label htmlFor="email">Email address</label>
                {/* value + onChange = the box always shows our state (a "controlled input") */}
                <input type="email" id="email" placeholder="you@example.com" autoComplete="email"
                    value={email} onChange={e => setEmail(e.target.value)} />

                <div className="label-row">
                    <label htmlFor="password">Password</label>
                    {/* state carries the typed email to the next page */}
                    <Link to="/forgot-password" state={{ email: email.trim() }}>Forgot password?</Link>
                </div>
                <input type="password" id="password" placeholder="Enter your password" autoComplete="current-password"
                    value={password} onChange={e => setPassword(e.target.value)} />

                {/* disabled stops a second click while we wait */}
                <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                    {busy ? "Logging in..." : "Log in"}
                </button>
            </form>
        </AuthCard>
    );
}
