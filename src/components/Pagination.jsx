export default function Pagination({ page, totalPages, total, onChange }) {
  if (!totalPages) return <p className="muted pagination-summary">Belum ada data.</p>
  return (
    <div className="pagination-bar">
      <span className="muted">{total} data · Halaman {page} dari {totalPages}</span>
      <div className="pagination-actions">
        <button className="button button-quiet" type="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>Sebelumnya</button>
        <span className="page-number numeric">{page}</span>
        <button className="button button-quiet" type="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Berikutnya</button>
      </div>
    </div>
  )
}
