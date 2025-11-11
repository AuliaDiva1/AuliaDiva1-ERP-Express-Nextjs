"use client"; 

// Pastikan path import ini benar
import { useTheme } from '../contexts/ThemeContext'; 

// Daftar tema Anda (sesuai nama folder di /public/themes)
const themes = [
  { name: 'Lara Light Indigo', id: 'lara-light-indigo' },
  { name: 'Lara Light Blue', id: 'lara-light-blue' },
  { name: 'Lara Dark Blue', id: 'lara-dark-blue' },
  { name: 'Lara Dark Pink', id: 'lara-dark-pink' },
  { name: 'Bootstrap Dark Blue', id: 'bootstrap4-dark-blue' },
  // ...tambahkan semua tema Anda di sini
];

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="p-2">
      <label htmlFor="theme-select" className="p-sr-only">Pilih Tema</label>
      <select
        id="theme-select"
        value={theme}
        onChange={(e) => setTheme(e.target.value)}
        // Anda bisa pakai komponen <Dropdown> dari PrimeReact jika mau
        style={{ padding: '8px', borderRadius: '6px' }}
      >
        {themes.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
    </div>
  );
}