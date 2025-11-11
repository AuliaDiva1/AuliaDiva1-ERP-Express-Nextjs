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

/**
 * ==========================================================
 * KOMPONEN UTAMA: AdjustPrintMarginBahanBaku
 * ==========================================================
 */
export default function AdjustPrintMarginBahanBaku({ // 🔽 DIUBAH: Nama Komponen
  adjustDialog,
  setAdjustDialog,
  dataBahanBaku = [], // 🔽 DIUBAH: dataBahanBaku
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
    orientation: 'portrait', // Default ke portrait untuk Bahan Baku Ringkas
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

  // Header Laporan PDF (tidak berubah, judul diubah)
  const addHeader = (doc, title, marginLeft, marginTop, marginRight) => {
    const pageWidth = doc.internal.pageSize.width
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(41, 128, 185)
    doc.text(title, pageWidth / 2, marginTop + 5, { align: 'center' })
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(80, 80, 80)
    doc.text('Sistem Inventori Bahan Baku — PT Contoh Teknologi', pageWidth / 2, marginTop + 12, { align: 'center' }) // 🔽 DIUBAH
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
  
  // Helper format Tanggal
  const formatTanggal = (isoString) => {
    if (!isoString) return "-";
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return "-";
    return date.toLocaleDateString("id-ID");
  };

  // 🔹 FUNGSI 1: exportPDF (Ringkasan)
  const exportPDFRingkas = async (adjustConfig) => {
    const doc = new jsPDF({
      orientation: adjustConfig.orientation,
      unit: 'mm',
      format: adjustConfig.paperSize,
    })
    // 🔽 DIUBAH: Judul
    const startY = addHeader(doc, 'LAPORAN MASTER BAHAN BAKU (RINGKAS)', adjustConfig.marginLeft, adjustConfig.marginTop, adjustConfig.marginRight)

    autoTable(doc, {
      startY,
      // 🔽 DIUBAH: Kolom disesuaikan untuk Bahan Baku Ringkas
      head: [['ID', 'Kode BB', 'Nama Bahan Baku', 'Kategori', 'Satuan', 'Stok Awal', 'Harga Beli']],
      body: dataBahanBaku.map((p) => [
        p.id || '-', // 🔽 DIUBAH: id
        p.kode || '-', // 🔽 DIUBAH: kode
        p.nama_produk || '-', // 🔽 DIUBAH: nama_produk
        p.kode_kategori || '-', // 🔽 DIUBAH: kode_kategori
        p.kode_satuan || '-', // 🔽 DIUBAH: kode_satuan
        p.stok_awal || '0', // 🔽 DIUBAH: stok_awal
        formatRupiah(p.harga_beli), // 🔽 DIUBAH: harga_beli
      ]),
      margin: { left: adjustConfig.marginLeft, right: adjustConfig.marginRight },
      styles: { fontSize: 9, cellPadding: 2 },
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
    // 🔽 DIUBAH: Judul
    const startY = addHeader(doc, 'LAPORAN MASTER BAHAN BAKU (LENGKAP)', adjustConfig.marginLeft, adjustConfig.marginTop, adjustConfig.marginRight)

    autoTable(doc, {
      startY,
      // 🔽 DIUBAH: Kolom lebih banyak dan relevan untuk Bahan Baku
      head: [[
        'ID', 'Kode BB', 'Nama BB', 'Kategori', 'Gudang', 'Rak', 
        'Satuan', 'Stok', 'Beli', 'Berat', 'Tgl Exp'
      ]],
      body: dataBahanBaku.map((p) => [
        p.id,
        p.kode,
        p.nama_produk,
        p.kode_kategori,
        p.kode_gudang || '-',
        p.kode_rak || '-',
        
        p.kode_satuan,
        p.stok_awal,
        formatRupiah(p.harga_beli),
        `${p.berat || 0} gr`,
        formatTanggal(p.tanggal_kadaluarsa),
      ]),
      margin: { left: adjustConfig.marginLeft, right: adjustConfig.marginRight },
      styles: { fontSize: 7, cellPadding: 1.5 }, // FONT SANGAT KECIL
      headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 8 },
      alternateRowStyles: { fillColor: [248, 249, 250] },
      tableWidth: 'auto'
    })
    return doc.output('datauristring')
  }
  // 🔼🔼 -------------------------------------- 🔼🔼

  // 🔹 FUNGSI 3: exportExcel (SEMUA DATA)
  const exportExcel = () => {
    setLoadingExport(true);
    try {
      // 🔽 DIUBAH: Data disesuaikan untuk Bahan Baku
      const dataForExcel = dataBahanBaku.map((p) => ({
        'ID': p.id,
        'Kode Bahan Baku': p.kode,
        'Kode Barcode': p.kode_barcode,
        'Nama Bahan Baku': p.nama_produk, // Menggunakan nama_produk dari skema
        'Jenis': p.jenis,
        'Kode Kategori': p.kode_kategori,
        'Kode Gudang': p.kode_gudang,
        'Kode Rak': p.kode_rak,
        'Kode Satuan': p.kode_satuan,
        'Tgl Kadaluarsa': p.tanggal_kadaluarsa ? new Date(p.tanggal_kadaluarsa).toLocaleDateString('id-ID') : '-',
        'Berat (gram)': p.berat,
        'Stok Awal': p.stok_awal,
        'Harga Beli': p.harga_beli,
        'Harga Jual (Jika Ada)': p.harga_jual, // Tetap disertakan jika ada
        'Path Gambar': p.path_gambar,
        'Dibuat Pada': new Date(p.created_at).toLocaleString('id-ID'),
        'Diupdate Pada': new Date(p.updated_at).toLocaleString('id-ID'),
      }));
      const ws = XLSX.utils.json_to_sheet(dataForExcel);
      ws['!cols'] = [ { wch: 10 }, { wch: 20 }, { wch: 20 }, { wch: 35 }, { wch: 15 }, { wch: 15 } ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Master Bahan Baku');
      XLSX.writeFile(wb, 'Laporan_Lengkap_Master_Bahan_Baku.xlsx'); // 🔽 DIUBAH: Nama File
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
      setFileName('Laporan_Ringkas_Master_Bahan_Baku') // 🔽 DIUBAH: Nama File
      setAdjustDialog(false)
      setJsPdfPreviewOpen(true)
    } finally {
      setLoadingExport(false)
    }
  }

  // 🔽🔽 Handle untuk PDF Lengkap 🔽🔽
  const handleExportPdfLengkap = async () => {
    try {
      setLoadingExport(true)
      const pdfDataUrl = await exportPDFLengkap(currentAdjust)
      setPdfUrl(pdfDataUrl)
      setFileName('Laporan_Lengkap_Master_Bahan_Baku') // 🔽 DIUBAH: Nama File
      setAdjustDialog(false)
      setJsPdfPreviewOpen(true)
    } finally {
      setLoadingExport(false)
    }
  }
  // 🔼🔼 ---------------------------------- 🔼🔼

  // 🔽🔽 Footer dengan 3 tombol 🔽🔽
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
      header="Pengaturan Cetak Laporan Master Bahan Baku" // 🔽 DIUBAH: Header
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