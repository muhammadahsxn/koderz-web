import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase.js";
import { checkPassword } from "../lib/password.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useTitle } from "../hooks/useTitle.js";
import AuthCard from "../components/AuthCard.jsx";
import NewPasswordFields from "../components/NewPasswordFields.jsx";

// People come here from the link in the "forgot password" email. That link also logs them in
export default function ResetPassword() {
    useTitle("New password");
    const navigate = useNavigate();
    const { user, loading } = useAuth();
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [message, setMessage] = useState({ text: "", isError: false });
    const [busy, setBusy] = useState(false);
    // Did they really come from the email? lib/supabase.js remembered that for us
    const [fromEmail] = useState(() => sessionStorage.getItem("koderz-recovery") === "1");

    const linkWorks = user && fromEmail; // logged in by the link

    async function handleSubmit(event) {
        event.preventDefault(); // stop the browser's own form reload
        const problem = checkPassword(password);
        if (problem) return setMessage({ text: problem, isError: true });
        if (password !== confirm) return setMessage({ text: "Passwords do not match.", isError: true });

        setBusy(true);
        const { error } = await supabase.auth.updateUser({ password }); // save the new password
        if (error) {
            setBusy(false);
            return setMessage({ text: error.message, isError: true });
        }

        sessionStorage.removeItem("koderz-recovery"); // the link is used up
        // Log out every other device, in case someone else knew the old password
        await supabase.auth.signOut({ scope: "others" });
        setMessage({ text: "Password changed! Taking you to your dashboard...", isError: false });
        setTimeout(() => navigate("/dashboard"), 1000); // wait 1 second, so the message can be read
    }

    // The line under the title
    let intro = "This link is not valid or has expired. Reset links work once, for a short time.";
    if (loading) intro = "Checking your link...";
    else if (linkWorks) intro = `For ${user.email}`;

    return (
        <AuthCard title="Choose a new password" intro={intro} message={message}
            footer={<>Back to <Link to="/login">Log in</Link></>}>
            {/* A && B  ->  show B only when A is true */}
            {linkWorks && (
                <form className="form-grid" onSubmit={handleSubmit} noValidate>
                    <NewPasswordFields label="New password" password={password} setPassword={setPassword}
                        confirm={confirm} setConfirm={setConfirm} />
                    <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                        {busy ? "Saving..." : "Save new password"}
                    </button>
                </form>
            )}
            {!loading && !linkWorks && <Link to="/forgot-password" className="btn btn-primary btn-block">Send a new link</Link>}
        </AuthCard>
    );
}
