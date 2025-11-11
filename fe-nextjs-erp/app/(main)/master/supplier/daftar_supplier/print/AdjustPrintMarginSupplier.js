"use client";

import React, { useState } from "react";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { Toolbar } from "primereact/toolbar";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

/**
 * Komponen Dialog untuk Pengaturan Cetak Laporan Daftar Supplier
 * @param {object} props
 * @param {boolean} props.adjustDialog
 * @param {function} props.setAdjustDialog
 * @param {Array<object>} props.dataSupplier - Ini adalah list data supplier (hasil join)
 * @param {function} props.setPdfUrl
 * @param {function} props.setFileName
 * @param {function} props.setJsPdfPreviewOpen
 * @param {object} props.dataAdjust
 * @param {function} props.setDataAdjust
 */
export default function AdjustPrintMarginSupplier({
  adjustDialog,
  setAdjustDialog,
  dataSupplier = [], // Data supplier (hasil join)
  setPdfUrl,
  setFileName,
  setJsPdfPreviewOpen,
  dataAdjust,
  setDataAdjust,
}) {
  const [loadingExport, setLoadingExport] = useState(false);

  const currentAdjust = dataAdjust || {
    marginTop: 10,
    marginBottom: 10,
    marginRight: 10,
    marginLeft: 10,
    paperSize: "A4",
    orientation: "portrait",
  };

  const paperSizes = [
    { name: "A4", value: "A4" },
    { name: "Letter", value: "Letter" },
    { name: "Legal", value: "Legal" },
  ];

  const orientationOptions = [
    { label: "Potrait", value: "portrait" },
    { label: "Lanskap", value: "landscape" },
  ];

  const onInputChangeNumber = (e, name) => {
    if (setDataAdjust) {
      setDataAdjust((prev) => ({ ...prev, [name]: e.value || 0 }));
    }
  };

  const onInputChange = (e, name) => {
    if (setDataAdjust) {
      setDataAdjust((prev) => ({ ...prev, [name]: e.value }));
    }
  };

  // 🔹 Diubah: Header Laporan
  const addHeader = (doc, marginLeft, marginTop, marginRight) => {
    const pageWidth = doc.internal.pageSize.width;

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(41, 128, 185);
    doc.text("LAPORAN DAFTAR SUPPLIER", pageWidth / 2, marginTop + 5, {
      align: "center",
    });

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80, 80, 80);
    doc.text(
      "Sistem Inventori Barang — PT Contoh Teknologi",
      pageWidth / 2,
      marginTop + 12,
      { align: "center" }
    );

    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(marginLeft, marginTop + 18, pageWidth - marginRight, marginTop + 18);

    const today = new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    doc.setFontSize(10);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(100, 100, 100);
    doc.text(`Dicetak pada: ${today}`, marginLeft, marginTop + 25, {
      align: "left",
    });

    return marginTop + 32;
  };

  // 🔹 Diubah: Kolom & Data PDF
  const exportPDF = async (adjustConfig) => {
    const doc = new jsPDF({
      orientation: adjustConfig.orientation,
      unit: "mm",
      format: adjustConfig.paperSize,
    });

    const marginLeft = parseFloat(adjustConfig.marginLeft);
    const marginTop = parseFloat(adjustConfig.marginTop);
    const marginRight = parseFloat(adjustConfig.marginRight);

    const startY = addHeader(doc, marginLeft, marginTop, marginRight);

    // Kolom disesuaikan untuk data supplier
    const head = [["Kode", "Nama Supplier", "Jenis", "Telepon", "PIC"]];
    const body = dataSupplier.map((s) => [
      s.kode_supplier || "-",
      s.nama_supplier || "-",
      s.jenis_supplier_keterangan || "-", // Dari model join
      s.telepon || "-",
      s.pic || "-",
    ]);

    autoTable(doc, {
      startY,
      head: head,
      body: body,
      margin: { left: marginLeft, right: marginRight },
      styles: { fontSize: 9, cellPadding: 2 }, // Fontsize dikecilkan
      headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 9 },
      alternateRowStyles: { fillColor: [248, 249, 250] },
      // (Opsional) Jika 'landscape', tambahkan kolom alamat/email
      // columnStyles: { 1: { cellWidth: 50 } } // Atur lebar kolom jika perlu
    });

    return doc.output("datauristring");
  };

  // 🔹 Diubah: Kolom & Data Excel
  const exportExcel = () => {
    const dataForExcel = dataSupplier.map((s) => ({
      "Kode Supplier": s.kode_supplier,
      "Nama Supplier": s.nama_supplier,
      "Jenis Supplier": s.jenis_supplier_keterangan,
      Alamat: s.alamat,
      Telepon: s.telepon,
      Email: s.email,
      PIC: s.pic,
      Status: s.status ? "Aktif" : "Non-Aktif",
    }));

    const ws = XLSX.utils.json_to_sheet(dataForExcel);
    // Atur lebar kolom (opsional)
    ws["!cols"] = [
      { wch: 15 }, // Kode Supplier
      { wch: 30 }, // Nama Supplier
      { wch: 25 }, // Jenis Supplier
      { wch: 40 }, // Alamat
      { wch: 20 }, // Telepon
      { wch: 25 }, // Email
      { wch: 20 }, // PIC
      { wch: 10 }, // Status
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Daftar Supplier");
    XLSX.writeFile(wb, "Laporan_Daftar_Supplier.xlsx"); // Nama file diubah
  };

  const handleExportPdf = async () => {
    try {
      setLoadingExport(true);
      const pdfDataUrl = await exportPDF(currentAdjust);
      setPdfUrl(pdfDataUrl);
      setFileName("Laporan_Daftar_Supplier"); // Nama file diubah
      setAdjustDialog(false);
      setJsPdfPreviewOpen(true);
    } finally {
      setLoadingExport(false);
    }
  };

  const footer = () => (
    <div className="flex flex-row gap-2">
      <Button
        label="Export Excel"
        icon="pi pi-file-excel"
        severity="success"
        onClick={exportExcel}
      />
      <Button
        label="Export PDF"
        icon="pi pi-file-pdf"
        severity="danger"
        onClick={handleExportPdf}
        loading={loadingExport}
      />
    </div>
  );

  return (
    <Dialog
      visible={adjustDialog}
      onHide={() => setAdjustDialog(false)}
      // 🔹 Diubah: Header Dialog
      header="Pengaturan Cetak Laporan Daftar Supplier"
      style={{ width: "50vw" }}
      modal
      blockScroll
    >
      <div className="grid p-fluid">
        {/* Margin */}
        <div className="col-12 md:col-6">
          <div className="grid formgrid">
            <h5 className="col-12 mb-2">Pengaturan Margin (mm)</h5>
            {["Top", "Bottom", "Right", "Left"].map((label) => (
              <div className="col-6 field" key={label}>
                <label>Margin {label}</label>
                <InputNumber
                  value={currentAdjust[`margin${label}`]}
                  onChange={(e) => onInputChangeNumber(e, `margin${label}`)}
                  min={0}
                  suffix=" mm"
                  showButtons
                  className="w-full"
                  inputStyle={{ padding: "0.3rem" }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Kertas */}
        <div className="col-12 md:col-6">
          <div className="grid formgrid">
            <h5 className="col-12 mb-2">Pengaturan Kertas</h5>
            <div className="col-12 field">
              <label>Ukuran Kertas</label>
              <Dropdown
                value={currentAdjust.paperSize}
                options={paperSizes}
                onChange={(e) => onInputChange(e, "paperSize")}
                optionLabel="name"
                className="w-full"
              />
            </div>
            <div className="col-12 field">
              <label>Orientasi</label>
              <Dropdown
                value={currentAdjust.orientation}
                options={orientationOptions}
                onChange={(e) => onInputChange(e, "orientation")}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>

      <Toolbar className="py-2 justify-content-end" end={footer} />
    </Dialog>
  );
}