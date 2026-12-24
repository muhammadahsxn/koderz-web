import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Icon from "./Icon.jsx";
import Avatar from "./Avatar.jsx";

// The menu for people who are logged in: [address, text, icon]
const MEMBER_LINKS = [
    ["/dashboard", "Dashboard", "home"],
    ["/courses", "Courses", "courses"],
    ["/play", "Beeline game", "play"],
    ["/challenges", "Challenges", "challenges"],
    ["/playground", "Playground", "playground"],
    ["/quizzes", "Quizzes", "quizzes"]
];

// The menu for visitors
const GUEST_LINKS = [
    ["/", "Home", "home"],
    ["/play", "Beeline game", "play"],
    ["/challenges", "Challenges", "challenges"],
    ["/playground", "Playground", "playground"]
];

// These pages have no button of their own, so they light up another one
const PARENT_PAGE = { lessons: "courses", certificate: "dashboard" };

// One round button of the menu. "children" is the icon or picture inside it
function SideLink({ to, label, children }) {
    const section = useLocation().pathname.split("/")[1]; // "/courses/3" -> "courses"
    const active = `/${PARENT_PAGE[section] ?? section}` === to; // is this the page we are on?

    return (
        <Link to={to} className={`side-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined} aria-label={label}>
            {children}
            <span className="side-label">{label}</span>
        </Link>
    );
}

export default function Sidebar() {
    const { user, profile, loading, logout } = useAuth();
    const navigate = useNavigate(); // lets us change the page from code

    // We do not know yet who is here: show an empty bar for a moment
    if (loading) return <nav className="sidebar" aria-label="Main" />;

    // Pick the right menu, and add Admin only for admins
    let links = user ? MEMBER_LINKS : GUEST_LINKS;
    if (profile?.role === "admin") links = [...links, ["/admin", "Admin", "admin"]];

    // Log out first, then go to the login page
    async function handleLogout() {
        await logout();
        navigate("/login");
    }

    return (
        <nav className="sidebar" aria-label="Main">
            <Link to={user ? "/dashboard" : "/"} className="logo-mark" aria-label="Koderz home">K</Link>

            {/* map() turns every item of the list into one button. key helps React tell them apart */}
            <div className="side-links">
                {links.map(([to, label, icon]) => (
                    <SideLink key={to} to={to} label={label}><Icon name={icon} /></SideLink>
                ))}
            </div>

            {/* The bottom: log out + profile, or log in + sign up */}
            <div className="side-account">
                {user ? (
                    <>
                        <button type="button" className="side-link side-logout" aria-label="Log out" onClick={handleLogout}>
                            <Icon name="logout" /><span className="side-label">Log out</span>
                        </button>
                        <SideLink to="/profile" label="My profile"><Avatar profile={profile || { email: user.email }} /></SideLink>
                    </>
                ) : (
                    <>
                        <SideLink to="/login" label="Log in"><Icon name="login" /></SideLink>
                        <SideLink to="/signup" label="Sign up"><Icon name="signup" /></SideLink>
                    </>
                )}
            </div>
        </nav>
    );
}
