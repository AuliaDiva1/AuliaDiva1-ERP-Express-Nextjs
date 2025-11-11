'use client'

import React, { useState } from 'react'
import { Button } from 'primereact/button'
import { Dialog } from 'primereact/dialog'
import { Dropdown } from 'primereact/dropdown'
import { InputNumber } from 'primereact/inputnumber'
import { Toolbar } from 'primereact/toolbar'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'

export default function AdjustPrintMarginProduk({
  adjustDialog,
  setAdjustDialog,
  dataProduk = [],
  setPdfUrl,
  setFileName,
  setJsPdfPreviewOpen,
  dataAdjust,
  setDataAdjust,
}) {
  const [loadingExport, setLoadingExport] = useState(false)

  // Pengaturan default (tidak berubah)
  const currentAdjust = dataAdjust || {
    marginTop: 10,
    marginBottom: 10,
    marginRight: 10,
    marginLeft: 10,
    paperSize: 'A4',
    orientation: 'landscape', // Default ke landscape
  }

  const paperSizes = [
    { name: 'A4', value: 'A4' },
    { name: 'Letter', value: 'Letter' },
    { name: 'Legal', value: 'Legal' },
  ]

  const orientationOptions = [
    { label: 'Potrait', value: 'portrait' },
    { label: 'Lanskap', value: 'landscape' },
  ]

  // Helper (tidak berubah)
  const onInputChangeNumber = (e, name) => {
    if (setDataAdjust) {
      setDataAdjust((prev) => ({ ...prev, [name]: e.value || 0 }))
    }
  }

  // Helper (tidak berubah)
  const onInputChange = (e, name) => {
    if (setDataAdjust) {
      setDataAdjust((prev) => ({ ...prev, [name]: e.value }))
    }
  }

  // Header Laporan PDF (tidak berubah)
  const addHeader = (doc, title, marginLeft, marginTop, marginRight) => {
    const pageWidth = doc.internal.pageSize.width
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(41, 128, 185)
    doc.text(title, pageWidth / 2, marginTop + 5, { align: 'center' })
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(80, 80, 80)
    doc.text('Sistem Inventori Barang — PT Contoh Teknologi', pageWidth / 2, marginTop + 12, { align: 'center' })
    doc.setDrawColor(200, 200, 200)
    doc.setLineWidth(0.3)
    doc.line(marginLeft, marginTop + 18, pageWidth - marginRight, marginTop + 18)
    const today = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    doc.setFontSize(10)
    doc.setFont('helvetica', 'italic')
    doc.setTextColor(100, 100, 100)
    doc.text(`Dicetak pada: ${today}`, marginLeft, marginTop + 25, { align: 'left' })
    return marginTop + 32
  }

  // Helper format Rupiah (tidak berubah)
  const formatRupiah = (number) => {
     if (number === null || number === undefined) return "-";
     return new Intl.NumberFormat("id-ID", {
       style: "currency",
       currency: "IDR",
       minimumFractionDigits: 0,
     }).format(number);
  }

  // 🔹 FUNGSI 1: exportPDF (Ringkasan)
  const exportPDFRingkas = async (adjustConfig) => {
    const doc = new jsPDF({
      orientation: adjustConfig.orientation,
      unit: 'mm',
      format: adjustConfig.paperSize,
    })
    const startY = addHeader(doc, 'LAPORAN MASTER PRODUK (RINGKAS)', adjustConfig.marginLeft, adjustConfig.marginTop, adjustConfig.marginRight)

    autoTable(doc, {
      startY,
      head: [['ID', 'Kode', 'Nama Produk', 'Kategori', 'Supplier', 'Stok 1', 'Harga Beli 1', 'Harga Jual 1']],
      body: dataProduk.map((p) => [
        p.id_produk || '-',
        p.kode_produk || '-',
        p.nama_produk || '-',
        p.kategori_nama || '-',
        p.supplier_nama || '-',
        p.stok_awal_1 || '0',
        formatRupiah(p.harga_beli_1),
        formatRupiah(p.harga_jual_1),
      ]),
      margin: { left: adjustConfig.marginLeft, right: adjustConfig.marginRight },
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [41, 128, 185], textColor: 255 },
      alternateRowStyles: { fillColor: [248, 249, 250] },
    })
    return doc.output('datauristring')
  }

  // 🔽🔽 BARU: FUNGSI 2: exportPDF (Lengkap) 🔽🔽
  const exportPDFLengkap = async (adjustConfig) => {
    // Paksa landscape & font sangat kecil
    const doc = new jsPDF({
      orientation: 'landscape', // WAJIB landscape
      unit: 'mm',
      format: adjustConfig.paperSize,
    })
    const startY = addHeader(doc, 'LAPORAN MASTER PRODUK (LENGKAP)', adjustConfig.marginLeft, adjustConfig.marginTop, adjustConfig.marginRight)

    autoTable(doc, {
      startY,
      // Kolom lebih banyak
      head: [[
        'ID', 'Kode', 'Nama Produk', 'Kategori', 'Supplier', 
        'Sat 1', 'Stok 1', 'Min 1', 'Beli 1', 'Jual 1', 
        'Sat 2', 'Stok 2', 'Beli 2', 'Jual 2',
        'Sat 3', 'Stok 3', 'Beli 3', 'Jual 3'
      ]],
      body: dataProduk.map((p) => [
        p.id_produk,
        p.kode_produk,
        p.nama_produk,
        p.kategori_nama,
        p.supplier_nama,
        
        p.satuan_1_nama,
        p.stok_awal_1,
        p.min_stock_1,
        formatRupiah(p.harga_beli_1),
        formatRupiah(p.harga_jual_1),

        p.satuan_2_nama || '-',
        p.stok_awal_2 || '-',
        formatRupiah(p.harga_beli_2),
        formatRupiah(p.harga_jual_2),

        p.satuan_3_nama || '-',
        p.stok_awal_3 || '-',
        formatRupiah(p.harga_beli_3),
        formatRupiah(p.harga_jual_3),
      ]),
      margin: { left: adjustConfig.marginLeft, right: adjustConfig.marginRight },
      styles: { fontSize: 6, cellPadding: 1.5 }, // FONT SANGAT KECIL
      headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 7 },
      alternateRowStyles: { fillColor: [248, 249, 250] },
      tableWidth: 'auto' // Coba paskan lebar
    })
    return doc.output('datauristring')
  }
  // 🔼🔼 -------------------------------------- 🔼🔼

  // 🔹 FUNGSI 3: exportExcel (SEMUA DATA) - Tidak berubah
  const exportExcel = () => {
    setLoadingExport(true);
    try {
      const dataForExcel = dataProduk.map((p) => ({
        'ID Produk': p.id_produk,
        'Kode Produk': p.kode_produk,
        'Nama Produk': p.nama_produk,
        'Jenis': p.jenis,
        'Kode Kategori': p.kode_kategori,
        'Nama Kategori': p.kategori_nama,
        'Kode Barcode': p.kode_barcode,
        'Nama Barcode': p.barcode_nama,
        'Nomor Barcode': p.barcode_number,
        'Kode Gudang': p.kode_gudang,
        'Nama Gudang': p.gudang_nama,
        'Kode Rak': p.kode_rak,
        'Nama Rak': p.rak_nama,
        'Kode Supplier': p.kode_supplier,
        'Nama Supplier': p.supplier_nama,
        'Punya Kadaluarsa': p.punya_kadaluarsa ? 'Ya' : 'Tidak',
        'Tgl Kadaluarsa': p.tanggal_kadaluarsa ? new Date(p.tanggal_kadaluarsa).toLocaleDateString('id-ID') : '-',
        'Berat (gram)': p.berat,
        'Diskon (%)': p.diskon,
        'Kena Pajak': p.kena_pajak ? 'Ya' : 'Tidak',
        'Kode Satuan 1': p.kode_satuan_1,
        'Nama Satuan 1': p.satuan_1_nama,
        'Konversi 1': p.konversi_1,
        'Stok Awal 1': p.stok_awal_1,
        'Min Stok 1': p.min_stock_1,
        'Max Stok 1': p.max_stock_1,
        'Harga Beli 1': p.harga_beli_1,
        'Harga Jual 1': p.harga_jual_1,
        'Kode Satuan 2': p.kode_satuan_2,
        'Nama Satuan 2': p.satuan_2_nama,
        'Konversi 2': p.konversi_2,
        'Stok Awal 2': p.stok_awal_2,
        'Min Stok 2': p.min_stock_2,
        'Max Stok 2': p.max_stock_2,
        'Harga Beli 2': p.harga_beli_2,
        'Harga Jual 2': p.harga_jual_2,
        'Kode Satuan 3': p.kode_satuan_3,
        'Nama Satuan 3': p.satuan_3_nama,
        'Konversi 3': p.konversi_3,
        'Stok Awal 3': p.stok_awal_3,
        'Min Stok 3': p.min_stock_3,
        'Max Stok 3': p.max_stock_3,
        'Harga Beli 3': p.harga_beli_3,
        'Harga Jual 3': p.harga_jual_3,
        'Path Gambar 1': p.file_gambar_1,
        'Path Gambar 2': p.file_gambar_2,
        'Path Gambar 3': p.file_gambar_3,
        'Dibuat Pada': new Date(p.created_at).toLocaleString('id-ID'),
        'Diupdate Pada': new Date(p.updated_at).toLocaleString('id-ID'),
      }));
      const ws = XLSX.utils.json_to_sheet(dataForExcel);
      ws['!cols'] = [ { wch: 10 }, { wch: 20 }, { wch: 35 }, { wch: 15 }, { wch: 15 }, { wch: 25 } ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Master Produk');
      XLSX.writeFile(wb, 'Laporan_Lengkap_Master_Produk.xlsx');
    } catch (error) {
        console.error("Gagal export Excel:", error);
    } finally {
        setLoadingExport(false);
    }
  }

  // Handle untuk PDF Ringkas
  const handleExportPdfRingkas = async () => {
    try {
      setLoadingExport(true)
      const pdfDataUrl = await exportPDFRingkas(currentAdjust)
      setPdfUrl(pdfDataUrl)
      setFileName('Laporan_Ringkas_Master_Produk')
      setAdjustDialog(false)
      setJsPdfPreviewOpen(true)
    } finally {
      setLoadingExport(false)
    }
  }

  // 🔽🔽 BARU: Handle untuk PDF Lengkap 🔽🔽
  const handleExportPdfLengkap = async () => {
    try {
      setLoadingExport(true)
      const pdfDataUrl = await exportPDFLengkap(currentAdjust)
      setPdfUrl(pdfDataUrl)
      setFileName('Laporan_Lengkap_Master_Produk')
      setAdjustDialog(false)
      setJsPdfPreviewOpen(true)
    } finally {
      setLoadingExport(false)
    }
  }
  // 🔼🔼 ---------------------------------- 🔼🔼

  // 🔽🔽 PERBAIKAN: Footer dengan 3 tombol 🔽🔽
  const footer = () => (
    <div className="flex flex-row gap-2">
      <Button
        label="Export Excel (Semua Data)"
        icon="pi pi-file-excel"
        severity="success"
        onClick={exportExcel}
        loading={loadingExport}
      />
      <Button
        label="PDF (Ringkasan)"
        icon="pi pi-file-pdf"
        severity="danger"
        onClick={handleExportPdfRingkas}
        loading={loadingExport}
      />
      <Button
        label="PDF (Lengkap)"
        icon="pi pi-file-pdf"
        severity="help"
        onClick={handleExportPdfLengkap}
        loading={loadingExport}
      />
    </div>
  )
  // 🔼🔼 ----------------------------------- 🔼🔼

  return (
    <Dialog
      visible={adjustDialog}
      onHide={() => setAdjustDialog(false)}
      header="Pengaturan Cetak Laporan Master Produk"
      style={{ width: '50vw' }}
      modal
      blockScroll
    >
      <div className="grid p-fluid">
        {/* Margin (tidak berubah) */}
        <div className="col-12 md:col-6">
          <div className="grid formgrid">
            <h5 className="col-12 mb-2">Pengaturan Margin (mm)</h5>
            {['Top', 'Bottom', 'Right', 'Left'].map((label) => (
              <div className="col-6 field" key={label}>
                <label>Margin {label}</label>
                <InputNumber
                  value={currentAdjust[`margin${label}`]}
                  onChange={(e) => onInputChangeNumber(e, `margin${label}`)}
                  min={0}
                  suffix=" mm"
                  showButtons
                  className="w-full"
                  inputStyle={{ padding: '0.3rem' }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Kertas (tidak berubah) */}
        <div className="col-12 md:col-6">
          <div className="grid formgrid">
            <h5 className="col-12 mb-2">Pengaturan Kertas</h5>
            <div className="col-12 field">
              <label>Ukuran Kertas</label>
              <Dropdown
                value={currentAdjust.paperSize}
                options={paperSizes}
                onChange={(e) => onInputChange(e, 'paperSize')}
                optionLabel="name"
                className="w-full"
              />
            </div>
            <div className="col-12 field">
              <label>Orientasi (PDF Ringkas)</label>
              <Dropdown
                value={currentAdjust.orientation}
                options={orientationOptions}
                onChange={(e) => onInputChange(e, 'orientation')}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>
      <Toolbar className="py-2 justify-content-end" end={footer} />
    </Dialog>
  )
}