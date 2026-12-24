import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";

// The frame around every page of the app: the side bar on the left, the page next to it
export default function Layout() {
    const { pathname } = useLocation(); // the current address

    return (
        // Two pages have their own layout rules in the CSS, so they get an extra class
        <div className={pathname === "/playground" ? "playground-page" : undefined}>
            <div className={pathname === "/dashboard" ? "shell has-rail" : "shell"}>
                <Sidebar />
                {/* Outlet = the place where the router puts the current page */}
                <Outlet />
            </div>
        </div>
    );
}
