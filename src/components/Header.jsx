import { useTheme } from '../contexts/ThemeContext';
import { useFontSize } from '../contexts/FontSizeContext';
import { useSidebar } from '../contexts/SidebarContext';
import '../styles/header.css';

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { fontSize, increase, decrease, reset, announceRef } = useFontSize();
  const { isOpen, side, toggle, toggleSide } = useSidebar();

  return (
    <header className="header" role="banner">
      <div className="header-left">
        <button
          className="sidebar-toggle-btn"
          onClick={toggle}
          aria-label={isOpen ? 'Collapse navigation panel' : 'Expand navigation panel'}
          aria-expanded={isOpen}
          aria-controls="sidebar-nav"
          title={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          <span aria-hidden="true">
            {isOpen
              ? (side === 'left' ? '◀' : '▶')
              : (side === 'left' ? '▶' : '◀')
            }
          </span>
        </button>
        <div className="header-title">
          <span className="header-title-main">Chemistry 2C Lab Manual</span>
          <span className="header-title-sub">UC Davis &middot; Spring 2026</span>
        </div>
      </div>

      <div className="header-controls">
        <button
          onClick={toggleSide}
          aria-label={`Move sidebar to ${side === 'left' ? 'right' : 'left'} side`}
          className="control-btn side-toggle"
          title={`Move panel to ${side === 'left' ? 'right' : 'left'}`}
        >
          <span aria-hidden="true">{side === 'left' ? '⇥' : '⇤'}</span>
        </button>

        <div className="font-controls" role="group" aria-label="Font size controls">
          <button
            onClick={decrease}
            aria-label="Decrease font size"
            className="control-btn"
            disabled={fontSize <= 12}
          >
            A<span aria-hidden="true">−</span>
          </button>
          <button
            onClick={reset}
            aria-label="Reset font size to default"
            className="control-btn font-reset"
          >
            A
          </button>
          <button
            onClick={increase}
            aria-label="Increase font size"
            className="control-btn"
            disabled={fontSize >= 24}
          >
            A<span aria-hidden="true">+</span>
          </button>
          <div
            ref={announceRef}
            aria-live="polite"
            aria-atomic="true"
            className="sr-only"
          />
        </div>

        <button
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          className="control-btn theme-toggle"
        >
          <span aria-hidden="true">{theme === 'light' ? '🌙' : '☀️'}</span>
        </button>
      </div>
    </header>
  );
}
