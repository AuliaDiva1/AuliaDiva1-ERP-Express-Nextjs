"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "primereact/button";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import ToastNotifier from "@/app/components/ToastNotifier";
import CustomDataTable from "@/app/components/DataTable";
import HeaderBar from "@/app/components/headerbar"; // 🔍 pakai header bar untuk search dan tambah
import FormKodeBarang from "./components/FormKodeBarang";

export default function MasterKodeBarangPage() {
  const toastRef = useRef(null);
  const isMounted = useRef(true);

  const [kodeBarangList, setKodeBarangList] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedKodeBarang, setSelectedKodeBarang] = useState(null);
  const [dialogMode, setDialogMode] = useState(null);
  const [token, setToken] = useState("");

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // Ambil token dari local storage
  useEffect(() => {
    const t = localStorage.getItem("token");
    if (!t) window.location.href = "/";
    else setToken(t);

    return () => {
      isMounted.current = false;
      toastRef.current = null;
    };
  }, []);

  // Ambil data kode barang
  useEffect(() => {
    if (token) fetchKodeBarang();
  }, [token]);

  // Ambil kode barang dari API
  const fetchKodeBarang = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/master-kodebarang`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!isMounted.current) return;

      setKodeBarangList(json.data || []);
      setOriginalData(json.data || []);
    } catch (err) {
      console.error(err);
      toastRef.current?.showToast("01", "Gagal memuat data kode barang");
    } finally {
      if (isMounted.current) setIsLoading(false);
    }
  };

  // 🔍 Fitur pencarian kode barang
  const handleSearch = (keyword) => {
    if (!keyword) {
      setKodeBarangList(originalData);
    } else {
      const filtered = originalData.filter((item) =>
        item.kode_barang.toLowerCase().includes(keyword.toLowerCase())
      );
      setKodeBarangList(filtered);
    }
  };

  // ✏️ Tambah / Edit data kode barang
  const handleSubmit = async (data) => {
    try {
      // 🚫 Validasi: kode_barang tidak boleh duplikat
      const isDuplicate = kodeBarangList.some(
        (item) =>
          item.kode_barang.toLowerCase() === data.kode_barang.toLowerCase() &&
          item.id_kode_barang !== selectedKodeBarang?.id_kode_barang
      );

      if (isDuplicate) {
        toastRef.current?.showToast("01", "Kode barang sudah digunakan");
        return;
      }

      if (dialogMode === "add") {
        await fetch(`${API_URL}/master-kodebarang`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        toastRef.current?.showToast("00", "Kode barang berhasil ditambahkan");
      } else if (dialogMode === "edit" && selectedKodeBarang) {
        await fetch(`${API_URL}/master-kodebarang/${selectedKodeBarang.id_kode_barang}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        toastRef.current?.showToast("00", "Kode barang berhasil diperbarui");
      }

      if (isMounted.current) {
        await fetchKodeBarang();
        setDialogMode(null);
        setSelectedKodeBarang(null);
      }
    } catch (err) {
      console.error(err);
      toastRef.current?.showToast("01", "Gagal menyimpan kode barang");
    }
  };

  // 🗑️ Hapus data
  const handleDelete = (rowData) => {
    confirmDialog({
      message: `Yakin ingin menghapus kode barang "${rowData.kode_barang}"?`,
      header: "Konfirmasi Hapus",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Hapus",
      rejectLabel: "Batal",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          await fetch(`${API_URL}/master-kodebarang/${rowData.id_kode_barang}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          toastRef.current?.showToast("00", "Kode barang berhasil dihapus");
          if (isMounted.current) await fetchKodeBarang();
        } catch (err) {
          console.error(err);
          toastRef.current?.showToast("01", "Gagal menghapus kode barang");
        }
      },
    });
  };

  // 🔧 Tombol aksi edit / delete
  const actionBodyTemplate = (rowData) => (
    <div className="flex gap-2">
      <Button
        icon="pi pi-pencil"
        size="small"
        severity="warning"
        onClick={() => {
          setSelectedKodeBarang(rowData);
          setDialogMode("edit");
        }}
      />
      <Button
        icon="pi pi-trash"
        size="small"
        severity="danger"
        onClick={() => handleDelete(rowData)}
      />
    </div>
  );

  // 🧾 Kolom tabel
  const columns = [
    { field: "id_kode_barang", header: "ID", style: { width: "60px" } },
    { field: "kode_barang", header: "Kode Barang", style: { minWidth: "180px" } },
    { header: "Actions", body: actionBodyTemplate, style: { width: "120px" } },
  ];

  return (
    <div className="card p-4">
      <ToastNotifier ref={toastRef} />
      <ConfirmDialog />

      <h3 className="text-xl font-semibold mb-3">Master Kode Barang</h3>

      {/* 🔍 HeaderBar untuk cari & tambah */}
      <div className="flex items-center justify-end mb-3">
        <HeaderBar
          title=""
          placeholder="Cari Kode Barang"
          onSearch={handleSearch}
          onAddClick={() => {
            setDialogMode("add");
            setSelectedKodeBarang(null);
          }}
        />
      </div>

      <CustomDataTable data={kodeBarangList} loading={isLoading} columns={columns} />

      {/* Form tambah / edit */}
      <FormKodeBarang
        visible={dialogMode !== null}
        onHide={() => {
          setDialogMode(null);
          setSelectedKodeBarang(null);
        }}
        selectedKodeBarang={selectedKodeBarang}
        onSave={handleSubmit}
        toastRef={toastRef}
      />
    </div>
  );
}
