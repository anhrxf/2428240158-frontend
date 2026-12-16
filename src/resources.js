export const resources = [
  {
    path: '/studios',
    title: 'Studio',
    singular: 'studio',
    writeRoles: ['admin'],
    fields: [
      { name: 'kode', label: 'Kode studio', required: true, validate: (value) => !String(value).trim() ? 'Kode wajib diisi.' : null },
      { name: 'nama', label: 'Nama studio', required: true, validate: (value) => !String(value).trim() ? 'Nama wajib diisi.' : null },
    ],
    columns: [
      { key: 'kode', label: 'Kode' },
      { key: 'nama', label: 'Nama studio' },
    ],
  },
]
