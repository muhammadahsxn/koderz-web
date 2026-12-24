import { useState } from "react";
import { useTitle } from "../hooks/useTitle.js";
import { CONTENT } from "../lib/adminContent.js";
import Overview from "../components/admin/Overview.jsx";
import Users from "../components/admin/Users.jsx";
import ContentTab from "../components/admin/ContentTab.jsx";

// The buttons at the top: [name in the code, text on the button]
const TABS = [
    ["overview", "Overview"], ["users", "Users"], ["lessons", "Lessons"], ["exercises", "Quiz questions"],
    ["challenges", "Challenges"], ["game-levels", "Game levels"], ["templates", "Templates"]
];

// The admin page. RequireAdmin (see App.jsx) hides it from students, but the real protection
// is on the server: every /api/admin address checks the role
export default function Admin() {
    useTitle("Admin");
    const [tab, setTab] = useState("overview"); // the open tab

    return (
        <main className="main">
            <div className="page-head">
                <div>
                    <h1>Admin</h1>
                    <p>Manage everything students learn from, and see who has signed up.</p>
                </div>
            </div>

            <div className="pills" role="group" aria-label="Admin sections">
                {TABS.map(([key, text]) => (
                    <button type="button" key={key} className={`pill tab ${tab === key ? "active" : ""}`} onClick={() => setTab(key)}>{text}</button>
                ))}
            </div>

            {tab === "overview" && <Overview />}
            {tab === "users" && <Users />}
            {/* The other five tabs are the same component with a different description.
                key: another tab starts with a fresh form */}
            {CONTENT[tab] && <ContentTab key={tab} kind={CONTENT[tab]} />}
        </main>
    );
}
