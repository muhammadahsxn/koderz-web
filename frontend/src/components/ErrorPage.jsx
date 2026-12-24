// Shown instead of a page when its data could not be loaded.
// "children" is optional extra content, like a link back
export default function ErrorPage({ message, children }) {
    return (
        <main className="main">
            <div className="alert alert-error">{message}</div>
            {children}
        </main>
    );
}
