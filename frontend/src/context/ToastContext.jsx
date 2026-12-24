import { createContext, useCallback, useContext, useRef, useState } from "react";

// A context is a box any component can read from, without passing props down every level
const ToastContext = createContext(null);

// Wraps the whole app and shows one short message at the bottom of the screen
export function ToastProvider({ children }) {
    const [toast, setToast] = useState({ text: "", isError: false, visible: false }); // what the message shows
    const timer = useRef(null); // remembers the timer, so a new message can cancel the old one

    // useCallback keeps the same function between redraws, so effects that use it do not run again
    const showToast = useCallback((text, isError = false) => {
        setToast({ text, isError, visible: true });
        clearTimeout(timer.current);
        // Hide it again after 3.5 seconds (keep the text, only change "visible")
        timer.current = setTimeout(() => setToast(old => ({ ...old, visible: false })), 3500);
    }, []);

    return (
        // Everything inside can now call showToast
        <ToastContext.Provider value={showToast}>
            {children}
            {/* The CSS class "show" slides the message in; the other class picks the colour */}
            <div role="status" className={`toast ${toast.visible ? "show" : ""} ${toast.isError ? "toast-error" : "toast-success"}`}>
                {toast.text}
            </div>
        </ToastContext.Provider>
    );
}

// Short helper so pages write: const showToast = useToast();
// (The next line only tells the code checker that this file may also share a function)
// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
