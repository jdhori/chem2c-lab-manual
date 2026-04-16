import { createContext, useContext, useState, useEffect } from 'react';

const SidebarContext = createContext();

const MOBILE_BREAKPOINT = 768;

function isMobileViewport() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches;
}

export function SidebarProvider({ children }) {
  const [isOpen, setIsOpen] = useState(() => {
    // On mobile, start closed regardless of stored preference.
    if (isMobileViewport()) return false;
    const saved = localStorage.getItem('chem2c-sidebar-open');
    return saved !== null ? saved === 'true' : true;
  });

  const [side, setSide] = useState(() => {
    return localStorage.getItem('chem2c-sidebar-side') || 'left';
  });

  useEffect(() => {
    localStorage.setItem('chem2c-sidebar-open', String(isOpen));
  }, [isOpen]);

  useEffect(() => {
    localStorage.setItem('chem2c-sidebar-side', side);
  }, [side]);

  // Auto-close the sidebar when the viewport shrinks below the mobile breakpoint
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    const handler = (e) => {
      if (e.matches) setIsOpen(false);
    };
    // Modern browsers
    if (mql.addEventListener) {
      mql.addEventListener('change', handler);
      return () => mql.removeEventListener('change', handler);
    }
    // Safari < 14 fallback
    mql.addListener(handler);
    return () => mql.removeListener(handler);
  }, []);

  // Lock body scroll while the mobile overlay sidebar is open
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const shouldLock = isOpen && isMobileViewport();
    if (shouldLock) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = prev; };
    }
  }, [isOpen]);

  const toggle = () => setIsOpen(prev => !prev);
  const close = () => setIsOpen(false);
  const open = () => setIsOpen(true);
  const toggleSide = () => setSide(prev => prev === 'left' ? 'right' : 'left');

  return (
    <SidebarContext.Provider value={{ isOpen, side, toggle, close, open, toggleSide }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) throw new Error('useSidebar must be used within SidebarProvider');
  return context;
}
