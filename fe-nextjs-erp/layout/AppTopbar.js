/* eslint-disable @next/next/no-img-element */

"use client";

import Link from "next/link";
import { classNames } from "primereact/utils";
import React, { forwardRef, useContext, useRef, useEffect, useState } from "react";
import { LayoutContext } from "./context/layoutcontext";
import { OverlayPanel } from "primereact/overlaypanel";
import { Button } from "primereact/button";
import axios from "axios";
import { useRouter } from "next/navigation";
import ToastNotifier from "../app/components/ToastNotifier";

// <-- IMPORT BARU -->
import { Divider } from 'primereact/divider';
import { useTheme } from "../layout/context/ThemeContext"; // Pastikan path ini benar!

const AppTopbar = forwardRef((props, ref) => {
    const { layoutConfig, layoutState, onMenuToggle } = useContext(LayoutContext);
    const menubuttonRef = useRef(null);
    const topbarmenuRef = useRef(null);
    const profileOverlayRef = useRef(null);
    const router = useRouter();

    const [role, setRole] = useState("Guest");
    const [name, setName] = useState("User");

    // toast ref
    const toastRef = useRef(null);

    // --- LOGIKA THEME SWITCHER (VERSI TOGGLE) ---
    const { theme, setTheme } = useTheme();
    
    // Tentukan 2 tema Anda di sini
    const lightTheme = 'lara-light-indigo';
    const darkTheme = 'lara-dark-indigo'; // Ganti ini jika nama tema gelap Anda berbeda

    const toggleTheme = () => {
        // Cek tema apa yang sedang aktif, lalu ganti ke tema lawannya
        const newTheme = theme === lightTheme ? darkTheme : lightTheme;
        setTheme(newTheme);
    };

    // Tentukan icon & label berdasarkan tema yang sedang aktif
    const themeIcon = theme === lightTheme ? "pi pi-moon" : "pi pi-sun";
    const themeLabel = theme === lightTheme ? "Mode Gelap" : "Mode Terang";
    // --- AKHIR LOGIKA THEME SWITCHER ---

    useEffect(() => {
        if (typeof window !== "undefined") {
            const storedRole = localStorage.getItem("ROLE");
            const storedName = localStorage.getItem("USER_NAME");

            if (storedRole) setRole(storedRole);
            if (storedName) setName(storedName);
        }
    }, []);

    const handleLogout = async () => {
        // ... (Logika logout Anda tetap sama, tidak perlu diubah) ...
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        try {
            if (token) {
                await axios.post(
                    `${process.env.NEXT_PUBLIC_API_URL}/auth/logout`,
                    {},
                    { headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` } }
                );
                toastRef.current?.showToast("00", "Logout berhasil");
            }
        } catch (error) {
            console.error("Logout gagal:", error);
            toastRef.current?.showToast("01", "Logout gagal");
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("ROLE");
            localStorage.removeItem("USER_NAME");
            router.push("/auth/login");
        }
    };

    return (
        <div className="layout-topbar">
            <ToastNotifier ref={toastRef} />

            <Link href="/" className="layout-topbar-logo">
                <img src={`/layout/images/logo.png`} width="50px" height={"40px"} alt="logo" />
                <span>{process.env.NEXT_PUBLIC_APP_NAME}</span>
            </Link>

            <button ref={menubuttonRef} type="button" className="p-link layout-menu-button layout-topbar-button" onClick={onMenuToggle}>
                <i className="pi pi-bars" />
            </button>

            <div ref={topbarmenuRef} className={classNames("layout-topbar-menu", { "layout-topbar-menu-mobile-active": layoutState.profileSidebarVisible })}>
                <button type="button" className="p-link layout-topbar-button">
                    <i className="pi pi-calendar"></i>
                    <span>Calendar</span>
                </button>

                <button type="button" className="p-link layout-topbar-button" onClick={(e) => profileOverlayRef.current?.toggle(e)}>
                    <i className="pi pi-user"></i>
                    <span>Profile</span>
                </button>

                <Link href="/documentation">
                    <button type="button" className="p-link layout-topbar-button">
                        <i className="pi pi-cog"></i>
                        <span>Settings</span>
                    </button>
                </Link>
            </div>

            {/* MODIFIKASI PANEL PROFIL (PAKAI TOMBOL TOGGLE) */}
            <OverlayPanel ref={profileOverlayRef}>
                <div className="p-d-flex p-flex-column p-ai-start" style={{ minWidth: '200px' }}>
                    <div className="p-mb-2">
                        <strong>{name}</strong>
                        <div className="text-sm text-500">{role}</div>
                    </div>
                    
                    <Divider />
                    
                    {/* <-- INI DIA PENGGANTI DROPDOWN --> */}
                    <Button
                        label={themeLabel}
                        icon={themeIcon}
                        className="p-button-text w-full p-text-left"
                        onClick={toggleTheme}
                    />
                    
                    <Divider />
                    
                    <Link href="/profile" className="w-full">
                        <Button
                            label="Edit Profile"
                            icon="pi pi-pencil"
                            className="p-button-text p-mb-2 w-full p-text-left"
                        />
                    </Link>
                    <Button
                        label="Logout"
                        icon="pi pi-sign-out"
                        className="p-button-text p-button-danger w-full p-text-left"
                        onClick={handleLogout}
                    />
                </div>
            </OverlayPanel>
        </div>
    );
});

AppTopbar.displayName = "AppTopbar";

export default AppTopbar;