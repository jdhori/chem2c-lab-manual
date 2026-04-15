import { createContext, useContext, useState, useEffect, useRef } from 'react';

const FontSizeContext = createContext();

const MIN_SIZE = 12;
const MAX_SIZE = 24;
const STEP = 2;
const DEFAULT_SIZE = 16;

export function FontSizeProvider({ children }) {
  const [fontSize, setFontSize] = useState(() => {
    const saved = localStorage.getItem('chem2c-font-size');
    return saved ? parseInt(saved, 10) : DEFAULT_SIZE;
  });
  const announceRef = useRef(null);

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontSize}px`;
    localStorage.setItem('chem2c-font-size', String(fontSize));
  }, [fontSize]);

  const increase = () => {
    setFontSize(prev => {
      const next = Math.min(prev + STEP, MAX_SIZE);
      announce(next);
      return next;
    });
  };

  const decrease = () => {
    setFontSize(prev => {
      const next = Math.max(prev - STEP, MIN_SIZE);
      announce(next);
      return next;
    });
  };

  const reset = () => {
    setFontSize(DEFAULT_SIZE);
    announce(DEFAULT_SIZE);
  };

  const announce = (size) => {
    if (announceRef.current) {
      announceRef.current.textContent = `Font size: ${size} pixels`;
    }
  };

  return (
    <FontSizeContext.Provider value={{ fontSize, increase, decrease, reset, announceRef }}>
      {children}
    </FontSizeContext.Provider>
  );
}

export function useFontSize() {
  const context = useContext(FontSizeContext);
  if (!context) throw new Error('useFontSize must be used within FontSizeProvider');
  return context;
}
