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
 * Komponen Dialog untuk Pengaturan Cetak Laporan Master COA
 * @param {object} props
 * @param {boolean} props.adjustDialog
 * @param {function} props.setAdjustDialog
 * @param {Array<object>} props.dataCoa - Ini adalah list data COA
 * @param {function} props.setPdfUrl
 * @param {function} props.setFileName
 * @param {function} props.setJsPdfPreviewOpen
 * @param {object} props.dataAdjust
 * @param {function} props.setDataAdjust
 */
export default function AdjustPrintMarginCOA({
  adjustDialog,
  setAdjustDialog,
  dataCoa = [], // 🔹 DIUBAH: Prop untuk data COA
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
    doc.text("LAPORAN MASTER REKENING (COA)", pageWidth / 2, marginTop + 5, {
      align: "center",
    });

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80, 80, 80);
    doc.text(
      "Sistem Akuntansi & Inventori — PT Contoh Teknologi", // Subjudul disesuaikan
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

    // Kolom disesuaikan untuk data COA
    const head = [["Kode Rekening", "Keterangan", "Jenis", "Kelompok"]];
    const body = dataCoa.map((s) => [
      s.kode_rekening || "-",
      s.keterangan || "-",
      s.jenis_rekening || "-",
      s.kelompok_rekening || "-",
    ]);

    autoTable(doc, {
      startY,
      head: head,
      body: body,
      margin: { left: marginLeft, right: marginRight },
      styles: { fontSize: 9, cellPadding: 2 },
      headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 9 },
      alternateRowStyles: { fillColor: [248, 249, 250] },
      // Atur style agar kode rekening tidak terlalu lebar
      columnStyles: { 
        0: { cellWidth: 35 }, // Kode
        1: { cellWidth: 'auto' }, // Keterangan
        2: { cellWidth: 25 }, // Jenis
        3: { cellWidth: 25 }  // Kelompok
      }
    });

    return doc.output("datauristring");
  };

  // 🔹 Diubah: Kolom & Data Excel
  const exportExcel = () => {
    const dataForExcel = dataCoa.map((s) => ({
      "Kode Rekening": s.kode_rekening,
      "Keterangan": s.keterangan,
      "Jenis Rekening": s.jenis_rekening,
      "Kelompok Rekening": s.kelompok_rekening,
      "ID Induk (parent_id)": s.parent_id,
      "Status": s.status ? "Aktif" : "Non-Aktif",
    }));

    const ws = XLSX.utils.json_to_sheet(dataForExcel);
    // Atur lebar kolom
    ws["!cols"] = [
      { wch: 20 }, // Kode Rekening
      { wch: 35 }, // Keterangan
      { wch: 15 }, // Jenis Rekening
      { wch: 15 }, // Kelompok Rekening
      { wch: 20 }, // ID Induk
      { wch: 10 }, // Status
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Master COA");
    XLSX.writeFile(wb, "Laporan_Master_COA.xlsx"); // Nama file diubah
  };

  const handleExportPdf = async () => {
    try {
      setLoadingExport(true);
      const pdfDataUrl = await exportPDF(currentAdjust);
      setPdfUrl(pdfDataUrl);
      setFileName("Laporan_Master_COA"); // Nama file diubah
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
      header="Pengaturan Cetak Laporan Master Rekening (COA)"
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