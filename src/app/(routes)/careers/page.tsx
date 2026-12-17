import React from "react";

type Position = {
    id: string;
    title: string;
    location: string;
    team: string;
    remote?: boolean;
};

const positions: Position[] = [
    { id: "1", title: "Frontend Engineer", location: "GMT-5 to GMT+3", team: "Product", remote: false },
    { id: "2", title: "Backend Engineer", location: "Hybrid — New York, NY", team: "Platform" },
    { id: "3", title: "Designer", location: "Remote", team: "Design", remote: false },
];

export default function CareersPage(): JSX.Element {
    return (
        <main style={styles.page}>
            <header style={styles.header}>
                <h1 style={styles.title}>Careers</h1>
                <p style={styles.subtitle}>
                    Join our team — we`re building a simple, fast product that helps people get things done.
                </p>
            </header>

            <section style={styles.list}>
                {positions.map((p) => (
                    <article key={p.id} style={styles.card}>
                        <div>
                            <h2 style={styles.jobTitle}>{p.title}</h2>
                            <div style={styles.meta}>
                                <span>{p.team}</span>
                                <span style={styles.dot}>•</span>
                                <span>{p.location}</span>
                                {p.remote ? <span style={styles.remoteTag}>Remote</span> : null}
                            </div>
                        </div>
                        <div style={styles.actions}>
                            <a
                                href={`mailto:jobs@example.com?subject=Application for ${encodeURIComponent(p.title)}`}
                                style={styles.applyButton}
                            >
                                Apply
                            </a>
                            <a href={`#${p.id}`} style={styles.viewLink}>
                                View
                            </a>
                        </div>
                    </article>
                ))}
            </section>

            <footer style={styles.footer}>
                <p style={{ margin: 0 }}>
                    Don`t see a role that fits? Email us at{" "}
                    <a href="mailto:jobs@example.com">jobs@example.com</a>.
                </p>
            </footer>
        </main>
    );
}

const styles: { [k: string]: React.CSSProperties } = {
    page: {
        maxWidth: 880,
        margin: "48px auto",
        padding: "0 20px",
        fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
        color: "#0f172a",
    },
    header: {
        marginBottom: 28,
    },
    title: {
        margin: 0,
        fontSize: 36,
        lineHeight: 1.1,
    },
    subtitle: {
        marginTop: 8,
        color: "#475569",
    },
    list: {
        display: "grid",
        gap: 12,
    },
    card: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "16px",
        borderRadius: 8,
        border: "1px solid #e6eef8",
        background: "#fff",
        boxShadow: "0 1px 2px rgba(15,23,42,0.03)",
    },
    jobTitle: {
        margin: 0,
        fontSize: 18,
    },
    meta: {
        marginTop: 6,
        color: "#64748b",
        fontSize: 13,
        display: "flex",
        alignItems: "center",
        gap: 8,
    },
    dot: {
        opacity: 0.6,
    },
    remoteTag: {
        marginLeft: 8,
        background: "#e6f7ff",
        color: "#0369a1",
        padding: "2px 6px",
        borderRadius: 999,
        fontSize: 12,
    },
    actions: {
        display: "flex",
        gap: 8,
        alignItems: "center",
    },
    applyButton: {
        display: "inline-block",
        padding: "8px 12px",
        background: "#0ea5a4",
        color: "white",
        borderRadius: 6,
        textDecoration: "none",
        fontWeight: 600,
        fontSize: 14,
    },
    viewLink: {
        color: "#2563eb",
        textDecoration: "none",
        fontSize: 14,
    },
    footer: {
        marginTop: 28,
        color: "#64748b",
        fontSize: 14,
    },
};