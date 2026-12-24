interface Props {
    page: number;
    pages: number;
    onChange: (page: number) => void;
}

export function Pagination({ page, pages, onChange }: Props) {
    if (pages < 2) return null;

    // The first page, the last page, and the pages around the current one
    const visible = Array.from({ length: pages }, (_, i) => i + 1)
        .filter(p => p === 1 || p === pages || Math.abs(p - page) <= 1);

    return (
        <nav className="pagination" aria-label="Pages">
            <button onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Previous page">‹</button>
            {visible.map((p, i) => (
                <span key={p}>
                    {i > 0 && p - visible[i - 1] > 1 && <span className="gap">…</span>}
                    <button onClick={() => onChange(p)} aria-current={p === page ? "page" : undefined}>{p}</button>
                </span>
            ))}
            <button onClick={() => onChange(page + 1)} disabled={page === pages} aria-label="Next page">›</button>
        </nav>
    );
}
