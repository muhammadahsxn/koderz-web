import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { supabase } from "../lib/supabase.js";
import { EMAIL_PATTERN, checkPassword } from "../lib/password.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useTitle } from "../hooks/useTitle.js";
import AuthCard from "../components/AuthCard.jsx";
import NewPasswordFields from "../components/NewPasswordFields.jsx";

export default function Signup() {
    useTitle("Create account");
    const { user } = useAuth();
    // One state for each box of the form
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [message, setMessage] = useState({ text: "", isError: false }); // the message under the form
    const [busy, setBusy] = useState(false); // true while waiting for Supabase

    // Logged in (also right after a successful signup): go to the dashboard
    if (user) return <Navigate to="/dashboard" replace />;

    // Gives back the first thing that is wrong with the form, or ""
    function findProblem() {
        if (fullName.trim().length < 2) return "Please enter your full name.";
        if (!EMAIL_PATTERN.test(email.trim())) return "Please enter a valid email address.";
        if (checkPassword(password)) return checkPassword(password);
        if (password !== confirm) return "Passwords do not match.";
        return "";
    }

    async function handleSubmit(event) {
        event.preventDefault(); // stop the browser's own form reload
        const problem = findProblem();
        if (problem) return setMessage({ text: problem, isError: true });

        setBusy(true);
        // Supabase makes the account. The name goes along as extra data for our profiles table
        const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: { data: { full_name: fullName.trim() } }
        });
        setBusy(false);

        if (error) return setMessage({ text: error.message, isError: true });
        // No session yet means that Supabase first wants the email address confirmed
        if (!data.session) {
            setMessage({ text: "Account created! Check your email to confirm your address, then log in.", isError: false });
            // Empty the form
            setFullName(""); setEmail(""); setPassword(""); setConfirm("");
        }
    }

    return (
        <AuthCard title="Create your account" intro="It's free, and your progress is saved as you learn." message={message}
            footer={<>Already have an account? <Link to="/login">Log in</Link></>}>
            <form className="form-grid" onSubmit={handleSubmit} noValidate>
                <label htmlFor="fullName">Full name</label>
                <input type="text" id="fullName" placeholder="Enter your name" autoComplete="name" maxLength="100"
                    value={fullName} onChange={e => setFullName(e.target.value)} />

                <label htmlFor="email">Email address</label>
                <input type="email" id="email" placeholder="you@example.com" autoComplete="email"
                    value={email} onChange={e => setEmail(e.target.value)} />

                {/* The two password boxes are a component, because ResetPassword needs them too */}
                <NewPasswordFields label="Password" password={password} setPassword={setPassword}
                    confirm={confirm} setConfirm={setConfirm} />

                <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                    {busy ? "Creating account..." : "Create account"}
                </button>
            </form>
        </AuthCard>
    );
}
