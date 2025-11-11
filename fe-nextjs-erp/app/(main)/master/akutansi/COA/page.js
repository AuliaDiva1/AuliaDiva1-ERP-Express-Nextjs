// File: app/master/coa/Page.js (atau nama file Anda)

"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import axios from "axios";
import dynamic from "next/dynamic";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";

import ToastNotifier from "@/app/components/ToastNotifier";
import CustomDataTable from "@/app/components/DataTable";
import HeaderBar from "@/app/components/headerbar";
// 🔹 DIUBAH: Import form COA
import FormCOA from "./components/FormCOA";
// 🔹 DIUBAH: Import print COA
import AdjustPrintMarginCOA from "./print/AdjustPrintMarginCOA";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PDFViewer = dynamic(() => import("./print/PDFViewer"), {
  ssr: false,
  loading: () => <p>Memuat preview...</p>,
});

// 🔹 DIUBAH: Nama Halaman
export default function MasterCoaPage() {
  const toastRef = useRef(null);
  const [token, setToken] = useState("");
  // 🔹 DIUBAH: State utama
  const [coaList, setCoaList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  // 🔹 DIUBAH: State terpilih
  const [selectedCoa, setSelectedCoa] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState("");

  // State cetak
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
    orientation: "portrait", // COA lebih cocok portrait
  });

  // 🔹 Ambil token & data awal
  useEffect(() => {
    const t = localStorage.getItem("token");
    if (!t) {
      window.location.href = "/";
      return;
    }
    setToken(t);
    fetchData(t);
  }, []);

  // 🔹 DIUBAH: Ambil data COA dari API
  const fetchData = async (t) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/master-coa`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      // Urutkan berdasarkan kode rekening agar hierarki benar
      const sortedData = (res.data?.data || []).sort((a, b) =>
        a.kode_rekening.localeCompare(b.kode_rekening)
      );
      setCoaList(sortedData);
    } catch (err) {
      console.error("Fetch Error:", err);
      toastRef.current?.showToast("01", "Gagal memuat data rekening (COA)");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 DIUBAH: Filter pencarian
  const filteredData = useMemo(() => {
    if (!searchKeyword) return coaList;
    const lower = searchKeyword.toLowerCase();
    return coaList.filter(
      (s) =>
        s.kode_rekening?.toLowerCase().includes(lower) ||
        s.keterangan?.toLowerCase().includes(lower) ||
        s.kelompok_rekening?.toLowerCase().includes(lower)
    );
  }, [coaList, searchKeyword]);

  // 🔹 DIUBAH: Simpan / Update
  const handleSave = async (data) => {
    try {
      if (selectedCoa) {
        // Update
        await axios.put(`${API_URL}/master-coa/${selectedCoa.id}`, data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toastRef.current?.showToast("00", "Data rekening berhasil diperbarui");
      } else {
        // Create
        await axios.post(`${API_URL}/master-coa`, data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toastRef.current?.showToast("00", "Data rekening berhasil ditambahkan");
      }

      fetchData(token); // Refetch data
      setDialogVisible(false);
      setSelectedCoa(null); // 🔹 DIUBAH
    } catch (err) {
      console.error("Save Error:", err);
      const msg = err.response?.data?.message || "Gagal menyimpan data";
      toastRef.current?.showToast("01", msg);
    }
  };

  // 🔹 DIUBAH: Edit
  const handleEdit = (row) => {
    setSelectedCoa(row); // 🔹 DIUBAH
    setDialogVisible(true);
  };

  // 🔹 DIUBAH: Hapus
  const handleDelete = (row) => {
    confirmDialog({
      message: `Yakin ingin menghapus Rekening: ${row.keterangan} (${row.kode_rekening})?`,
      header: "Konfirmasi Hapus",
      icon: "pi pi-exclamation-triangle",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          await axios.delete(`${API_URL}/master-coa/${row.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          toastRef.current?.showToast("00", "Rekening berhasil dihapus");
          fetchData(token); // Refetch data
        } catch (err) {
          console.error("Delete Error:", err);
          const msg = err.response?.data?.message || "Gagal menghapus data";
          toastRef.current?.showToast("01", msg);
        }
      },
    });
  };

  // 🔹 DIUBAH: Kolom tabel (dengan style hierarki)
  const columns = [
    {
      field: "kode_rekening",
      header: "Kode Rekening",
      style: { minWidth: "200px" },
      body: (row) => {
        // Hitung level indentasi berdasarkan jumlah titik
        const level = (row.kode_rekening?.match(/\./g) || []).length;
        const padding = level * 25 + 8; // 25px per level + 8px base
        const isInduk = row.jenis_rekening === "Induk";
        return (
          <span style={{ paddingLeft: `${padding}px`, fontWeight: isInduk ? 600 : 400 }}>
            {row.kode_rekening}
          </span>
        );
      },
    },
    {
      field: "keterangan",
      header: "Keterangan",
      style: { minWidth: "300px" },
      body: (row) =>
        row.jenis_rekening === "Induk" ? (
          <strong>{row.keterangan}</strong>
        ) : (
          row.keterangan
        ),
    },
    {
      field: "jenis_rekening",
      header: "Jenis",
      style: { width: "100px" },
    },
    {
      field: "kelompok_rekening",
      header: "Kelompok",
      style: { width: "120px" },
    },
    {
      header: "Aksi",
      body: (row) => (
        <div className="flex gap-2 justify-center">
          <Button
            icon="pi pi-pencil"
            size="small"
            severity="warning"
            onClick={() => handleEdit(row)}
            tooltip="Edit"
          />
          <Button
            icon="pi pi-trash"
            size="small"
            severity="danger"
            onClick={() => handleDelete(row)}
            tooltip="Hapus"
          />
        </div>
      ),
      style: { width: "120px", textAlign: "center" },
    },
  ];

  return (
    <div className="card p-4">
      <ToastNotifier ref={toastRef} />
      <ConfirmDialog />

      {/* 🔹 DIUBAH: Judul */}
      <h3 className="text-xl font-semibold mb-3">Master Rekening (COA)</h3>

      <div className="flex justify-end items-center mb-3 gap-3 flex-wrap">
        <Button
          icon="pi pi-print"
          severity="warning"
          tooltip="Atur & Cetak Laporan COA"
          onClick={() => setAdjustDialog(true)}
        />

        <HeaderBar
          title=""
          // 🔹 DIUBAH: Placeholder
          placeholder="Cari kode / keterangan / kelompok..."
          onSearch={setSearchKeyword}
          onAddClick={() => {
            setSelectedCoa(null); // 🔹 DIUBAH
            setDialogVisible(true);
          }}
        />
      </div>

      <CustomDataTable data={filteredData} loading={loading} columns={columns} />

      {/* 🔹 DIUBAH: Form Dialog */}
      <FormCOA
        visible={dialogVisible}
        onHide={() => {
          setDialogVisible(false);
          setSelectedCoa(null); // 🔹 DIUBAH
        }}
        selectedCoa={selectedCoa} // 🔹 DIUBAH
        onSave={handleSave}
        // 🔹 BARU: Pass data coaList untuk dropdown parent
        coaList={coaList}
      />

      {/* 🔹 DIUBAH: Dialog Cetak */}
      <AdjustPrintMarginCOA
        adjustDialog={adjustDialog}
        setAdjustDialog={setAdjustDialog}
        dataCoa={filteredData} // Gunakan prop 'dataCoa'
        setPdfUrl={setPdfUrl}
        setFileName={setFileName}
        setJsPdfPreviewOpen={setJsPdfPreviewOpen}
        dataAdjust={dataAdjust}
        setDataAdjust={setDataAdjust}
      />

      {/* 🔹 DIUBAH: Preview PDF */}
      <Dialog
        visible={jsPdfPreviewOpen}
        onHide={() => setJsPdfPreviewOpen(false)}
        modal
        style={{ width: "90vw", height: "90vh" }}
        header="Preview Laporan Master COA"
      >
        <PDFViewer pdfUrl={pdfUrl} fileName={fileName} />
      </Dialog>
    </div>
  );
}