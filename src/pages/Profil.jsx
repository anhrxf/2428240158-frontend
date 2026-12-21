import { Link } from 'react-router'
import { useCatalog } from '../catalog'
import { useWatchlist } from '../watchlist'
import { useApi } from '../useApi'
import ErrorBox from '../components/ErrorBox'
import { IconArrowUpRight, IconBookmark, IconFilm, IconLayers } from '../components/Icons'

function ProfileDetails() {
  const { data, loading, error, reload } = useApi('/auth/me')
  const { totalSeries, studios } = useCatalog()
  const watchlist = useWatchlist()

  return (
    <section className="page profile-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">AKUN ANDA</p>
          <h1>
            Profil <span className="serif-italic">Anda.</span>
          </h1>
          <p className="page-description">Informasi sesi aktif, ringkasan katalog, dan Daftar Pribadi tersimpan Anda.</p>
        </div>
      </div>

      <ErrorBox error={error} />

      <section className="panel profile-card">
        {loading ? (
          <p className="empty-state">Memuat profil...</p>
        ) : data ? (
          <>
            <div className="avatar">{data.username?.slice(0, 1).toUpperCase()}</div>
            <div className="profile-data">
              <div>
                <span>Username</span>
                <strong>{data.username}</strong>
              </div>
              <div>
                <span>Role</span>
                <strong className={`role-badge role-${data.role}`} style={{ width: 'fit-content' }}>
                  {data.role}
                </strong>
              </div>
              <div>
                <span>Berlaku sampai</span>
                <strong>{new Date(data.berlakuSampai).toLocaleString('id-ID')}</strong>
              </div>
              <div>
                <span>NPM</span>
                <strong>2428240158</strong>
              </div>
            </div>
            <button className="button button-quiet" type="button" onClick={reload}>
              Muat ulang
            </button>
          </>
        ) : null}
      </section>

      <div className="profile-summary-grid">
        <Link className="panel summary-stat-card" to="/tv-series">
          <span className="feature-icon" aria-hidden="true">
            <IconFilm size={18} />
          </span>
          <div>
            <span>Total Serial Katalog</span>
            <strong>{totalSeries}</strong>
          </div>
          <IconArrowUpRight size={15} className="summary-stat-arrow" />
        </Link>

        <Link className="panel summary-stat-card" to="/studios">
          <span className="feature-icon" aria-hidden="true">
            <IconLayers size={18} />
          </span>
          <div>
            <span>Studio Terdaftar</span>
            <strong>{studios.length}</strong>
          </div>
          <IconArrowUpRight size={15} className="summary-stat-arrow" />
        </Link>

        <a className="panel summary-stat-card" href="#daftar-pribadi">
          <span className="feature-icon" aria-hidden="true">
            <IconBookmark size={18} filled={watchlist.count > 0} />
          </span>
          <div>
            <span>Daftar Pribadi</span>
            <strong>{watchlist.count}</strong>
          </div>
          <IconArrowUpRight size={15} className="summary-stat-arrow" />
        </a>
      </div>

      <section id="daftar-pribadi" className="panel watchlist-panel">
        <div className="panel-heading">
          <div>
            <h2>Daftar Pribadi</h2>
            <p className="muted">
              {watchlist.count > 0
                ? `${watchlist.count} serial tersimpan dari Beranda dan Katalog.`
                : 'Simpan serial favorit Anda agar mudah ditemukan kembali.'}
            </p>
          </div>
          {watchlist.count > 0 && (
            <button
              className="button button-quiet button-small"
              type="button"
              onClick={watchlist.clear}
            >
              Bersihkan semua
            </button>
          )}
        </div>

        {watchlist.items.length === 0 ? (
          <div className="empty-state">
            <p style={{ marginBottom: 16 }}>
              Daftar pribadi Anda masih kosong.
            </p>
            <div style={{ display: 'inline-flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
              <Link className="button button-primary button-small" to="/">
                Jelajahi Beranda
              </Link>
              <Link className="button button-quiet button-small" to="/tv-series">
                Buka Serial Streaming
              </Link>
            </div>
          </div>
        ) : (
          <div className="watchlist-grid">
            {watchlist.items.map((item) => (
              <article key={item._id || item.slug} className="watchlist-item">
                <div className="watchlist-thumb">
                  {item.posterImage ? (
                    <img src={item.posterImage} alt={item.judul} />
                  ) : (
                    <span>{item.judul?.slice(0, 1).toUpperCase()}</span>
                  )}
                </div>
                <div className="watchlist-info">
                  <div className="watchlist-info-top">
                    <h3>{item.judul}</h3>
                    <span className={`status-pill ${item.status === 'Tayang' ? 'status-live' : 'status-ended'}`}>
                      {item.status}
                    </span>
                  </div>
                  <p className="muted">
                    {item.studioNama}
                    {item.tahunRilis ? ` · ${item.tahunRilis}` : ''}
                    {item.jumlahEpisode ? ` · ${item.jumlahEpisode} episode` : ''}
                  </p>
                  <div className="watchlist-item-actions">
                    <Link
                      className="table-inline-link"
                      to={item.studioKode ? `/tv-series?studio=${item.studioKode}` : '/tv-series'}
                    >
                      Lihat di katalog
                      <IconArrowUpRight size={13} />
                    </Link>
                    <button
                      className="button button-danger button-small"
                      type="button"
                      onClick={() => watchlist.remove(item)}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  )
}

export default function Profil() {
  return <ProfileDetails />
}
