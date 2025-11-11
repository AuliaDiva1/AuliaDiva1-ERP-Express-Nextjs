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
 * Komponen Dialog untuk Pengaturan Cetak Laporan Stok Supplier
 * @param {object} props
 * @param {boolean} props.adjustDialog
 * @param {function} props.setAdjustDialog
 * @param {Array<object>} props.dataStok - Ini adalah list data stok supplier (hasil join)
 * @param {function} props.setPdfUrl
 * @param {function} props.setFileName
 * @param {function} props.setJsPdfPreviewOpen
 * @param {object} props.dataAdjust
 * @param {function} props.setDataAdjust
 */
export default function AdjustPrintMarginStokSupplier({
  adjustDialog,
  setAdjustDialog,
  dataStok = [], // 🔹 DIUBAH: Prop untuk data stok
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
    orientation: "portrait", // Default 'portrait', 'landscape' jika perlu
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
    doc.text("LAPORAN STOK SUPPLIER", pageWidth / 2, marginTop + 5, {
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

    // Kolom disesuaikan untuk data stok supplier
    const head = [["Supplier", "Kode Barang", "Nama Barang", "Barcode", "Reorder", "Stok"]];
    const body = dataStok.map((s) => [
      s.nama_supplier || "-", // Dari join 'transaksi_supplier'
      s.kode_barcode || "-", // Dari 'master_barcode'
      s.nama_barang || "-", // Dari join 'master_barcode'
      s.barcode || "-", // Dari join 'master_barcode'
      s.reorder_point || "0",
      s.sisa_stok || "0",
    ]);

    autoTable(doc, {
      startY,
      head: head,
      body: body,
      margin: { left: marginLeft, right: marginRight },
      styles: { fontSize: 9, cellPadding: 2 },
      headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 9 },
      alternateRowStyles: { fillColor: [248, 249, 250] },
      // Atur lebar kolom jika perlu (terutama jika 'landscape')
      // columnStyles: { 
      //   0: { cellWidth: 50 }, // Supplier
      //   2: { cellWidth: 50 }  // Nama Barang
      // }
    });

    return doc.output("datauristring");
  };

  // 🔹 Diubah: Kolom & Data Excel
  const exportExcel = () => {
    const dataForExcel = dataStok.map((s) => ({
      "Supplier": s.nama_supplier,
      "Kode Barang": s.kode_barcode,
      "Nama Barang": s.nama_barang,
      "Barcode": s.barcode,
      "Reorder Point": s.reorder_point,
      "Sisa Stok": s.sisa_stok,
    }));

    const ws = XLSX.utils.json_to_sheet(dataForExcel);
    // Atur lebar kolom
    ws["!cols"] = [
      { wch: 30 }, // Supplier
      { wch: 20 }, // Kode Barang
      { wch: 30 }, // Nama Barang
      { wch: 20 }, // Barcode
      { wch: 15 }, // Reorder Point
      { wch: 15 }, // Sisa Stok
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Stok Supplier");
    XLSX.writeFile(wb, "Laporan_Stok_Supplier.xlsx"); // Nama file diubah
  };

  const handleExportPdf = async () => {
    try {
      setLoadingExport(true);
      const pdfDataUrl = await exportPDF(currentAdjust);
      setPdfUrl(pdfDataUrl);
      setFileName("Laporan_Stok_Supplier"); // Nama file diubah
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
      header="Pengaturan Cetak Laporan Stok Supplier"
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