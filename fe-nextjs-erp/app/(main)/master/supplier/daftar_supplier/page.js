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
// 🔹 DIUBAH: Import komponen supplier
import TabelSupplier from "./components/TabelSupplier";
import FormDaftarSupplier from "./components/FormDaftarSupplier";
import AdjustPrintMarginSupplier from "./print/AdjustPrintMarginSupplier";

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

// 🔹 DIUBAH: Nama komponen
const DaftarSupplierPage = () => {
  const toastRef = useRef(null);
  const [token, setToken] = useState("");

  const [data, setData] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);

  // 🔹 DIUBAH: State untuk supplier
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  // 🔹 BARU: State untuk dropdown form
  const [jenisSupplierList, setJenisSupplierList] = useState([]);

  // Filter tanggal (akan kita gunakan untuk 'created_at')
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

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
      fetchSupplier(t); // 🔹 DIUBAH
      fetchJenisSupplier(t); // 🔹 BARU
    }
  }, []);

  // 🔹 DIUBAH: Fungsi fetch supplier
  const fetchSupplier = async (t) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/master-supplier`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      // (Asumsi status sukses adalah 'success' dari controller sebelumnya)
      if (res.data.status === "success") {
        const supplierData = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        // 🔹 DIUBAH: Sort by id
        const sorted = supplierData.sort((a, b) => a.id - b.id);
        setData(sorted);
        setOriginalData(sorted);
      } else {
        toastRef.current?.showToast("01", res.data.message || "Gagal mengambil data");
      }
    } catch (err) {
      console.error("Gagal mengambil data supplier:", err);
      toastRef.current?.showToast("01", "Gagal mengambil data supplier");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 BARU: Fungsi fetch jenis supplier untuk form
  const fetchJenisSupplier = async (t) => {
    try {
      const res = await axios.get(`${API_URL}/master-jenis-supplier`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (res.data.status === "success") {
        setJenisSupplierList(res.data.data || []);
      } else {
        toastRef.current?.showToast("01", "Gagal memuat list jenis supplier");
      }
    } catch (err) {
      console.error("Gagal mengambil data jenis supplier:", err);
      toastRef.current?.showToast("01", "Gagal memuat list jenis supplier");
    }
  };

  // 🔹 DIUBAH: Logika search
  const handleSearch = (keyword) => {
    if (!keyword) {
      setData(originalData);
    } else {
      const lower = keyword.toLowerCase();
      const filtered = originalData.filter(
        (item) =>
          item.kode_supplier?.toLowerCase().includes(lower) ||
          item.nama_supplier?.toLowerCase().includes(lower) ||
          item.jenis_supplier_keterangan?.toLowerCase().includes(lower) ||
          item.pic?.toLowerCase().includes(lower) ||
          item.telepon?.toLowerCase().includes(lower)
      );
      setData(filtered);
    }
  };

  // 🔹 DIUBAH: Filter tanggal (berdasarkan created_at)
  const handleDateFilter = () => {
    if (!startDate && !endDate) return setData(originalData);
    const filtered = originalData.filter((item) => {
      const createdDate = new Date(item.created_at); // 🔹 DIUBAH
      const from = startDate ? new Date(startDate.setHours(0, 0, 0, 0)) : null;
      const to = endDate ? new Date(endDate.setHours(23, 59, 59, 999)) : null;
      return (!from || createdDate >= from) && (!to || createdDate <= to);
    });
    setData(filtered);
  };

  const resetFilter = () => {
    setStartDate(null);
    setEndDate(null);
    setData(originalData);
  };

  // 🔹 DIUBAH: handleEdit
  const handleEdit = (row) => {
    setSelectedSupplier(row);
    setDialogVisible(true);
  };

  // 🔹 DIUBAH: handleDelete
  const handleDelete = (row) => {
    confirmDialog({
      message: `Apakah Anda yakin ingin menghapus supplier ${row.nama_supplier}?`,
      header: "Konfirmasi Hapus",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Ya",
      rejectLabel: "Batal",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          await axios.delete(`${API_URL}/master-supplier/${row.id}`, { // 🔹 DIUBAH
            headers: { Authorization: `Bearer ${token}` },
          });
          fetchSupplier(token); // 🔹 DIUBAH
          toastRef.current?.showToast("00", "Data berhasil dihapus");
        } catch (err) {
          console.error("Gagal menghapus data:", err);
          const msg = err.response?.data?.message || "Gagal menghapus data";
          toastRef.current?.showToast("01", msg);
        }
      },
    });
  };

  const handlePrintClick = () => {
    handleDateFilter(); // Terapkan filter tanggal sebelum cetak
    setAdjustDialog(true);
  };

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

      {/* 🔹 DIUBAH: Judul */}
      <h3 className="text-xl font-semibold mb-3">Master Daftar Supplier</h3>

      {/* Filter & Toolbar */}
      <div className="flex flex-col md:flex-row justify-content-between md:items-center gap-4 mb-4">
        {/* 🔹 DIUBAH: Label filter tanggal (opsional) */}
        <FilterTanggal
          label="Filter Tanggal Dibuat" // (Opsional: tambahkan label jika komponen FilterTanggal mendukung)
          startDate={startDate}
          endDate={endDate}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
          handleDateFilter={handleDateFilter}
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
            // 🔹 DIUBAH: Placeholder
            placeholder="Cari supplier (Kode, Nama, Jenis, PIC)"
            onSearch={handleSearch}
            onAddClick={() => {
              setSelectedSupplier(null); // 🔹 DIUBAH
              setDialogVisible(true);
            }}
          />
        </div>
      </div>

      {/* 🔹 DIUBAH: Tabel Supplier */}
      <TabelSupplier
        data={data}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* 🔹 DIUBAH: Form Dialog Supplier */}
      <FormDaftarSupplier
        visible={dialogVisible}
        onHide={() => {
          setDialogVisible(false);
          setSelectedSupplier(null); // 🔹 DIUBAH
        }}
        selectedSupplier={selectedSupplier} // 🔹 DIUBAH
        // (Asumsi FormDaftarSupplier menangani save logic internal)
        token={token}
        reloadData={() => fetchSupplier(token)} // 🔹 DIUBAH
        toastRef={toastRef}
        jenisSupplierList={jenisSupplierList} // 🔹 BARU: Pass data jenis
      />

      {/* 🔹 DIUBAH: Dialog Adjust Print Margin */}
      <AdjustPrintMarginSupplier
        adjustDialog={adjustDialog}
        setAdjustDialog={setAdjustDialog}
        dataSupplier={data} // 🔹 DIUBAH: Kirim data supplier
        setPdfUrl={setPdfUrl}
        setFileName={setFileName}
        setJsPdfPreviewOpen={setJsPdfPreviewOpen}
      />

      {/* Dialog PDF Preview */}
      <Dialog
        visible={jsPdfPreviewOpen}
        onHide={handleClosePdfPreview}
        modal
        maximizable
        style={{ width: "90vw", height: "90vh" }}
        header={
          <div className="flex items-center gap-2">
            <i className="pi pi-file-pdf text-red-500"></i>
            {/* 🔹 DIUBAH: Header dialog */}
            <span>Preview Laporan Daftar Supplier</span>
          </div>
        }
        contentStyle={{ height: "calc(90vh - 60px)", padding: 0 }}
      >
        {pdfUrl && (
          <PDFViewer
            pdfUrl={pdfUrl}
            fileName={fileName || "laporan-supplier"} // 🔹 DIUBAH
            paperSize="A4"
          />
        )}
      </Dialog>
    </div>
  );
};

export default DaftarSupplierPage;