"use client"; 

import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children, defaultTheme = 'lara-light-indigo' }) {
  const [theme, setTheme] = useState(defaultTheme);

  useEffect(() => {
    // PENTING: ID ini ('theme-css') harus SAMA PERSIS
    // dengan ID <link> di file layout.tsx Anda
    const themeLink = document.getElementById('theme-css'); 

    if (themeLink) {
      themeLink.href = `/themes/${theme}/theme.css`;
    }
    
    localStorage.setItem('app-theme', theme);

  }, [theme]); 

  useEffect(() => {
    const savedTheme = localStorage.getItem('app-theme');
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []); 

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}