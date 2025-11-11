"use client";

import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { ProgressSpinner } from "primereact/progressspinner";
import dynamic from "next/dynamic";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import ToastNotifier from "../../../../components/ToastNotifier";
import HeaderBar from "../../../../components/headerbar";
import FilterTanggal from "../../../../components/filterTanggal";

// 🔹 Import komponen bahan baku (Asumsikan nama file ini ada)
import TabelBahanBaku from "./components/TabelBahanBaku"; 
import FormBahanBaku from "./components/FormBahanBaku";
import AdjustPrintMarginBahanBaku from "./print/AdjustPrintMarginBahanBaku";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Dynamic import PDFViewer
const PDFViewer = dynamic(() => import("./print/PDFViewer"), {
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <ProgressSpinner style={{ width: "50px", height: "50px" }} strokeWidth="4" />
    </div>
  ),
  ssr: false,
});

/**
 * ==========================================================
 * KOMPONEN UTAMA: DaftarBahanBakuPage
 * ==========================================================
 */
const DaftarBahanBakuPage = () => {
  const toastRef = useRef(null);
  const [token, setToken] = useState("");

  const [data, setData] = useState([]); // Data Bahan Baku yang ditampilkan (setelah filter)
  const [originalData, setOriginalData] = useState([]); // Data Bahan Baku asli dari API
  const [loading, setLoading] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedBahanBaku, setSelectedBahanBaku] = useState(null); // 🔽 DIUBAH: selectedBahanBaku

  // State untuk semua dropdown form bahan baku
  const [kategoriList, setKategoriList] = useState([]);
  const [gudangList, setGudangList] = useState([]);
  const [rakList, setRakList] = useState([]);
  const [satuanList, setSatuanList] = useState([]); 
  const [barcodeList, setBarcodeList] = useState([]); // Barcode mungkin masih relevan

  // State untuk filter
  const [keyword, setKeyword] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  useEffect(() => {
    const t = localStorage.getItem("token");
    if (!t) {
      window.location.href = "/";
    } else {
      setToken(t);
      fetchBahanBaku(t); // 🔽 DIUBAH: fetchBahanBaku
      fetchMasterData(t);
    }
  }, []);

  // 🔹 Fungsi fetch Bahan Baku
  const fetchBahanBaku = async (t) => {
    setLoading(true);
    try {
      // 🔽 DIUBAH: Endpoint API
      const res = await axios.get(`${API_URL}/master-bahanbaku`, {
        headers: { Authorization: `Bearer ${t}` },
      });

      if (res.data.status === "00" || res.data.status === "success") {
        const bbData = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        // 🔽 DIUBAH: Sorting berdasarkan ID bahan baku (asumsi 'id' atau 'id_bahan_baku' adalah primary key, menggunakan 'id' sesuai skema tunggal)
        const sorted = bbData.sort((a, b) => a.id - b.id); 
        setData(sorted);
        setOriginalData(sorted);
      } else {
        toastRef.current?.showToast("01", res.data.message || "Gagal mengambil data");
      }
    } catch (err) {
      console.error("Gagal mengambil data bahan baku:", err.response || err.message);
      toastRef.current?.showToast("01", "Gagal mengambil data bahan baku");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Fungsi fetchMasterData (Disesuaikan untuk Bahan Baku)
  const fetchMasterData = async (t) => {
    const headers = { Authorization: `Bearer ${t}` };
    try {
      const results = await Promise.allSettled([
        axios.get(`${API_URL}/master-kategoribarang`, { headers }), // 🔽 DIUBAH: Kategori Bahan Baku
        axios.get(`${API_URL}/master-gudang`, { headers }),
        axios.get(`${API_URL}/master-rak`, { headers }),
        axios.get(`${API_URL}/master-satuanbarang`, { headers }), // 🔽 DIUBAH: Satuan Bahan Baku
        axios.get(`${API_URL}/master-barcode`, { headers }),
      ]);

      // Cek hasil satu per satu (Index disesuaikan karena Supplier List dihapus dari Bahan Baku)
      if (results[0].status === 'fulfilled' && (results[0].value.data.status === "success" || results[0].value.data.status === "00")) setKategoriList(results[0].value.data.data || []);
      if (results[1].status === 'fulfilled' && (results[1].value.data.status === "success" || results[1].value.data.status === "00")) setGudangList(results[1].value.data.data || []);
      if (results[2].status === 'fulfilled' && (results[2].value.data.status === "success" || results[2].value.data.status === "00")) setRakList(results[2].value.data.data || []);
      if (results[3].status === 'fulfilled' && (results[3].value.data.status === "success" || results[3].value.data.status === "00")) setSatuanList(results[3].value.data.data || []);
      if (results[4].status === 'fulfilled' && (results[4].value.data.status === "success" || results[4].value.data.status === "00")) setBarcodeList(results[4].value.data.data || []);

    } catch (err) {
      console.error("Gagal memuat data master dropdown:", err);
      toastRef.current?.showToast("01", "Gagal memuat data master untuk form");
    }
  };
  
  // 🔽 Logika filter (digabung menggunakan useEffect) 🔽
  useEffect(() => {
    let filteredData = [...originalData];

    // 1. Filter berdasarkan Keyword
    if (keyword) {
      const lower = keyword.toLowerCase();
      filteredData = filteredData.filter(
        (item) =>
          item.kode?.toLowerCase().includes(lower) || // 🔽 DIUBAH: kode
          item.nama_produk?.toLowerCase().includes(lower) ||
          item.kode_kategori?.toLowerCase().includes(lower) || // 🔽 DIUBAH: kode_kategori
          item.kode_barcode?.toLowerCase().includes(lower) // 🔽 DIUBAH: kode_barcode
      );
    }

    // 2. Filter berdasarkan Tanggal (dari hasil filter keyword)
    if (startDate || endDate) {
      filteredData = filteredData.filter((item) => {
        const createdDate = new Date(item.created_at);
        const from = startDate ? new Date(startDate.setHours(0, 0, 0, 0)) : null;
        const to = endDate ? new Date(endDate.setHours(23, 59, 59, 999)) : null;
        
        if (isNaN(createdDate.getTime())) return false; 
        return (!from || createdDate >= from) && (!to || createdDate <= to);
      });
    }
    
    setData(filteredData);
  }, [keyword, startDate, endDate, originalData]); 
  
  // 🔼 --------------------------------------------------- 🔼

  const resetFilter = () => {
    setKeyword("");
    setStartDate(null);
    setEndDate(null);
  };

  // 🔽 Fungsi handleTambah
  const handleTambah = () => {
    setSelectedBahanBaku(null);
    setDialogVisible(true);
  };
  // 🔼

  // handleEdit
  const handleEdit = (row) => {
    setSelectedBahanBaku(row);
    setDialogVisible(true);
  };

  // handleDelete
  const handleDelete = (row) => {
    confirmDialog({
      message: `Apakah Anda yakin ingin menghapus bahan baku ${row.nama_produk}?`,
      header: "Konfirmasi Hapus",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Ya",
      rejectLabel: "Batal",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          // 🔽 DIUBAH: Endpoint API dan ID
          await axios.delete(`${API_URL}/master-bahanbaku/${row.id}`, { 
            headers: { Authorization: `Bearer ${token}` },
          });
          fetchBahanBaku(token); // Re-fetch data
          toastRef.current?.showToast("00", "Data berhasil dihapus");
        } catch (err) {
          console.error("Gagal menghapus data:", err);
          const msg = err.response?.data?.message || "Gagal menghapus data";
          toastRef.current?.showToast("01", msg);
        }
      },
    });
  };

  // handleSave
  const handleSave = async (formData) => {
    setLoading(true);
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      };

      if (selectedBahanBaku) {
        // Edit Mode
        // 🔽 DIUBAH: Endpoint API dan ID
        await axios.put(`${API_URL}/master-bahanbaku/${selectedBahanBaku.id}`, formData, { headers }); 
        toastRef.current?.showToast("00", "Data bahan baku berhasil diperbarui");
      } else {
        // Add Mode
        // 🔽 DIUBAH: Endpoint API
        await axios.post(`${API_URL}/master-bahanbaku`, formData, { headers }); 
        toastRef.current?.showToast("00", "Data bahan baku berhasil ditambahkan");
      }
      
      fetchBahanBaku(token); // Re-fetch data
      setDialogVisible(false);
      setSelectedBahanBaku(null);
    } catch (err) {
      console.error("Gagal menyimpan bahan baku:", err);
      const msg = err.response?.data?.message || "Gagal menyimpan data bahan baku";
      toastRef.current?.showToast("01", msg);
    } finally {
      setLoading(false);
    }
  };

  // 🔽 handlePrintClick
  const handlePrintClick = () => {
    setAdjustDialog(true);
  };
  // 🔼

  // PDF Preview States
  const [adjustDialog, setAdjustDialog] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [jsPdfPreviewOpen, setJsPdfPreviewOpen] = useState(false);

  const handleClosePdfPreview = () => {
    setJsPdfPreviewOpen(false);
    setTimeout(() => {
      setPdfUrl("");
    }, 300);
  };

  return (
    <div className="card">
      <ToastNotifier ref={toastRef} />
      <ConfirmDialog />

      <h3 className="text-xl font-semibold mb-3">Master Daftar Bahan Baku</h3> {/* 🔽 DIUBAH: Judul */}

      {/* Filter & Toolbar */}
      <div className="flex flex-col md:flex-row justify-content-between md:items-center gap-4 mb-4">
        <FilterTanggal
          label="Filter Tanggal Dibuat"
          startDate={startDate}
          endDate={endDate}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
          handleDateFilter={() => {}} 
          resetFilter={resetFilter}
        />

        <div className="flex items-center justify-end gap-2">
          <Button
            icon="pi pi-print"
            className="p-button-warning mt-3"
            tooltip="Cetak Laporan"
            onClick={handlePrintClick}
            disabled={data.length === 0}
          />

          <HeaderBar
            title=""
            // 🔽 DIUBAH: Placeholder
            placeholder="Cari bahan baku (Kode, Nama, Kategori, Barcode)" 
            onSearch={setKeyword} 
            onAddClick={handleTambah} 
          />
        </div>
      </div>

      {/* Tabel Bahan Baku */}
      <TabelBahanBaku
        data={data}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Form Dialog Bahan Baku */}
      <FormBahanBaku
        visible={dialogVisible}
        onHide={() => {
          setDialogVisible(false);
          setSelectedBahanBaku(null);
        }}
        onSave={handleSave}
        selectedBahanBaku={selectedBahanBaku} // 🔽 DIUBAH: selectedBahanBaku
        // Kirim semua data master
        kategoriOptions={kategoriList}
        gudangOptions={gudangList}
        rakOptions={rakList}
        satuanOptions={satuanList}
        barcodeOptions={barcodeList}
      />

      {/* Dialog Adjust Print Margin */}
      <AdjustPrintMarginBahanBaku // 🔽 DIUBAH: Komponen
        adjustDialog={adjustDialog}
        setAdjustDialog={setAdjustDialog}
        dataBahanBaku={data} // 🔽 DIUBAH: Kirim data bahan baku
        setPdfUrl={setPdfUrl}
        setFileName={setFileName}
        setJsPdfPreviewOpen={setJsPdfPreviewOpen}
      />

      {/* Dialog PDF Preview (Tidak berubah, hanya header) */}
      <Dialog
        visible={jsPdfPreviewOpen}
        onHide={handleClosePdfPreview}
        modal
        maximizable
        style={{ width: "90vw", height: "90vh" }}
        header={
          <div className="flex items-center gap-2">
            <i className="pi pi-file-pdf text-red-500"></i>
            <span>Preview Laporan Daftar Bahan Baku</span> {/* 🔽 DIUBAH: Header */}
          </div>
        }
        contentStyle={{ height: "calc(90vh - 60px)", padding: 0 }}
      >
        {pdfUrl && (
          <PDFViewer
            pdfUrl={pdfUrl}
            fileName={fileName || "laporan-bahanbaku"}
            paperSize="A4"
          />
        )}
      </Dialog>
    </div>
  );
};

export default DaftarBahanBakuPage;