import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase.js";
import { EMAIL_PATTERN } from "../lib/password.js";
import { useTitle } from "../hooks/useTitle.js";
import AuthCard from "../components/AuthCard.jsx";

export default function ForgotPassword() {
    useTitle("Forgot password");
    const location = useLocation();
    // Start with the email that was typed on the login page, if there is one
    const [email, setEmail] = useState(location.state?.email || "");
    const [message, setMessage] = useState({ text: "", isError: false });
    const [busy, setBusy] = useState(false);   // true while the email is being sent
    const [sent, setSent] = useState(false);   // true after the first email
    const [seconds, setSeconds] = useState(0); // time left before another email is allowed

    // Count down: one second after every change, take 1 off, until it is 0
    useEffect(() => {
        if (seconds === 0) return;
        const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
        return () => clearTimeout(timer); // cleanup when the page is closed
    }, [seconds]);

    async function handleSubmit(event) {
        event.preventDefault(); // stop the browser's own form reload
        if (!EMAIL_PATTERN.test(email.trim())) return setMessage({ text: "Please enter a valid email address.", isError: true });

        setBusy(true);
        // Supabase sends the email. redirectTo = the page that the link opens
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: `${window.location.origin}/reset-password`
        });
        setBusy(false);

        if (error) {
            // 429 means "too many requests"
            return setMessage({
                text: error.status === 429
                    ? "Too many emails were sent. Please wait a while and try again."
                    : "The email could not be sent. Please try again later.",
                isError: true
            });
        }
        // The same message whether or not the account exists, so nobody can test emails here
        setMessage({ text: "If that email has an account, a reset link is on its way. Check your spam folder too.", isError: false });
        setSent(true);
        setSeconds(60); // Supabase allows one email per minute
    }

    // The text on the button depends on what is happening
    let buttonText = sent ? "Send again" : "Send reset link";
    if (busy) buttonText = "Sending...";
    else if (seconds > 0) buttonText = `Send again in ${seconds}s`;

    return (
        <AuthCard title="Forgot your password?" intro="Enter your email and we'll send you a link to choose a new one."
            message={message} footer={<>Remembered it? <Link to="/login">Log in</Link></>}>
            <form className="form-grid" onSubmit={handleSubmit} noValidate>
                <label htmlFor="email">Email address</label>
                <input type="email" id="email" placeholder="you@example.com" autoComplete="email"
                    value={email} onChange={e => setEmail(e.target.value)} />
                <button type="submit" className="btn btn-primary btn-block" disabled={busy || seconds > 0}>{buttonText}</button>
            </form>
        </AuthCard>
    );
}
