import { useRef, useState } from "react";
import { api } from "../lib/api.js";
import { formatDate } from "../lib/format.js";
import { preparePicture } from "../lib/picture.js";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "./Avatar.jsx";

// The left card of the profile page: picture, role and join date
export default function PictureCard() {
    const { profile, setProfile } = useAuth();
    const picker = useRef(null); // the hidden file box
    const [status, setStatus] = useState({ text: "", isError: false });
    const [busy, setBusy] = useState(false);

    // Upload and remove work the same way; only "send" (the request) is different
    async function changePicture(busyText, send) {
        setBusy(true);
        setStatus({ text: busyText, isError: false });
        try {
            const { profile: newProfile, message } = await send();
            setProfile(newProfile); // the side bar shows the new picture too
            setStatus({ text: message, isError: false });
        } catch (error) {
            setStatus({ text: error.message, isError: true });
        }
        setBusy(false);
    }

    // Runs when a file is chosen
    function handleFile(event) {
        const file = event.target.files[0];
        event.target.value = ""; // so the same file can be chosen again
        if (!file) return;
        changePicture("Uploading...", async () =>
            api("/profile/avatar", { method: "PUT", body: await preparePicture(file) }));
    }

    return (
        <section className="card tone-css profile-card">
            <div><Avatar profile={profile} /></div>
            <div className="card-actions">
                {/* Our nice button clicks the hidden file box */}
                <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => picker.current.click()}>Upload picture</button>
                {profile.avatar_url && (
                    <button type="button" className="btn btn-outline btn-sm" disabled={busy}
                        onClick={() => changePicture("Removing...", () => api("/profile/avatar", { method: "DELETE" }))}>Remove</button>
                )}
            </div>
            <input ref={picker} type="file" accept="image/*" aria-label="Choose a profile picture" hidden onChange={handleFile} />
            <p className={`form-status ${status.isError ? "is-error" : "is-success"}`} role="status">{status.text}</p>
            <div><span className={`tag ${profile.role === "admin" ? "tag-admin" : ""}`}>{profile.role}</span></div>
            <p>{profile.created_at && `Member since ${formatDate(profile.created_at)}`}</p>
        </section>
    );
}
