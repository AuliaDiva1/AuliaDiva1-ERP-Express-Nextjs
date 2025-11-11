"use client";

import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { ProgressSpinner } from "primereact/progressspinner";
import dynamic from "next/dynamic";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import ToastNotifier from "../../../../../components/ToastNotifier";
import HeaderBar from "../../../../../components/headerbar";
import FilterTanggal from "../../../../../components/filterTanggal";
// 🔹 Import komponen produk
import TabelProduk from "./components/TabelProduk";
import FormProduk from "./components/FormProduk";
import AdjustPrintMarginProduk from "./print/AdjustPrintMarginProduk";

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

const DaftarProdukPage = () => {
  const toastRef = useRef(null);
  const [token, setToken] = useState("");

  const [data, setData] = useState([]); // Data yang ditampilkan (setelah filter)
  const [originalData, setOriginalData] = useState([]); // Data asli dari API
  const [loading, setLoading] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedProduk, setSelectedProduk] = useState(null);

  // State untuk semua dropdown form produk
  const [kategoriList, setKategoriList] = useState([]);
  const [gudangList, setGudangList] = useState([]);
  const [rakList, setRakList] = useState([]);
  const [supplierList, setSupplierList] = useState([]);
  const [satuanList, setSatuanList] = useState([]);
  const [barcodeList, setBarcodeList] = useState([]);

  // 🔽🔽 PERBAIKAN: State untuk filter 🔽🔽
  const [keyword, setKeyword] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  // 🔼🔼 --------------------------------- 🔼🔼

  // PDF Preview
  const [adjustDialog, setAdjustDialog] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [jsPdfPreviewOpen, setJsPdfPreviewOpen] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem("token");
    if (!t) {
      window.location.href = "/";
    } else {
      setToken(t);
      fetchProduk(t);
      fetchMasterData(t);
    }
  }, []);

  // 🔹 PERBAIKAN: Fungsi fetch produk (lebih aman)
  const fetchProduk = async (t) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/master-produk`, {
        headers: { Authorization: `Bearer ${t}` },
      });

      // 🔽🔽 PERBAIKAN: Cek '00' ATAU 'success' 🔽🔽
      if (res.data.status === "00" || res.data.status === "success") {
        const produkData = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        const sorted = produkData.sort((a, b) => a.id_produk - b.id_produk);
        setData(sorted);
        setOriginalData(sorted);
      } else {
        toastRef.current?.showToast("01", res.data.message || "Gagal mengambil data");
      }
    } catch (err) {
      console.error("Gagal mengambil data produk:", err.response || err.message);
      toastRef.current?.showToast("01", "Gagal mengambil data produk");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 PERBAIKAN: Fungsi fetchMasterData (Lebih Robust dengan allSettled & perbaikan URL)
  const fetchMasterData = async (t) => {
    const headers = { Authorization: `Bearer ${t}` };
    try {
      // 🔽🔽 PERBAIKAN: Gunakan allSettled agar tidak gagal total jika 1 API error 🔽🔽
      const results = await Promise.allSettled([
        // 🔽🔽 PERBAIKAN URL 🔽🔽
        axios.get(`${API_URL}/master-kategoribarang`, { headers }), 
        axios.get(`${API_URL}/master-gudang`, { headers }),
        axios.get(`${API_URL}/master-rak`, { headers }),
        axios.get(`${API_URL}/master-supplier`, { headers }),
        axios.get(`${API_URL}/master-satuanbarang`, { headers }), 
        // 🔼🔼 ---------------- 🔼🔼
        axios.get(`${API_URL}/master-barcode`, { headers }),
      ]);

      // Cek hasil satu per satu
      if (results[0].status === 'fulfilled' && (results[0].value.data.status === "success" || results[0].value.data.status === "00")) setKategoriList(results[0].value.data.data || []);
      if (results[1].status === 'fulfilled' && (results[1].value.data.status === "success" || results[1].value.data.status === "00")) setGudangList(results[1].value.data.data || []);
      if (results[2].status === 'fulfilled' && (results[2].value.data.status === "success" || results[2].value.data.status === "00")) setRakList(results[2].value.data.data || []);
      if (results[3].status === 'fulfilled' && (results[3].value.data.status === "success" || results[3].value.data.status === "00")) setSupplierList(results[3].value.data.data || []);
      if (results[4].status === 'fulfilled' && (results[4].value.data.status === "success" || results[4].value.data.status === "00")) setSatuanList(results[4].value.data.data || []);
      if (results[5].status === 'fulfilled' && (results[5].value.data.status === "success" || results[5].value.data.status === "00")) setBarcodeList(results[5].value.data.data || []);

    } catch (err) {
      // Ini seharusnya tidak akan terpanggil berkat allSettled, tapi untuk keamanan
      console.error("Gagal memuat data master dropdown:", err);
      toastRef.current?.showToast("01", "Gagal memuat data master untuk form");
    }
  };
  
  // 🔽🔽 PERBAIKAN: Logika filter digabung menggunakan useEffect 🔽🔽
  // Ini menggantikan 'handleSearch' dan 'handleDateFilter' Anda yang lama
  useEffect(() => {
    let filteredData = [...originalData];

    // 1. Filter berdasarkan Keyword
    if (keyword) {
      const lower = keyword.toLowerCase();
      filteredData = filteredData.filter(
        (item) =>
          item.kode_produk?.toLowerCase().includes(lower) ||
          item.nama_produk?.toLowerCase().includes(lower) ||
          item.kategori_nama?.toLowerCase().includes(lower) ||
          item.barcode_number?.toLowerCase().includes(lower)
      );
    }

    // 2. Filter berdasarkan Tanggal (dari hasil filter keyword)
    if (startDate || endDate) {
      filteredData = filteredData.filter((item) => {
        const createdDate = new Date(item.created_at);
        const from = startDate ? new Date(startDate.setHours(0, 0, 0, 0)) : null;
        const to = endDate ? new Date(endDate.setHours(23, 59, 59, 999)) : null;
        // Cek tanggal valid
        if (isNaN(createdDate.getTime())) return false; 
        return (!from || createdDate >= from) && (!to || createdDate <= to);
      });
    }
    
    setData(filteredData);
  }, [keyword, startDate, endDate, originalData]); // Dijalankan setiap filter atau data asli berubah
  
  // 🔼🔼 --------------------------------------------------- 🔼🔼

  const resetFilter = () => {
    setKeyword("");
    setStartDate(null);
    setEndDate(null);
    // Data akan otomatis ter-reset oleh useEffect di atas
  };

  // 🔽🔽 PERBAIKAN: Buat fungsi handleTambah bersih 🔽🔽
  const handleTambah = () => {
    setSelectedProduk(null);
    setDialogVisible(true);
  };
  // 🔼🔼 -------------------------------------------- 🔼🔼

  // handleEdit (Tidak berubah)
  const handleEdit = (row) => {
    setSelectedProduk(row);
    setDialogVisible(true);
  };

  // handleDelete (Tidak berubah)
  const handleDelete = (row) => {
    confirmDialog({
      message: `Apakah Anda yakin ingin menghapus produk ${row.nama_produk}?`,
      header: "Konfirmasi Hapus",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Ya",
      rejectLabel: "Batal",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          await axios.delete(`${API_URL}/master-produk/${row.id_produk}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          fetchProduk(token); // Re-fetch data
          toastRef.current?.showToast("00", "Data berhasil dihapus");
        } catch (err) {
          console.error("Gagal menghapus data:", err);
          const msg = err.response?.data?.message || "Gagal menghapus data";
          toastRef.current?.showToast("01", msg);
        }
      },
    });
  };

  // handleSave (Tidak berubah, sudah benar)
  const handleSave = async (formData) => {
    setLoading(true);
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      };

      if (selectedProduk) {
        // Edit Mode
        await axios.put(`${API_URL}/master-produk/${selectedProduk.id_produk}`, formData, { headers });
        toastRef.current?.showToast("00", "Data produk berhasil diperbarui");
      } else {
        // Add Mode
        await axios.post(`${API_URL}/master-produk`, formData, { headers });
        toastRef.current?.showToast("00", "Data produk berhasil ditambahkan");
      }
      
      fetchProduk(token); // Re-fetch data
      setDialogVisible(false);
      setSelectedProduk(null);
    } catch (err) {
      console.error("Gagal menyimpan produk:", err);
      const msg = err.response?.data?.message || "Gagal menyimpan data produk";
      toastRef.current?.showToast("01", msg);
    } finally {
      setLoading(false);
    }
  };

  // 🔽🔽 PERBAIKAN: handlePrintClick (lebih sederhana) 🔽🔽
  const handlePrintClick = () => {
    // Data (yang sudah terfilter) sudah siap di state 'data'
    setAdjustDialog(true);
  };
  // 🔼🔼 ------------------------------------------ 🔼🔼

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

      <h3 className="text-xl font-semibold mb-3">Master Daftar Produk</h3>

      {/* Filter & Toolbar */}
      <div className="flex flex-col md:flex-row justify-content-between md:items-center gap-4 mb-4">
        <FilterTanggal
          label="Filter Tanggal Dibuat"
          startDate={startDate}
          endDate={endDate}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
          handleDateFilter={() => {}} // 🔽 Dikosongkan, karena filter otomatis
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
            placeholder="Cari produk (Kode, Nama, Kategori, Barcode)"
            onSearch={setKeyword} // 🔽 Langsung panggil setKeyword
            onAddClick={handleTambah} // 🔽 Panggil handleTambah
          />
        </div>
      </div>

      {/* Tabel Produk */}
      <TabelProduk
        data={data}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Form Dialog Produk (Tidak berubah) */}
      <FormProduk
        visible={dialogVisible}
        onHide={() => {
          setDialogVisible(false);
          setSelectedProduk(null);
        }}
        onSave={handleSave}
        selectedProduk={selectedProduk}
        // Kirim semua data master
        kategoriOptions={kategoriList}
        gudangOptions={gudangList}
        rakOptions={rakList}
        supplierOptions={supplierList}
        satuanOptions={satuanList}
        barcodeOptions={barcodeList}
      />

      {/* Dialog Adjust Print Margin (Tidak berubah) */}
      <AdjustPrintMarginProduk
        adjustDialog={adjustDialog}
        setAdjustDialog={setAdjustDialog}
        dataProduk={data} // Kirim data yang sudah terfilter
        setPdfUrl={setPdfUrl}
        setFileName={setFileName}
        setJsPdfPreviewOpen={setJsPdfPreviewOpen}
      />

      {/* Dialog PDF Preview (Tidak berubah) */}
      <Dialog
        visible={jsPdfPreviewOpen}
        onHide={handleClosePdfPreview}
        modal
        maximizable
        style={{ width: "90vw", height: "90vh" }}
        header={
          <div className="flex items-center gap-2">
            <i className="pi pi-file-pdf text-red-500"></i>
            <span>Preview Laporan Daftar Produk</span>
          </div>
        }
        contentStyle={{ height: "calc(90vh - 60px)", padding: 0 }}
      >
        {pdfUrl && (
          <PDFViewer
            pdfUrl={pdfUrl}
            fileName={fileName || "laporan-produk"}
            paperSize="A4"
          />
        )}
      </Dialog>
    </div>
  );
};

export default DaftarProdukPage;