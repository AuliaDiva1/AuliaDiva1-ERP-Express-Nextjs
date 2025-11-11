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
// 🔹 DIUBAH: Import form stok supplier
import FormStokSupplier from "./components/FormStokSupplier";
// 🔹 DIUBAH: Import print stok supplier
import AdjustPrintMarginStokSupplier from "./print/AdjustPrintMarginStokSupplier";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PDFViewer = dynamic(() => import("./print/PDFViewer"), {
  ssr: false,
  loading: () => <p>Memuat preview...</p>,
});

// 🔹 DIUBAH: Nama Halaman
export default function DaftarStokSupplierPage() {
  const toastRef = useRef(null);
  const [token, setToken] = useState("");
  // 🔹 DIUBAH: State utama
  const [stokList, setStokList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  // 🔹 DIUBAH: State terpilih
  const [selectedStok, setSelectedStok] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState("");

  // 🔹 BARU: State untuk data dropdown form
  const [supplierList, setSupplierList] = useState([]);
  const [barcodeList, setBarcodeList] = useState([]);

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
    orientation: "landscape", // Stok supplier lebih cocok landscape
  });

  // 🔹 Ambil token & data awal
  useEffect(() => {
    const t = localStorage.getItem("token");
    if (!t) {
      window.location.href = "/";
      return;
    }
    setToken(t);
    fetchStokData(t); // 🔹 DIUBAH: Fetch data utama
    fetchSupplierDropdown(t); // 🔹 BARU: Fetch data supplier
    fetchBarcodeDropdown(t); // 🔹 BARU: Fetch data barcode
  }, []);

  // 🔹 DIUBAH: Ambil data stok (JOIN) dari API
  const fetchStokData = async (t) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/master-stok-supplier`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      const sortedData = (res.data?.data || []).sort((a, b) => a.id - b.id);
      setStokList(sortedData);
    } catch (err) {
      console.error("Fetch Error:", err);
      toastRef.current?.showToast("01", "Gagal memuat data stok supplier");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 BARU: Ambil data supplier untuk form
  const fetchSupplierDropdown = async (t) => {
    try {
      const res = await axios.get(`${API_URL}/master-supplier`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      setSupplierList(res.data?.data || []);
    } catch (err) {
      console.error("Fetch Supplier Dropdown Error:", err);
    }
  };

  // 🔹 BARU: Ambil data barcode/barang untuk form
  const fetchBarcodeDropdown = async (t) => {
    try {
      // (Asumsi endpoint ini ada)
      const res = await axios.get(`${API_URL}/master-barcode`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      setBarcodeList(res.data?.data || []);
    } catch (err) {
      console.error("Fetch Barcode Dropdown Error:", err);
    }
  };


  // 🔹 DIUBAH: Filter pencarian
  const filteredData = useMemo(() => {
    if (!searchKeyword) return stokList;
    const lower = searchKeyword.toLowerCase();
    return stokList.filter(
      (s) =>
        s.nama_supplier?.toLowerCase().includes(lower) || // Dari join
        s.nama_barang?.toLowerCase().includes(lower) || // Dari join
        s.kode_barcode?.toLowerCase().includes(lower) || // Dari join
        s.barcode?.toLowerCase().includes(lower) // Dari join
    );
  }, [stokList, searchKeyword]);

  // 🔹 DIUBAH: Simpan / Update
  const handleSave = async (data) => {
    try {
      if (selectedStok) {
        // Update
        await axios.put(`${API_URL}/master-stok-supplier/${selectedStok.id}`, data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toastRef.current?.showToast("00", "Data stok supplier berhasil diperbarui");
      } else {
        // Create
        await axios.post(`${API_URL}/master-stok-supplier`, data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toastRef.current?.showToast("00", "Data stok supplier berhasil ditambahkan");
      }

      fetchStokData(token); // 🔹 DIUBAH: Refetch data
      setDialogVisible(false);
      setSelectedStok(null); // 🔹 DIUBAH
    } catch (err) {
      console.error("Save Error:", err);
      const msg = err.response?.data?.message || "Gagal menyimpan data";
      toastRef.current?.showToast("01", msg);
    }
  };

  // 🔹 DIUBAH: Edit
  const handleEdit = (row) => {
    setSelectedStok(row); // 🔹 DIUBAH
    setDialogVisible(true);
  };

  // 🔹 DIUBAH: Hapus
  const handleDelete = (row) => {
    confirmDialog({
      message: `Yakin ingin menghapus stok: ${row.nama_barang} (${row.nama_supplier})?`,
      header: "Konfirmasi Hapus",
      icon: "pi pi-exclamation-triangle",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          await axios.delete(`${API_URL}/master-stok-supplier/${row.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          toastRef.current?.showToast("00", "Stok supplier berhasil dihapus");
          fetchStokData(token); // 🔹 DIUBAH: Refetch data
        } catch (err) {
          console.error("Delete Error:", err);
          const msg = err.response?.data?.message || "Gagal menghapus data";
          toastRef.current?.showToast("01", msg);
        }
      },
    });
  };

  // 🔹 DIUBAH: Kolom tabel
  const columns = [
    { field: "id", header: "ID", style: { width: "60px", textAlign: "center" } },
    { field: "nama_supplier", header: "Supplier", style: { width: "200px", fontWeight: 700 } },
    { field: "nama_barang", header: "Nama Barang", style: { width: "200px" } },
    { field: "barcode", header: "Barcode", style: { width: "150px" } },
    { field: "sisa_stok", header: "Sisa Stok", style: { width: "100px", textAlign: "right" } },
    { field: "reorder_point", header: "Reorder", style: { width: "100px", textAlign: "right" } },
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
      <h3 className="text-xl font-semibold mb-3">Master Stok Supplier</h3>

      <div className="flex justify-end items-center mb-3 gap-3 flex-wrap">
        <Button
          icon="pi pi-print"
          severity="warning"
          tooltip="Atur & Cetak Laporan Stok Supplier"
          onClick={() => setAdjustDialog(true)}
        />

        <HeaderBar
          title=""
          // 🔹 DIUBAH: Placeholder
          placeholder="Cari supplier / barang / barcode..."
          onSearch={setSearchKeyword}
          onAddClick={() => {
            setSelectedStok(null); // 🔹 DIUBAH
            setDialogVisible(true);
          }}
        />
      </div>

      <CustomDataTable data={filteredData} loading={loading} columns={columns} />

      {/* 🔹 DIUBAH: Form Dialog */}
      <FormStokSupplier
        visible={dialogVisible}
        onHide={() => {
          setDialogVisible(false);
          setSelectedStok(null); // 🔹 DIUBAH
        }}
        selectedStok={selectedStok} // 🔹 DIUBAH
        onSave={handleSave}
        // 🔹 BARU: Pass data dropdown
        supplierList={supplierList}
        barcodeList={barcodeList}
      />

      {/* 🔹 DIUBAH: Dialog Cetak */}
      <AdjustPrintMarginStokSupplier
        adjustDialog={adjustDialog}
        setAdjustDialog={setAdjustDialog}
        dataStok={filteredData} // Gunakan prop 'dataStok'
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
        header="Preview Laporan Stok Supplier"
      >
        <PDFViewer pdfUrl={pdfUrl} fileName={fileName} />
      </Dialog>
    </div>
  );
}