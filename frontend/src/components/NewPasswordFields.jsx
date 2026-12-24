import { checkPassword } from "../lib/password.js";

// The two password boxes with a live hint. Used by Signup and ResetPassword.
// The page keeps the values (state) and gives them to us as props
export default function NewPasswordFields({ label, password, setPassword, confirm, setConfirm }) {
    const problem = checkPassword(password);     // "" when the password is good
    const isOk = password !== "" && !problem;    // something is typed and nothing is wrong

    // Which hint to show: nothing typed yet, a problem, or all good
    let hint = "At least 8 characters, with a letter and a number.";
    if (password) hint = problem || "Strong enough ✓";

    return (
        <>
            <label htmlFor="password">{label}</label>
            {/* value + onChange = the box always shows our state (a "controlled input") */}
            <input type="password" id="password" placeholder="Create a password" autoComplete="new-password"
                value={password} onChange={e => setPassword(e.target.value)} />
            <p className={`field-hint ${isOk ? "is-ok" : ""}`}>{hint}</p>

            <label htmlFor="confirmPassword">Confirm {label.toLowerCase()}</label>
            <input type="password" id="confirmPassword" placeholder="Repeat your password" autoComplete="new-password"
                value={confirm} onChange={e => setConfirm(e.target.value)} />
        </>
    );
}
