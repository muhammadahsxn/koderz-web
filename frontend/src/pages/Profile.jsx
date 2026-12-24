import { useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useTitle } from "../hooks/useTitle.js";
import Loading from "../components/Loading.jsx";
import PictureCard from "../components/PictureCard.jsx";

// My own profile: picture, name and email
export default function Profile() {
    useTitle("My profile");
    const { profile } = useAuth();
    if (!profile) return <Loading cards={2} />; // still loading

    return (
        <main className="main">
            <div className="page-head"><h1>My profile</h1></div>
            <div className="profile-grid">
                <PictureCard />
                <NameForm />
            </div>
        </main>
    );
}

// The right side: change your name
function NameForm() {
    const { profile, setProfile, logout } = useAuth();
    const [name, setName] = useState(profile.full_name || ""); // start with the saved name
    const [status, setStatus] = useState({ text: "", isError: false });
    const [busy, setBusy] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault(); // stop the browser's own form reload
        const fullName = name.trim();
        // The backend checks the same rule again
        if (fullName.length < 2 || fullName.length > 100) {
            return setStatus({ text: "Full name must be between 2 and 100 characters.", isError: true });
        }

        setBusy(true);
        try {
            const { profile: newProfile, message } = await api("/profile/me", { method: "PUT", body: { full_name: fullName } });
            setProfile(newProfile); // every page now uses the new name
            setStatus({ text: message, isError: false });
        } catch (error) {
            setStatus({ text: error.message, isError: true });
        }
        setBusy(false);
    }

    return (
        <section className="panel">
            <form className="form-grid" onSubmit={handleSubmit} noValidate>
                <label htmlFor="fullName">Full name</label>
                <input id="fullName" type="text" maxLength="100" autoComplete="name"
                    value={name} onChange={e => setName(e.target.value)} />

                {/* The email can be seen but not changed */}
                <label htmlFor="email">Email address</label>
                <input id="email" type="email" value={profile.email || ""} disabled />

                <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving..." : "Save changes"}</button>
            </form>
            <p className={`form-status ${status.isError ? "is-error" : "is-success"}`} role="status">{status.text}</p>

            {/* Only on phones, where the side bar has no room for this button.
                After logging out, RequireLogin opens the login page */}
            <button type="button" className="btn btn-outline mobile-only" onClick={logout}>Log out</button>
        </section>
    );
}
