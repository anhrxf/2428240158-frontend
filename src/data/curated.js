export function toSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const POSTER_BY_SLUG = {
  'pahlawan-samudera': '/images/poster-pahlawan-samudera.jpg',
  'sang-pemimpi': '/images/poster-sang-pemimpi.jpg',
  'langit-biru': '/images/poster-langit-biru.jpg',
  'misteri-gunung-api': '/images/poster-misteri-gunung-api.jpg',
}

// Curated featured series metadata matching seed.js & Nano Banana artworks.
export const CURATED_SERIES = [
  {
    index: '01',
    key: 'pahlawan-samudera',
    judul: 'Pahlawan Samudera',
    genre: 'Petualangan',
    status: 'Tayang',
    tahunRilis: 2026,
    jumlahEpisode: 12,
    studioNama: 'Nusantara Pictures',
    studioKode: 'NP',
    negara: 'Indonesia',
    heroImage: '/images/hero-pahlawan-samudera.jpg',
    posterImage: '/images/poster-pahlawan-samudera.jpg',
    tagline: 'Kisah tentang keberanian menatap badai di tepian Nusantara.',
    sinopsis:
      'Ketika arus gelap mengancam kepulauan terluar, seorang penjaga laut muda kembali ke tanah kelahirannya. Di antara ombak tinggi dan rahasia lama yang terkubur di karang vulkanik, ia harus memilih antara menyelamatkan masa lalu atau masa depan samudera.',
    watermark: 'PAHLAWAN\nSAMUDERA',
  },
  {
    index: '02',
    key: 'sang-pemimpi',
    judul: 'Sang Pemimpi',
    genre: 'Drama',
    status: 'Tamat',
    tahunRilis: 2021,
    jumlahEpisode: 14,
    studioNama: 'Layar Kita',
    studioKode: 'LK',
    negara: 'Indonesia',
    heroImage: '/images/poster-sang-pemimpi.jpg',
    posterImage: '/images/poster-sang-pemimpi.jpg',
    tagline: 'Setiap rintik hujan menyimpan harapan yang belum sempat terucap.',
    sinopsis:
      'Berlatar kota pelabuhan yang hangat dan selalu diguyur hujan, seorang arsitek muda merajut kembali impiannya di balik jendela kayu tua. Serial drama intim tentang kehilangan, persahabatan, dan keberanian memulai dari awal.',
    watermark: 'SANG\nPEMIMPI',
  },
  {
    index: '03',
    key: 'langit-biru',
    judul: 'Langit Biru',
    genre: 'Petualangan',
    status: 'Tayang',
    tahunRilis: 2022,
    jumlahEpisode: 24,
    studioNama: 'Cahaya Visual',
    studioKode: 'CV',
    negara: 'Indonesia',
    heroImage: '/images/poster-langit-biru.jpg',
    posterImage: '/images/poster-langit-biru.jpg',
    tagline: 'Ada dunia di luar kebiasaan, menunggu di atas lautan awan.',
    sinopsis:
      'Perjalanan lintas pegunungan vulkanik Nusantara membawa dua sahabat menemukan sudut-sudut negeri yang jarang tersentuh kamera. Dengan sinematografi fajar yang puitis, setiap episode membuka perspektif baru tentang pulang.',
    watermark: 'LANGIT\nBIRU',
  },
  {
    index: '04',
    key: 'misteri-gunung-api',
    judul: 'Misteri Gunung Api',
    genre: 'Misteri',
    status: 'Tayang',
    tahunRilis: 2026,
    jumlahEpisode: 20,
    studioNama: 'Nusantara Pictures',
    studioKode: 'NP',
    negara: 'Indonesia',
    heroImage: '/images/poster-misteri-gunung-api.jpg',
    posterImage: '/images/poster-misteri-gunung-api.jpg',
    tagline: 'Di balik kabut hutan vulkanik, tidak semua rumah benar-benar kosong.',
    sinopsis:
      'Seorang peneliti gempa bumi ditugaskan memeriksa sinyal tak wajar dari rumah tua yang telah lama ditinggalkan di lereng gunung berapi aktif. Kabut tebal dan sunyi hutan hujan menyimpan jawaban yang tak terduga.',
    watermark: 'MISTERI\nGUNUNG API',
  },
]

export const DEFAULT_STUDIOS = [
  { kode: 'LK', nama: 'Layar Kita', monogram: 'lk.', jumlahSerial: 0 },
  { kode: 'CV', nama: 'Cahaya Visual', monogram: 'cv /', jumlahSerial: 0 },
  { kode: 'NP', nama: 'Nusantara Pictures', monogram: 'N / P', jumlahSerial: 0 },
]
