'use client';
// Impor ThemeProvider yang baru kita buat
import { ThemeProvider } from '../layout/context/ThemeContext'; // <-- BARU (1)
import { LayoutProvider } from '../layout/context/layoutcontext';
import { PrimeReactProvider } from 'primereact/api';
import 'primereact/resources/primereact.css';
import 'primeflex/primeflex.css';
import 'primeicons/primeicons.css';
import '../styles/layout/layout.scss';
import '../styles/demo/Demos.scss';

// Ambil tema default dari sini
const DEFAULT_THEME = 'lara-light-indigo';

export default function RootLayout({ children }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                {/* ID 'theme-css' ini sudah benar dan cocok dengan Context kita */}
                <link id="theme-css" href={`/themes/${DEFAULT_THEME}/theme.css`} rel="stylesheet"></link>
            </head>
            <body>
                <PrimeReactProvider>
                    {/*
                      BUNGKUS LayoutProvider DENGAN ThemeProvider
                      Kita juga berikan tema default-nya
                    */}
                    <ThemeProvider defaultTheme={DEFAULT_THEME}> {/* <-- BARU (2) */}
                        <LayoutProvider>{children}</LayoutProvider>
                    </ThemeProvider> {/* <-- BARU (3) */}
                </PrimeReactProvider>
            </body>
        </html>
    );
}