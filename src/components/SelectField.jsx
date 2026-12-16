import { useApi } from '../useApi'
import ErrorBox from './ErrorBox'

export default function SelectField({
  optionsFrom,
  value,
  onChange,
  name,
  valueKey = '_id',
  labelKey = 'nama',
  placeholder = 'Pilih opsi',
  required = false,
  disabled = false,
}) {
  const { data, loading, error } = useApi(optionsFrom)
  const options = Array.isArray(data) ? data : data?.data || []
  return (
    <>
      <select id={name} name={name} value={value ?? ''} onChange={onChange} required={required} disabled={disabled || loading}>
        <option value="">{loading ? 'Memuat opsi...' : placeholder}</option>
        {options.map((option) => (
          <option key={option[valueKey]} value={option[valueKey]}>
            {option[labelKey]}
          </option>
        ))}
      </select>
      {error && <ErrorBox error={error} />}
    </>
  )
}
