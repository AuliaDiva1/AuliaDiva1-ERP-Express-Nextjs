"use client";

import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Dialog } from "primereact/dialog";

import ToastNotifier from "@/app/components/ToastNotifier";
import CustomDataTable from "@/app/components/DataTable";
import HeaderBar from "@/app/components/headerbar";
import FormBank from "./components/FormBank";

// 🔹 Komponen Print Dinamis
const PDFViewer = dynamic(() => import("./print/PDFViewer"), { ssr: false });
const AdjustPrintMarginLaporan = dynamic(
  () => import("./print/AdjustPrintMarginLaporan"),
  { ssr: false }
);

export default function MasterBankPage() {
  const toastRef = useRef(null);
  const [bankList, setBankList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [dialogMode, setDialogMode] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState("");

  const [adjustDialog, setAdjustDialog] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [jsPdfPreviewOpen, setJsPdfPreviewOpen] = useState(false);

  const [dataAdjust, setDataAdjust] = useState({
    marginTop: 10,
    marginBottom: 10,
    marginRight: 10,
    marginLeft: 10,
    paperSize: "A4",
    orientation: "portrait",
  });

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : "";

  // 🔹 Ambil data awal
  useEffect(() => {
    if (!token) {
      window.location.href = "/";
    } else {
      fetchBank();
    }
  }, [token]);

  // 🔹 Fetch data bank
  const fetchBank = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/master-bank`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setBankList(json.data || []);
    } catch (err) {
      console.error(err);
      toastRef.current?.showToast("01", "Gagal memuat data bank");
    } finally {
      setLoading(false);
    }
  };

  // 🔍 Pencarian
  const handleSearch = (keyword) => {
    setSearchKeyword(keyword);
    if (!keyword) {
      fetchBank();
    } else {
      const filtered = bankList.filter(
        (b) =>
          b.kode?.toLowerCase().includes(keyword.toLowerCase()) ||
          b.rekening?.toLowerCase().includes(keyword.toLowerCase())
      );
      setBankList(filtered);
    }
  };

  // 💾 Simpan (Tambah/Edit)
  const handleSave = async (data) => {
    setLoading(true);
    try {
      if (dialogMode === "add") {
        await fetch(`${API_URL}/master-bank`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        toastRef.current?.showToast("00", "Data bank berhasil ditambahkan");
      } else if (dialogMode === "edit" && selectedItem) {
        await fetch(`${API_URL}/master-bank/${selectedItem.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        toastRef.current?.showToast("00", "Data bank berhasil diperbarui");
      }
      fetchBank();
      setDialogMode(null);
      setSelectedItem(null);
    } catch (err) {
      console.error(err);
      toastRef.current?.showToast("01", "Terjadi kesalahan saat menyimpan data");
    } finally {
      setLoading(false);
    }
  };

  // ❌ Hapus data bank
  const handleDelete = (row) => {
    confirmDialog({
      message: `Yakin ingin menghapus bank "${row.kode}"?`,
      header: "Konfirmasi Hapus",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Hapus",
      rejectLabel: "Batal",
      acceptClassName: "p-button-danger",
      accept: async () => {
        setLoading(true);
        try {
          await fetch(`${API_URL}/master-bank/${row.id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          toastRef.current?.showToast("00", "Data bank berhasil dihapus");
          fetchBank();
        } catch (err) {
          console.error(err);
          toastRef.current?.showToast("01", "Gagal menghapus data bank");
        } finally {
          setLoading(false);
        }
      },
    });
  };

  // 🧩 Kolom DataTable
  const columns = [
    { field: "id", header: "ID", style: { width: "60px", textAlign: "center" } },
    { field: "kode", header: "Kode Bank", style: { width: "120px" } },
    { field: "rekening", header: "Rekening", style: { width: "200px" } },
    {
      field: "penarikan_tunai",
      header: "Penarikan Tunai",
      body: (row) => (row.penarikan_tunai ? "Ya" : "Tidak"),
      style: { width: "150px", textAlign: "center" },
    },
    { field: "administrasi", header: "Administrasi", style: { width: "120px" } },
    { field: "keterangan", header: "Keterangan", style: { minWidth: "200px" } },
    {
      header: "Aksi",
      body: (row) => (
        <div className="flex gap-2 justify-center">
          <Button
            icon="pi pi-pencil"
            size="small"
            severity="warning"
            onClick={() => {
              setSelectedItem(row);
              setDialogMode("edit");
            }}
          />
          <Button
            icon="pi pi-trash"
            size="small"
            severity="danger"
            onClick={() => handleDelete(row)}
          />
        </div>
      ),
      style: { width: "120px" },
    },
  ];

  return (
    <div className="card p-4">
      <HeaderBar title="Master Bank" />
      <ToastNotifier ref={toastRef} />
      <ConfirmDialog />

      {/* 🔹 Toolbar Atas */}
      <div className="flex justify-between items-center mb-3 flex-wrap gap-3">
        <div className="flex gap-2">
          <Button
            label="Tambah Bank"
            icon="pi pi-plus"
            severity="info"
            onClick={() => {
              setDialogMode("add");
              setSelectedItem(null);
            }}
          />
          <Button
            icon="pi pi-print"
            severity="warning"
            onClick={() => setAdjustDialog(true)}
          />
        </div>

        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            value={searchKeyword}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Cari kode atau rekening..."
            className="w-64"
          />
        </span>
      </div>

      {/* 🔹 Tabel Data */}
      <CustomDataTable data={bankList} loading={loading} columns={columns} />

      {/* 🔹 Form Tambah/Edit */}
      <FormBank
        visible={dialogMode !== null}
        onHide={() => {
          setDialogMode(null);
          setSelectedItem(null);
        }}
        selectedBank={selectedItem}
        onSave={handleSave}
      />

      {/* 🔹 Dialog Print */}
      <AdjustPrintMarginLaporan
        adjustDialog={adjustDialog}
        setAdjustDialog={setAdjustDialog}
        dataBank={bankList}
        setPdfUrl={setPdfUrl}
        setFileName={setFileName}
        setJsPdfPreviewOpen={setJsPdfPreviewOpen}
        dataAdjust={dataAdjust}
        setDataAdjust={setDataAdjust}
      />

      {/* 🔹 Preview PDF */}
      <Dialog
        visible={jsPdfPreviewOpen}
        onHide={() => setJsPdfPreviewOpen(false)}
        modal
        style={{ width: "90vw", height: "90vh" }}
        header="Preview Laporan Bank"
        blockScroll
      >
        <PDFViewer pdfUrl={pdfUrl} fileName={fileName} />
      </Dialog>
    </div>
  );
}
