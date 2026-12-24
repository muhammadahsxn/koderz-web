// Checks that the login, signup and password pages share

// A simple email shape: text @ text . text (no spaces)
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Gives back what is wrong with a password, or "" when it is fine
export function checkPassword(password) {
    if (password.length < 8) return "Password must be at least 8 characters.";
    // It needs at least one letter and at least one number
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        return "Password must contain at least one letter and one number.";
    }
    return "";
}
