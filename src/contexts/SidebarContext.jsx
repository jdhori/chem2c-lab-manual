import { createContext, useContext, useState, useEffect } from 'react';

const SidebarContext = createContext();

export function SidebarProvider({ children }) {
  const [isOpen, setIsOpen] = useState(() => {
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
