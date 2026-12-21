/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api } from './api'
import { CURATED_SERIES, DEFAULT_STUDIOS, toSlug } from './data/curated'

const CatalogContext = createContext(null)

/**
 * Normalizes a live backend serial object merged with curated artwork metadata if available.
 */
function enrichCuratedWithLive(liveSeries) {
  const bySlug = new Map()
  liveSeries.forEach((item) => {
    bySlug.set(toSlug(item.judul), item)
  })

  return CURATED_SERIES.map((curated) => {
    const match = bySlug.get(curated.key)
    if (!match) return { ...curated, _id: null, synced: false }
    return {
      ...curated,
      _id: match._id,
      judul: match.judul,
      status: match.status,
      tahunRilis: match.tahunRilis,
      jumlahEpisode: match.jumlahEpisode,
      studioNama: match.studioId?.nama || match.studio?.nama || curated.studioNama,
      studioKode: match.studioId?.kode || curated.studioKode,
      negara: match.studio?.negara || curated.negara,
      synced: true,
    }
  })
}

export function CatalogProvider({ children }) {
  const [liveSeries, setLiveSeries] = useState([])
  const [totalSeries, setTotalSeries] = useState(0)
  const [liveStudios, setLiveStudios] = useState([])
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const reqIdRef = useRef(0)

  const refreshCatalog = useCallback(async () => {
    const currentId = ++reqIdRef.current
    setLoading(true)
    try {
      const [seriesRes, studiosRes] = await Promise.all([
        api('/tv-series?limit=50&page=1&sort=-createdAt'),
        api('/studios'),
      ])
      if (currentId !== reqIdRef.current) return
      const rows = Array.isArray(seriesRes?.data) ? seriesRes.data : []
      setLiveSeries(rows)
      setTotalSeries(Number(seriesRes?.total ?? rows.length))
      setLiveStudios(Array.isArray(studiosRes) ? studiosRes : [])
      setLoaded(true)
    } catch {
      // Keep last known / fallback data silently; CRUD pages display their own ErrorBox.
    } finally {
      if (currentId === reqIdRef.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    Promise.resolve().then(() => {
      if (!cancelled) refreshCatalog()
    })
    return () => {
      cancelled = true
    }
  }, [refreshCatalog])

  const curatedSeries = useMemo(
    () => (loaded && liveSeries.length > 0 ? enrichCuratedWithLive(liveSeries) : CURATED_SERIES),
    [loaded, liveSeries],
  )

  const studios = useMemo(() => {
    if (liveStudios.length === 0) return DEFAULT_STUDIOS
    return liveStudios.map((studio) => {
      const matching = liveSeries.filter(
        (s) =>
          (s.studioId?._id && s.studioId._id === studio._id) ||
          (s.studioId?.kode && s.studioId.kode === studio.kode) ||
          toSlug(s.studio?.nama) === toSlug(studio.nama),
      )
      return {
        ...studio,
        jumlahSerial: matching.length,
        tayangCount: matching.filter((s) => s.status === 'Tayang').length,
        tamatCount: matching.filter((s) => s.status === 'Tamat').length,
      }
    })
  }, [liveStudios, liveSeries])

  const studioCountById = useMemo(() => {
    const map = {}
    studios.forEach((s) => {
      if (s._id) map[s._id] = s.jumlahSerial ?? 0
      if (s.kode) map[s.kode] = s.jumlahSerial ?? 0
    })
    return map
  }, [studios])

  const value = useMemo(
    () => ({
      liveSeries,
      totalSeries: loaded ? totalSeries : 25,
      hasLiveData: loaded,
      liveStudios,
      studios,
      curatedSeries,
      studioCountById,
      loading,
      refreshCatalog,
    }),
    [liveSeries, totalSeries, loaded, liveStudios, studios, curatedSeries, studioCountById, loading, refreshCatalog],
  )

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export function useCatalog() {
  const context = useContext(CatalogContext)
  if (!context) throw new Error('useCatalog harus digunakan di dalam CatalogProvider')
  return context
}
