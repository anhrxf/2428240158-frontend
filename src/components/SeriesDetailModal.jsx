import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth'
import { IconArrowRight, IconBookmark, IconCheck, IconClose } from './Icons'

export default function SeriesDetailModal({ series, saved, onToggleSave, onClose }) {
  const { user } = useAuth()
  const [failedKey, setFailedKey] = useState(null)
  const imgFailed = Boolean(series?.key && failedKey === series.key)
  const watchlistTarget = user ? '/profil#daftar-pribadi' : '/tv-series?saved=1'

  useEffect(() => {
    if (!series) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [series, onClose])

  if (!series) return null

  return (
    <div
      className="detail-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="detail-modal">
        <button
          className="detail-modal-close"
          type="button"
          aria-label="Tutup detail serial"
          onClick={onClose}
        >
          <IconClose size={17} />
        </button>

        <div className="detail-modal-media">
          {!imgFailed ? (
            <img
              src={series.posterImage}
              alt={series.judul}
              onError={() => setFailedKey(series.key)}
            />
          ) : (
            <div className="poster-card-fallback">{series.index}</div>
          )}
        </div>

        <div className="detail-modal-body">
          <p className="eyebrow">
            {series.genre} · {series.tahunRilis}
          </p>
          <h2 id="detail-modal-title" className="detail-modal-title">
            {series.judul}
          </h2>
          <p className="detail-modal-tagline">{series.tagline}</p>
          <p className="detail-modal-sinopsis">{series.sinopsis}</p>

          <div className="detail-meta-grid">
            <div>
              <span>Studio</span>
              <strong>{series.studioNama}</strong>
            </div>
            <div>
              <span>Status</span>
              <strong>{series.status}</strong>
            </div>
            <div>
              <span>Jumlah Episode</span>
              <strong>{series.jumlahEpisode} episode</strong>
            </div>
            <div>
              <span>Asal Negara</span>
              <strong>{series.negara}</strong>
            </div>
          </div>

          <div className="detail-modal-actions">
            <Link
              className="button button-primary"
              to={`/tv-series?studio=${series.studioKode}`}
              onClick={onClose}
            >
              Lihat di katalog
              <IconArrowRight size={15} />
            </Link>
            <button
              className={`button ${saved ? 'button-saved' : 'button-quiet'}`}
              type="button"
              onClick={() => onToggleSave(series)}
            >
              {saved ? <IconCheck size={15} /> : <IconBookmark size={15} />}
              {saved ? 'Tersimpan di daftar' : 'Simpan ke daftar'}
            </button>
          </div>

          {saved && (
            <p className="detail-saved-hint">
              Serial ini tersimpan di Daftar Pribadi Anda.{' '}
              <Link to={watchlistTarget} onClick={onClose}>
                Buka Daftar Pribadi →
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
