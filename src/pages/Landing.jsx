import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth'
import { useCatalog } from '../catalog'
import { useWatchlist } from '../watchlist'
import {
  prefersReducedMotion,
  useCountUp,
  useReveal,
} from '../hooks/useMotion'
import SeriesDetailModal from '../components/SeriesDetailModal'
import {
  IconArrowDown,
  IconArrowRight,
  IconArrowUpRight,
  IconBookmark,
  IconChevronLeft,
  IconChevronRight,
  IconLayers,
  IconPause,
  IconPlay,
  IconSliders,
  IconSparkle,
} from '../components/Icons'

const MONOGRAM_BY_CODE = {
  LK: 'lk.',
  CV: 'cv /',
  NP: 'N / P',
}

function PosterCard({ item, saved, onSelect, delay }) {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <article
      className="poster-card reveal is-visible"
      style={{ '--reveal-delay': `${delay}ms` }}
    >
      <button
        className="poster-card-trigger"
        type="button"
        onClick={() => onSelect(item)}
        aria-label={`Lihat detail ${item.judul}`}
      >
        {!imgFailed ? (
          <img
            className="poster-card-img"
            src={item.posterImage}
            alt={item.judul}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="poster-card-fallback" aria-hidden="true">
            {item.index}
          </div>
        )}
        <div className="poster-card-scrim" aria-hidden="true" />
        <div className="poster-card-sheen" aria-hidden="true" />

        <div className="poster-top-bar">
          <span className="poster-index">{item.index}</span>
          <span
            className={`poster-status-pill ${item.status === 'Tayang' ? 'is-live' : ''}`}
          >
            {saved ? (
              <>
                <IconBookmark size={11} filled />
                <span>{item.status}</span>
              </>
            ) : (
              item.status
            )}
          </span>
        </div>

        <div className="poster-bottom-content">
          <div>
            <p className="poster-genre">{item.genre}</p>
            <h3 className="poster-serif-title">{item.judul}</h3>
          </div>
          <span className="circle-arrow-btn" aria-hidden="true">
            <IconArrowUpRight size={16} />
          </span>
        </div>
      </button>

      <div className="poster-meta-block">
        <div className="poster-meta-top">
          <strong>{item.judul}</strong>
          <span>{item.tahunRilis}</span>
        </div>
        <span className="poster-studio">{item.studioNama}</span>
        <div className="poster-meta-footer">
          <span>
            {item.genre} · {item.jumlahEpisode} episode
          </span>
          <button
            className="poster-detail-btn"
            type="button"
            onClick={() => onSelect(item)}
          >
            Detail
            <IconArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </article>
  )
}

