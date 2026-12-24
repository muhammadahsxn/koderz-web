import { supabase } from "./supabase.js";

// The ONE function every page uses to talk to our backend.
// path looks like "/courses". Vite forwards /api to the backend (see the proxy in vite.config.js)
export async function api(path, { method = "GET", body } = {}) {
    // Get the logged-in user's token from Supabase
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;

    const isFile = body instanceof Blob; // a Blob is a file (the profile picture)

    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`; // the backend reads this to know who we are
    // Tell the backend what we send: a picture, or JSON
    if (body !== undefined) headers["Content-Type"] = isFile ? body.type : "application/json";

    let response;
    try {
        response = await fetch(`/api${path}`, {
            method,
            headers,
            // A file (or nothing) is sent as it is; an object is turned into JSON text
            body: body === undefined || isFile ? body : JSON.stringify(body),
        });
    } catch {
        // fetch only fails like this when there is no connection
        throw new Error("Cannot reach the Koderz server. Is the backend running?");
    }

    const payload = await response.json().catch(() => ({})); // read the reply, {} if it is empty

    // 401 = "log in first": the session is too old. Logging out makes RequireLogin open the login page
    if (response.status === 401) await supabase.auth.signOut();

    // Any status outside 200-299 becomes a normal JavaScript error with the backend's message
    if (!response.ok) {
        const error = new Error(payload.message || `Request failed (${response.status}).`);
        error.status = response.status; // keep the number too, for code that needs it
        throw error;
    }
    return payload;
}
