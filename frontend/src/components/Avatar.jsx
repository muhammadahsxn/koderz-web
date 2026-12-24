import { useState } from "react";

// The round profile picture, or the first letter of the name when there is no picture
export default function Avatar({ profile }) {
    const [brokenUrl, setBrokenUrl] = useState(""); // a picture address that failed to load

    const letter = (profile.full_name || profile.email || "?").charAt(0).toUpperCase();
    const url = profile.avatar_url;

    return (
        <span className="avatar">
            {/* onError runs when the picture can't be loaded; then we show the letter */}
            {url && url !== brokenUrl
                ? <img src={url} alt="" onError={() => setBrokenUrl(url)} />
                : letter}
        </span>
    );
}