export default function Landing() {
  const { user } = useAuth()
  const { curatedSeries, studios: rawStudios, totalSeries, hasLiveData } = useCatalog()
  const watchlist = useWatchlist()
  const watchlistTarget = user ? '/profil#daftar-pribadi' : '/tv-series?saved=1'

  const heroRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(() => prefersReducedMotion())
  const [hoveredSpotlight, setHoveredSpotlight] = useState(false)
  const [selectedKey, setSelectedKey] = useState(null)
  const [failedHeroIds, setFailedHeroIds] = useState({})
  const [editorialImgFailed, setEditorialImgFailed] = useState(false)

  const [studioRef, studioVisible] = useReveal(0.15)
  const [curatedRef, curatedVisible] = useReveal(0.1)
  const [editorialRef, editorialVisible] = useReveal(0.12)
  const [ctaRef, ctaVisible] = useReveal(0.15)

  const animatedTotal = useCountUp(totalSeries, 950)

  const studios = useMemo(
    () =>
      rawStudios.slice(0, 6).map((studio) => ({
        ...studio,
        monogram:
          studio.monogram ||
          MONOGRAM_BY_CODE[studio.kode] ||
          `${String(studio.kode || '').toLowerCase()}.`,
      })),
    [rawStudios],
  )

  const safeIndex = activeIndex % curatedSeries.length
  const activeSlide = curatedSeries[safeIndex]
  const selectedSeries = useMemo(
    () => curatedSeries.find((item) => item.key === selectedKey) || null,
    [curatedSeries, selectedKey],
  )
  const isAutoPaused = paused || hoveredSpotlight || Boolean(selectedSeries)

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % curatedSeries.length)
  }, [curatedSeries.length])

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + curatedSeries.length) % curatedSeries.length)
  }, [curatedSeries.length])

  useEffect(() => {
    if (isAutoPaused || prefersReducedMotion()) return undefined
    const timer = window.setInterval(nextSlide, 6500)
    return () => window.clearInterval(timer)
  }, [isAutoPaused, nextSlide])

  const handleHeroMove = (event) => {
    const node = heroRef.current
    if (!node || prefersReducedMotion()) return
    const rect = node.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    node.style.setProperty('--mx', `${x.toFixed(1)}%`)
    node.style.setProperty('--my', `${y.toFixed(1)}%`)
  }

  const scrollToCurated = () => {
    document.getElementById('kurasi-pilihan')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      {/* ==================== FULL-BLEED CINEMATIC HERO ==================== */}
      <section
        className="hero"
        ref={heroRef}
        onMouseMove={handleHeroMove}
        aria-label="Sorotan utama Katalog Streaming"
      >
        <div className="hero-media" aria-hidden="true">
          {curatedSeries.map((item, index) => {
            const isFailed = Boolean(failedHeroIds[item.key])
            return (
              <div
                key={item.key}
                className={`hero-slide-bg ${index === safeIndex ? 'is-active' : ''} ${isFailed ? 'is-fallback' : ''}`}
              >
                {!isFailed && (
                  <img
                    src={item.heroImage}
                    alt=""
                    onError={() =>
                      setFailedHeroIds((prev) => ({ ...prev, [item.key]: true }))
                    }
                  />
                )}
              </div>
            )
          })}
        </div>

        <div className="hero-scrim" aria-hidden="true" />
        <div className="hero-grain" aria-hidden="true" />
        <div className="hero-pointer-glow" aria-hidden="true" />

        <div className="hero-watermark" aria-hidden="true">
          {activeSlide.watermark}
        </div>

        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow-pill">
              <span className="eyebrow-dot" aria-hidden="true" />
              KISAH LUAR BIASA, TANPA BATAS
            </p>
            <h1 className="hero-title">
              Setiap episode.
              <br />
              Sebuah <span className="hero-title-accent">dunia baru.</span>
            </h1>
            <p className="hero-subtitle">
              Temukan kisah yang tinggal lebih lama.
              <br />
              Jelajahi serial pilihan dari studio terbaik Nusantara.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/tv-series">
                Jelajahi serial
                <IconArrowRight size={17} />
              </Link>
              <button
                className="button button-glass"
                type="button"
                onClick={scrollToCurated}
              >
                Temukan pilihan kami
                <IconArrowDown size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="hero-lower">
          <div className="hero-stats">
            <div className="hero-stat-item">
              <span className="hero-stat-icon" aria-hidden="true">
                <IconSparkle size={17} />
              </span>
              <p>
                Dipilih dengan perspektif.
                <br />
                <strong>Dinikmati dengan rasa.</strong>
              </p>
            </div>
            <div className="hero-stat-divider" aria-hidden="true" />
            <div className="hero-stat-item">
              <p>
                <span className="hero-stat-count">{animatedTotal}</span>{' '}
                <span>kisah.</span>
                <br />
                Tak terhitung perspektif.
              </p>
            </div>
            {watchlist.count > 0 && (
              <>
                <div className="hero-stat-divider" aria-hidden="true" />
                <Link className="hero-stat-link" to={watchlistTarget}>
                  <p>
                    <span className="hero-stat-count">{watchlist.count}</span>{' '}
                    <span>tersimpan.</span>
                    <br />
                    Lihat daftar pribadi →
                  </p>
                </Link>
              </>
            )}
          </div>

          {/* Interactive Spotlight Carousel Controller */}
          <div
            className="spotlight-widget"
            onMouseEnter={() => setHoveredSpotlight(true)}
            onMouseLeave={() => setHoveredSpotlight(false)}
            onFocusCapture={() => setHoveredSpotlight(true)}
            onBlurCapture={() => setHoveredSpotlight(false)}
            aria-roledescription="carousel"
            aria-label="Sorotan serial pilihan"
          >
            <div className="spotlight-row">
              <span className="spotlight-index">
                <strong>{activeSlide.index}</strong> / 0{curatedSeries.length}
              </span>
              <div className="spotlight-meta">
                <p className="spotlight-eyebrow">
                  SOROTAN SERIAL · {activeSlide.tahunRilis}
                </p>
                <h2 className="spotlight-title">{activeSlide.judul}</h2>
                <p className="spotlight-sub">
                  {activeSlide.genre} · {activeSlide.jumlahEpisode} episode ·{' '}
                  {activeSlide.studioNama}
                </p>
              </div>
              <button
                className="circle-arrow-btn"
                type="button"
                aria-label={`Buka detail ${activeSlide.judul}`}
                onClick={() => setSelectedKey(activeSlide.key)}
              >
                <IconArrowUpRight size={17} />
              </button>
            </div>

            <div className="spotlight-controls">
              <div className="spotlight-progress" aria-hidden="true">
                <div
                  key={`${activeSlide.key}-${paused}`}
                  className={`spotlight-progress-fill ${isAutoPaused ? 'is-paused' : ''}`}
                />
              </div>
              <button
                className="spotlight-icon-btn"
                type="button"
                aria-label="Sorotan sebelumnya"
                onClick={prevSlide}
              >
                <IconChevronLeft size={14} />
              </button>
              <button
                className="spotlight-icon-btn"
                type="button"
                aria-label={paused ? 'Putar otomatis sorotan' : 'Jeda otomatis sorotan'}
                onClick={() => setPaused((prev) => !prev)}
              >
                {paused ? <IconPlay size={12} /> : <IconPause size={12} />}
              </button>
              <button
                className="spotlight-icon-btn"
                type="button"
                aria-label="Sorotan berikutnya"
                onClick={nextSlide}
              >
                <IconChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        <div className="hero-bottom-bar">
          <span>KATALOG STREAMING — NPM 2428240158</span>
          <button className="scroll-cue" type="button" onClick={scrollToCurated}>
            GULIR UNTUK MENJELAJAH
            <IconArrowDown size={14} />
          </button>
        </div>
      </section>

      {/* ==================== STUDIO PARTNER STRIP ==================== */}
      <section
        className={`studio-strip reveal ${studioVisible ? 'is-visible' : ''}`}
        ref={studioRef}
        aria-label="Studio mitra"
      >
        <div className="studio-strip-inner">
          <span className="studio-strip-label">RUMAH BAGI CERITA HEBAT</span>
          <div className="studio-logos">
            {studios.map((studio) => (
              <Link
                key={studio.kode}
                className="studio-logo-item"
                to={`/tv-series?studio=${studio.kode}`}
                title={`Jelajahi serial dari ${studio.nama}`}
              >
                <span className="studio-monogram">{studio.monogram}</span>
                <span className="studio-name">
                  {studio.nama}
                  {hasLiveData && typeof studio.jumlahSerial === 'number' && (
                    <small className="studio-count-sub"> ({studio.jumlahSerial})</small>
                  )}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== CURATED SELECTION GRID ==================== */}
      <section
        id="kurasi-pilihan"
        className={`curated-section reveal ${curatedVisible ? 'is-visible' : ''}`}
        ref={curatedRef}
      >
        <div className="section-container">
          <div className="section-header-row">
            <div>
              <p className="eyebrow">KURASI PILIHAN</p>
              <h2 className="section-title">
                Kisah yang layak <span className="serif-italic">Anda temukan.</span>
              </h2>
            </div>
            <Link className="inline-arrow-link" to="/tv-series">
              Lihat semua serial
              <IconArrowUpRight size={15} />
            </Link>
          </div>

          <div className="poster-grid">
            {curatedSeries.map((item, idx) => (
              <PosterCard
                key={item.key}
                item={item}
                delay={idx * 80}
                saved={watchlist.has(item)}
                onSelect={(selected) => setSelectedKey(selected.key)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ==================== AMBIENT MARQUEE TICKER ==================== */}
      <div className="marquee-strip" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} style={{ display: 'inline-flex', gap: '44px' }}>
              <span className="marquee-item">
                Layar Kita <span className="serif-italic">drama &amp; rasa</span>
              </span>
              <span className="marquee-item">
                Cahaya Visual <span className="serif-italic">cakrawala baru</span>
              </span>
              <span className="marquee-item">
                Nusantara Pictures <span className="serif-italic">sinema kepulauan</span>
              </span>
              <span className="marquee-item">
                {totalSeries} Serial Terkurasi <span className="serif-italic">tanpa batas</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ==================== EDITORIAL SPLIT SECTION ==================== */}
      <section
        className={`editorial-section reveal ${editorialVisible ? 'is-visible' : ''}`}
        ref={editorialRef}
      >
        <div className="editorial-grid">
          <div className="editorial-visual">
            {!editorialImgFailed ? (
              <img
                src="/images/poster-langit-biru.jpg"
                alt="Langit Biru — Cahaya Visual"
                loading="lazy"
                onError={() => setEditorialImgFailed(true)}
              />
            ) : (
              <div className="poster-card-fallback" aria-hidden="true">
                03
              </div>
            )}
            <div className="editorial-visual-scrim" aria-hidden="true" />
            <div className="editorial-visual-copy">
              <p className="eyebrow" style={{ marginBottom: 0 }}>
                ADA DUNIA DI LUAR KEBIASAAN.
              </p>
              <h3>
                Berani memilih
                <span className="serif-italic">cerita berbeda.</span>
              </h3>
              <div className="editorial-visual-credit">
                LANGIT BIRU / CAHAYA VISUAL
              </div>
            </div>
          </div>

          <div className="editorial-copy">
            <p className="eyebrow">BUKAN SEKADAR KATALOG</p>
            <h2 className="section-title">
              Selera Anda.
              <br />
              <span className="serif-italic">Penemuan berikutnya.</span>
            </h2>
            <p className="editorial-desc">
              Cerita terbaik bukan selalu yang paling ramai. Kami membantu Anda
              menemukan serial yang benar-benar terasa dekat.
            </p>

            <div className="feature-list">
              <Link className="feature-row feature-row-link" to="/tv-series">
                <span className="feature-icon" aria-hidden="true">
                  <IconSliders size={18} />
                </span>
                <div>
                  <strong>Temukan dengan mudah</strong>
                  <p>Jelajahi berdasarkan status, studio, dan tahun.</p>
                </div>
              </Link>

              <Link className="feature-row feature-row-link" to="/studios">
                <span className="feature-icon" aria-hidden="true">
                  <IconLayers size={18} />
                </span>
                <div>
                  <strong>Kenali di balik cerita</strong>
                  <p>Temukan studio dan perspektif di setiap serial.</p>
                </div>
              </Link>

              <Link className="feature-row feature-row-link" to={watchlistTarget}>
                <span className="feature-icon" aria-hidden="true">
                  <IconBookmark size={18} filled={watchlist.count > 0} />
                </span>
                <div>
                  <strong>Rangkai daftar pribadi</strong>
                  <p>
                    {watchlist.count > 0
                      ? `${watchlist.count} kisah telah tersimpan — klik untuk melihat Daftar Pribadi Anda.`
                      : 'Simpan kisah yang ingin Anda jelajahi berikutnya.'}
                  </p>
                </div>
              </Link>
            </div>

            <Link className="inline-arrow-link" to="/tv-series">
              Mulai perjalanan Anda
              <IconArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ==================== CLOSING CTA BAND ==================== */}
      <section
        className={`cta-band reveal ${ctaVisible ? 'is-visible' : ''}`}
        ref={ctaRef}
      >
        <div className="cta-band-inner">
          <div>
            <p className="eyebrow">CERITA BERIKUTNYA MENANTI</p>
            <h2 className="cta-title">
              Temukan kisah.
              <span className="serif-italic">Temukan diri Anda.</span>
            </h2>
          </div>
          <Link className="button button-primary" to="/tv-series">
            Jelajahi katalog
            <IconArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      <SeriesDetailModal
        series={selectedSeries}
        saved={selectedSeries ? watchlist.has(selectedSeries) : false}
        onToggleSave={watchlist.toggle}
        onClose={() => setSelectedKey(null)}
      />
    </>
  )
}
