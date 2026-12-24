import { createClient } from "@supabase/supabase-js"; // Supabase's browser library

// Public address and public (publishable) key of your Supabase project. Safe in the browser.
const URL = "https://zzxqmmhfugdqsnrgxvtd.supabase.co";
const KEY = "sb_publishable_JP6hSCQqKGbJDeZIaBox_g_ZWQ8q3aS";

// The link in a "reset password" email comes back with type=recovery after the # in the address.
// Supabase removes that part soon, so we remember it now for this browser tab
const linkDetails = new URLSearchParams(window.location.hash.slice(1)); // slice(1) cuts off the #
if (linkDetails.get("type") === "recovery") {
    sessionStorage.setItem("koderz-recovery", "1");
    // If the link opened another page, change the address to the reset page (before React starts)
    window.history.replaceState(null, "", `/reset-password${window.location.hash}`);
} else if (linkDetails.has("error")) {
    sessionStorage.removeItem("koderz-recovery"); // the link was old or already used
}

// One shared client for the whole app
export const supabase = createClient(URL, KEY);
