/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { POSTER_BY_SLUG, toSlug } from './data/curated'
import { useCatalog } from './catalog'

const WATCHLIST_KEY = 'katalog_streaming_watchlist'
const WatchlistContext = createContext(null)

function readStoredWatchlist() {
  try {
    const raw = localStorage.getItem(WATCHLIST_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []

    // Migrate legacy slug-only string entries cleanly
    return parsed
      .map((entry) => {
        if (typeof entry === 'string') {
          return { slug: entry, judul: '', savedAt: Date.now() }
        }
        if (entry && typeof entry === 'object' && (entry.slug || entry._id || entry.judul)) {
          return {
            ...entry,
            slug: entry.slug || toSlug(entry.judul),
          }
        }
        return null
      })
      .filter(Boolean)
  } catch {
    return []
  }
}

function normalizeEntry(item) {
  const slug = item?.key || item?.slug || toSlug(item?.judul)
  const studioNama = item?.studioNama || item?.studioId?.nama || item?.studio?.nama || '—'
  const studioKode = item?.studioKode || item?.studioId?.kode || ''
  const negara = item?.negara || item?.studio?.negara || 'Indonesia'
  return {
    slug,
    _id: item?._id || null,
    judul: item?.judul || slug,
    status: item?.status || 'Tayang',
    tahunRilis: item?.tahunRilis || '',
    jumlahEpisode: item?.jumlahEpisode || '',
    studioNama,
    studioKode,
    negara,
    posterImage: item?.posterImage || POSTER_BY_SLUG[slug] || '',
    savedAt: item?.savedAt || Date.now(),
  }
}

export function WatchlistProvider({ children }) {
  const { liveSeries, curatedSeries, hasLiveData } = useCatalog()
  const [entries, setEntries] = useState(readStoredWatchlist)
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  const persist = useCallback((nextEntries) => {
    try {
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(nextEntries))
    } catch {
      // Storage unavailable; keep in-memory state.
    }
  }, [])

  const showToast = useCallback((payload) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    setToast({ ...payload, id: Date.now() })
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null)
    }, 3800)
  }, [])

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    setToast(null)
  }, [])

  useEffect(() => () => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
  }, [])

  // Hydrate & synchronize saved entries with live database metadata whenever catalog updates
  const items = useMemo(() => {
    const liveById = new Map()
    const liveBySlug = new Map()
    liveSeries.forEach((s) => {
      if (s._id) liveById.set(s._id, s)
      liveBySlug.set(toSlug(s.judul), s)
    })

    const curatedBySlug = new Map()
    curatedSeries.forEach((c) => curatedBySlug.set(c.key, c))

    return entries.map((entry) => {
      const liveMatch = (entry._id && liveById.get(entry._id)) || liveBySlug.get(entry.slug)
      const curatedMatch = curatedBySlug.get(entry.slug)

      if (liveMatch) {
        return {
          ...entry,
          _id: liveMatch._id,
          slug: toSlug(liveMatch.judul),
          judul: liveMatch.judul,
          status: liveMatch.status,
          tahunRilis: liveMatch.tahunRilis,
          jumlahEpisode: liveMatch.jumlahEpisode,
          studioNama: liveMatch.studioId?.nama || liveMatch.studio?.nama || entry.studioNama || '—',
          studioKode: liveMatch.studioId?.kode || entry.studioKode || '',
          negara: liveMatch.studio?.negara || entry.negara || 'Indonesia',
          posterImage: curatedMatch?.posterImage || POSTER_BY_SLUG[toSlug(liveMatch.judul)] || entry.posterImage || '',
          synced: true,
          missingInDb: false,
        }
      }

      if (curatedMatch) {
        return {
          ...entry,
          judul: curatedMatch.judul,
          status: curatedMatch.status,
          tahunRilis: curatedMatch.tahunRilis,
          jumlahEpisode: curatedMatch.jumlahEpisode,
          studioNama: curatedMatch.studioNama,
          studioKode: curatedMatch.studioKode,
          negara: curatedMatch.negara,
          posterImage: curatedMatch.posterImage,
          synced: Boolean(curatedMatch.synced),
          missingInDb: false,
        }
      }

      return {
        ...entry,
        synced: false,
        missingInDb: hasLiveData,
      }
    })
  }, [entries, liveSeries, curatedSeries, hasLiveData])

  const matchKey = useCallback((itemOrKey) => {
    if (typeof itemOrKey === 'string') return { id: null, slug: toSlug(itemOrKey) }
    return {
      id: itemOrKey?._id || null,
      slug: itemOrKey?.key || itemOrKey?.slug || toSlug(itemOrKey?.judul),
    }
  }, [])

  const has = useCallback(
    (itemOrKey) => {
      const { id, slug } = matchKey(itemOrKey)
      return entries.some(
        (entry) => (id && entry._id && entry._id === id) || (slug && entry.slug === slug),
      )
    },
    [entries, matchKey],
  )

  const toggle = useCallback(
    (item) => {
      const normalized = normalizeEntry(
        typeof item === 'string'
          ? { slug: toSlug(item), judul: item }
          : item,
      )
      const exists = entries.some(
        (entry) =>
          (normalized._id && entry._id && entry._id === normalized._id) ||
          entry.slug === normalized.slug,
      )
      const next = exists
        ? entries.filter(
            (entry) =>
              !(
                (normalized._id && entry._id && entry._id === normalized._id) ||
                entry.slug === normalized.slug
              ),
          )
        : [normalized, ...entries]

      setEntries(next)
      persist(next)

      showToast({
        type: exists ? 'removed' : 'added',
        title: normalized.judul,
        message: exists
          ? 'Dihapus dari Daftar Pribadi.'
          : 'Disimpan ke Daftar Pribadi.',
      })
    },
    [entries, persist, showToast],
  )

  const remove = useCallback(
    (itemOrKey) => {
      const { id, slug } = matchKey(itemOrKey)
      const target = entries.find(
        (entry) => (id && entry._id && entry._id === id) || entry.slug === slug,
      )
      const next = entries.filter(
        (entry) => !((id && entry._id && entry._id === id) || entry.slug === slug),
      )
      setEntries(next)
      persist(next)
      if (target) {
        showToast({
          type: 'removed',
          title: target.judul || slug,
          message: 'Dihapus dari Daftar Pribadi.',
        })
      }
    },
    [entries, matchKey, persist, showToast],
  )

  const clear = useCallback(() => {
    setEntries([])
    persist([])
    showToast({
      type: 'removed',
      title: 'Daftar Pribadi',
      message: 'Semua serial tersimpan telah dibersihkan.',
    })
  }, [persist, showToast])

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      has,
      toggle,
      remove,
      clear,
      toast,
      dismissToast,
    }),
    [items, has, toggle, remove, clear, toast, dismissToast],
  )

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>
}

export function useWatchlist() {
  const context = useContext(WatchlistContext)
  if (!context) throw new Error('useWatchlist harus digunakan di dalam WatchlistProvider')
  return context
}
