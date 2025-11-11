"use client";

import React, { useState, useEffect } from 'react';
import { Card } from 'primereact/card';
import { Chart } from 'primereact/chart';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

// (Opsional) Dummy data untuk tabel
const dummyProducts = [
    { id: 1, name: 'Produk A', category: 'Elektronik', price: 1500000 },
    { id: 2, name: 'Produk B', category: 'Fashion', price: 250000 },
    { id: 3, name: 'Produk C', category: 'Dapur', price: 500000 },
    { id: 4, name: 'Produk D', category: 'Olahraga', price: 750000 },
];

export default function DashboardPage() {
    const [chartData, setChartData] = useState({});
    const [chartOptions, setChartOptions] = useState({});

    // Setup data untuk chart (dijalankan di client)
    useEffect(() => {
        const documentStyle = getComputedStyle(document.documentElement);
        
        const data = {
            labels: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'],
            datasets: [
                {
                    label: 'Penjualan',
                    data: [65, 59, 80, 81, 56, 90],
                    fill: true,
                    borderColor: documentStyle.getPropertyValue('--accent-primary') || '#0070f3', // Ambil warna dari tema
                    tension: 0.4,
                    backgroundColor: 'rgba(0, 112, 243, 0.2)' // Warna area
                }
            ]
        };

        const options = {
            maintainAspectRatio: false,
            aspectRatio: 0.8,
            plugins: {
                legend: {
                    labels: {
                        color: documentStyle.getPropertyValue('--text-primary') || '#333' // Ambil warna dari tema
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: documentStyle.getPropertyValue('--text-secondary') || '#777' },
                    grid: { color: documentStyle.getPropertyValue('--border-color') || '#eaeaea' }
                },
                y: {
                    ticks: { color: documentStyle.getPropertyValue('--text-secondary') || '#777' },
                    grid: { color: documentStyle.getPropertyValue('--border-color') || '#eaeaea' }
                }
            }
        };

        setChartData(data);
        setChartOptions(options);
    }, []); // useEffect akan mengambil warna tema yang sedang aktif (Light/Dark)

    // Helper untuk membuat Kartu Statistik
    const KpiCard = ({ title, value, icon, colorClass }) => (
        <Card>
            <div className="flex justify-content-between align-items-center">
                <div>
                    <div className="text-500 font-medium mb-2">{title}</div>
                    <div className="text-900 text-3xl font-bold">{value}</div>
                </div>
                <div className={`flex align-items-center justify-content-center ${colorClass} border-circle`} style={{ width: '3rem', height: '3rem' }}>
                    <i className={`pi ${icon} text-xl`}></i>
                </div>
            </div>
        </Card>
    );

    return (
        <div className="layout-content p-4">
            
            <h1 className="text-3xl font-bold mb-4">Dashboard</h1>

            {/* BARIS KARTU STATISTIK (KPI) */}
            {/* Kita gunakan 'primeflex grid' (col-12, md:col-6, lg:col-3) */}
            <div className="grid mb-4">
                <div className="col-12 md:col-6 lg:col-3">
                    <KpiCard title="Total Produk" value="1,240" icon="pi-box" colorClass="bg-blue-100 text-blue-600" />
                </div>
                <div className="col-12 md:col-6 lg:col-3">
                    <KpiCard title="Total Stok" value="5,800" icon="pi-warehouse" colorClass="bg-green-100 text-green-600" />
                </div>
                <div className="col-12 md:col-6 lg:col-3">
                    <KpiCard title="Supplier" value="45" icon="pi-truck" colorClass="bg-orange-100 text-orange-600" />
                </div>
                <div className="col-12 md:col-6 lg:col-3">
                    <KpiCard title="User Aktif" value="82" icon="pi-users" colorClass="bg-purple-100 text-purple-600" />
                </div>
            </div>

            {/* BARIS GRAFIK & TABEL */}
            <div className="grid">
                {/* Kolom Grafik */}
                <div className="col-12 xl:col-6">
                    <Card title="Grafik Penjualan (6 Bulan Terakhir)">
                        <Chart type="line" data={chartData} options={chartOptions} style={{ height: '300px' }} />
                    </Card>
                </div>

                {/* Kolom Tabel */}
                <div className="col-12 xl:col-6">
                    <Card title="Daftar Produk Terbaru" className="h-full">
                        <DataTable value={dummyProducts} rows={4} paginator={false} responsiveLayout="scroll">
                            <Column field="name" header="Nama Produk" sortable />
                            <Column field="category" header="Kategori" sortable />
                            <Column field="price" header="Harga" body={(data) => `Rp ${data.price.toLocaleString('id-ID')}`} sortable />
                        </DataTable>
                    </Card>
                </div>
            </div>

        </div>
    );
}