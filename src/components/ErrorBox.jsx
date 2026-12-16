export default function ErrorBox({ error, className = '' }) {
  if (!error) return null
  const detail = error.detail
  const messages = Array.isArray(detail)
    ? detail
    : detail && typeof detail === 'object'
      ? Object.values(detail).flatMap((value) => Array.isArray(value) ? value : [value])
      : detail ? [detail] : []

  return (
    <div className={`error-box ${className}`} role="alert">
      <strong>{error.message || 'Terjadi kesalahan'}</strong>
      {messages.length > 0 && (
        <ul>{messages.map((item, index) => <li key={`${index}-${String(item)}`}>{String(item)}</li>)}</ul>
      )}
    </div>
  )
}
