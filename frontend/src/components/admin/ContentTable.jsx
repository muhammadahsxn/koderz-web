import { Link } from "react-router-dom";

// The table of one admin tab, with an Edit and a Delete button in each row
export default function ContentTable({ kind, items, onEdit, onDelete }) {
    if (!items.length) return <p className="muted">Nothing here yet. Add a {kind.one} with the form.</p>;

    return (
        <div className="table-wrap">
            <table className="data-table">
                <thead><tr>{kind.columns.map(([title]) => <th key={title}>{title}</th>)}<th /></tr></thead>
                <tbody>
                    {items.map(item => (
                        <tr key={item.id}>
                            {/* getText is the small function from the description */}
                            {kind.columns.map(([title, getText]) => (
                                <td key={title}>
                                    {/* The title links to the page that students see, in a new tab */}
                                    {kind.preview && (title === "Title" || title === "Name")
                                        ? <Link to={kind.preview(item)} target="_blank">{getText(item)}</Link>
                                        : getText(item)}
                                </td>
                            ))}
                            <td className="actions">
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => onEdit(item)}>Edit</button>{" "}
                                <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(item)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
