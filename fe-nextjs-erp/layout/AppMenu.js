"use client";
import React, { useContext, useState, useEffect } from "react";
import AppMenuitem from "./AppMenuitem";
import { LayoutContext } from "./context/layoutcontext";
import { MenuProvider } from "./context/menucontext";

const AppMenu = () => {
    const { layoutConfig } = useContext(LayoutContext);
    const [userRole, setUserRole] = useState(null);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const roleFromLocalStorage = localStorage.getItem("ROLE"); // <- pakai "ROLE"
            console.log("ROLE DI LOCALSTORAGE:", roleFromLocalStorage);
            setUserRole(roleFromLocalStorage);
        }
    }, []);

    if (!userRole) return null;

    let model = []; 

    // =========================
    // 1. SUPER ADMIN SEKOLAH
if (userRole === "SUPER_ADMIN") {
        model = [
            {
                label: "Dashboard",
                items: [
                    { label: "Dashboard Utama", icon: "pi pi-fw pi-home", to: "/superadmin/dashboard" },
                ],
            },
            {
                label: "Manajemen Inventori", // Grup untuk semua master stok/inventori
                items: [
                    { label: "Master Kode Barang", icon: "pi pi-fw pi-tags", to: "/master/stok/kode_barang" },
                    { label: "Master Kategori Barang", icon: "pi pi-fw pi-folder-open", to: "/master/stok/kategori_barang" },
                    { label: "Master Satuan Barang", icon: "pi pi-fw pi-box", to: "/master/stok/satuan_barang" },
                    { label: "Master Gudang", icon: "pi pi-fw pi-building", to: "/master/stok/gudang" },
                    { label: "Master Rak", icon: "pi pi-fw pi-th-large", to: "/master/stok/rak" },
                    { label: "Master Barcode", icon: "pi pi-fw pi-database", to: "/master/inventori/barcode" },
                    { label: "Master Produk", icon: "pi pi-fw pi-box", to: "/master/inventori/produk/form" },
                    { label: "Master Bahan Baku", icon: "pi pi-fw pi-box", to: "/master/inventori/bahan_baku" },
                ],
            },
            {
                label: "Manajemen Supplier", // Grup khusus untuk supplier
                items: [
                    { label: "Master Jenis Supplier", icon: "pi pi-fw pi-bookmark", to: "/master/supplier/jenis_supplier" },
                    { label: "Master Daftar Supplier", icon: "pi pi-fw pi-truck", to: "/master/supplier/daftar_supplier" },
                    { label: "Master Stok Supplier", icon: "pi pi-fw pi-truck", to: "/master/supplier/stok_supplier" },
                ],
            },
            {
                label: "Manajemen Akuntansi", // Grup untuk keuangan/bank
                items: [
                    { label: "Master Bank", icon: "pi pi-fw pi-credit-card", to: "/master/akutansi/bank" },
                    { label: "COA", icon: "pi pi-fw pi-credit-card", to: "/master/akutansi/COA" },
                ],
            },
            {
                label: "Pengaturan Sistem", // Grup untuk admin/user
                items: [
                    { label: "Manajemen User", icon: "pi pi-fw pi-users", to: "/superadmin/menu/users" },
                    { label: "Master Hari", icon: "pi pi-fw pi-calendar", to: "/master/hari" },
                ],
            }
        ];
    }
    // =========================
    // 2. MANAGER PRODUKSI
    // =========================
    else if (userRole === "MANAGER_PRODUKSI") {
        model = [
            {
                label: "Dashboard Produksi",
                items: [{ label: "Beranda", icon: "pi pi-fw pi-home", to: "/produksi/dashboard" }],
            },
            {
                label: "Manajemen Produksi",
                items: [
                    { label: "Jadwal Produksi", icon: "pi pi-fw pi-calendar", to: "/produksi/jadwal" },
                    { label: "Laporan Produksi", icon: "pi pi-fw pi-file", to: "/produksi/laporan" },
                ],
            },
        ];
    }

    // =========================
    // 3. PENGAWAS KUALITAS
    // =========================
    else if (userRole === "PENGAWAS_KUALITAS") {
        model = [
            {
                label: "Dashboard Kualitas",
                items: [{ label: "Beranda", icon: "pi pi-fw pi-home", to: "/kualitas/dashboard" }],
            },
            {
                label: "Pengawasan Kualitas",
                items: [
                    { label: "Pemeriksaan Kualitas", icon: "pi pi-fw pi-check-circle", to: "/kualitas/pemeriksaan" },
                    { label: "Laporan Kualitas", icon: "pi pi-fw pi-file", to: "/kualitas/laporan" },
                ],
            },
        ];
    }

    // =========================
    // 4. GUDANG
    // =========================
    else if (userRole === "GUDANG") {
        model = [
            {
                label: "Dashboard Gudang",
                items: [{ label: "Beranda", icon: "pi pi-fw pi-home", to: "/gudang/dashboard" }],
            },
            {
                label: "Manajemen Stok",
                items: [
                    { label: "Stok Barang", icon: "pi pi-fw pi-box", to: "/gudang/stok" },
                    { label: "Penerimaan Barang", icon: "pi pi-fw pi-arrow-circle-down", to: "/gudang/penerimaan" },
                ],
            },
        ];
    }

    // =========================
    // 5. KEUANGAN
    // =========================
    else if (userRole === "KEUANGAN") {
        model = [
            {
                label: "Dashboard Keuangan",
                items: [{ label: "Beranda", icon: "pi pi-fw pi-home", to: "/keuangan/dashboard" }],
            },
            {
                label: "Laporan Keuangan",
                items: [
                    { label: "Laporan Keuangan", icon: "pi pi-fw pi-file", to: "/keuangan/laporan" },
                    { label: "Anggaran", icon: "pi pi-fw pi-dollar", to: "/keuangan/anggaran" },
                ],
            },
        ];
    }

    // =========================
    // 6. PENJUALAN
    // =========================
    else if (userRole === "PENJUALAN") {
        model = [
            {
                label: "Dashboard Penjualan",
                items: [{ label: "Beranda", icon: "pi pi-fw pi-home", to: "/penjualan/dashboard" }],
            },
            {
                label: "Penjualan",
                items: [
                    { label: "Pesanan", icon: "pi pi-fw pi-shopping-cart", to: "/penjualan/pesanan" },
                    { label: "Laporan Penjualan", icon: "pi pi-fw pi-file", to: "/penjualan/laporan" },
                ],
            },
        ];
    }

    // =========================
    // 7. PEMBELIAN
    // =========================
    else if (userRole === "PEMBELIAN") {
        model = [
            {
                label: "Dashboard Pembelian",
                items: [{ label: "Beranda", icon: "pi pi-fw pi-home", to: "/pembelian/dashboard" }],
            },
            {
                label: "Manajemen Pembelian",
                items: [
                    { label: "Pesanan Pembelian", icon: "pi pi-fw pi-box", to: "/pembelian/pesanan" },
                    { label: "Laporan Pembelian", icon: "pi pi-fw pi-file", to: "/pembelian/laporan" },
                ],
            },
        ];
    }

    // =========================
    // 8. ADMIN
    // =========================
    else if (userRole === "ADMIN") {
        model = [
            {
                label: "Dashboard Admin",
                items: [{ label: "Beranda", icon: "pi pi-fw pi-home", to: "/admin/dashboard" }],
            },
            {
                label: "Pengelolaan Sistem",
                items: [
                    { label: "Pengguna", icon: "pi pi-fw pi-users", to: "/admin/users" },
                    { label: "Pengaturan", icon: "pi pi-fw pi-cog", to: "/admin/settings" },
                ],
            },
        ];
    }

    // =========================
    // 9. USER
    // =========================
    else if (userRole === "USER") {
        model = [
            {
                label: "Dashboard User",
                items: [{ label: "Beranda", icon: "pi pi-fw pi-home", to: "/user/dashboard" }],
            },
        ];
    }

    return (
        <MenuProvider>
            <ul className="layout-menu">
                {model.map((item, i) => (
                    <AppMenuitem item={item} root={true} index={i} key={i} />
                ))}
            </ul>
        </MenuProvider>
    );
};

export default AppMenu;