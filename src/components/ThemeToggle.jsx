import { useTheme } from '../theme'
import { IconMoon, IconSun } from './Icons'

export default function ThemeToggle({ className = '' }) {
  const { isLight, toggleTheme } = useTheme()
  const label = isLight ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'

  return (
    <button
      type="button"
      className={`theme-toggle ${isLight ? 'is-light' : ''} ${className}`}
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isLight}
      title={label}
    >
      <span className="theme-toggle-track" aria-hidden="true">
        <span className="theme-toggle-icon icon-sun">
          <IconSun size={15} />
        </span>
        <span className="theme-toggle-icon icon-moon">
          <IconMoon size={15} />
        </span>
      </span>
    </button>
  )
}
