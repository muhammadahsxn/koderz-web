// Every Supabase answer looks like { data, error }. This gives back data or throws the error
function unwrap({ data, error }) {
    if (error) throw error; // database complained: stop here
    return data;            // otherwise hand back the result
}

// True when a table doesn't exist (an SQL file was never run)
function isMissingTable(error) {
    // Both codes mean "table not found": the first is from Supabase, the second from Postgres
    return error?.code === "PGRST205" || error?.code === "42P01";
}

// Share both helpers
module.exports = { unwrap, isMissingTable };
