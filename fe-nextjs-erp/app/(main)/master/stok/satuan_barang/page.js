// File: MasterSatuanBarangPage.js

"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "primereact/button";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import ToastNotifier from "@/app/components/ToastNotifier";
import CustomDataTable from "@/app/components/DataTable";
import HeaderBar from "@/app/components/headerbar"; // 🔍 pakai header bar untuk search dan tambah
import FormSatuanBarang from "./components/FormSatuanBarang"; // FormSatuanBarang yang baru dibuat

export default function MasterSatuanBarangPage() {
  const toastRef = useRef(null);
  const isMounted = useRef(true);

  const [satuanBarangList, setSatuanBarangList] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSatuanBarang, setSelectedSatuanBarang] = useState(null);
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

  // Ambil data satuan barang
  useEffect(() => {
    if (token) fetchSatuanBarang();
  }, [token]);

  // Ambil satuan barang dari API
  const fetchSatuanBarang = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/master-satuanbarang`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!isMounted.current) return;

      setSatuanBarangList(json.data || []);
      setOriginalData(json.data || []);
    } catch (err) {
      console.error(err);
      toastRef.current?.showToast("01", "Gagal memuat data satuan barang");
    } finally {
      if (isMounted.current) setIsLoading(false);
    }
  };

  // 🔍 Fitur pencarian satuan barang
  const handleSearch = (keyword) => {
    if (!keyword) {
      setSatuanBarangList(originalData);
    } else {
      const filtered = originalData.filter((item) =>
        item.satuan_barang.toLowerCase().includes(keyword.toLowerCase()) ||
        item.kode.toLowerCase().includes(keyword.toLowerCase())
      );
      setSatuanBarangList(filtered);
    }
  };

  // ✏️ Tambah / Edit data satuan barang
  const handleSubmit = async (data) => {
    try {
      // 🚫 Validasi: kode satuan barang tidak boleh duplikat
      const isDuplicate = satuanBarangList.some(
        (item) =>
          item.kode.toLowerCase() === data.kode.toLowerCase() &&
          item.id_satuan !== selectedSatuanBarang?.id_satuan
      );

      if (isDuplicate) {
        toastRef.current?.showToast("01", "Kode satuan barang sudah digunakan");
        return;
      }

      if (dialogMode === "add") {
        await fetch(`${API_URL}/master-satuanbarang`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        toastRef.current?.showToast("00", "Satuan barang berhasil ditambahkan");
      } else if (dialogMode === "edit" && selectedSatuanBarang) {
        await fetch(`${API_URL}/master-satuanbarang/${selectedSatuanBarang.id_satuan}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        toastRef.current?.showToast("00", "Satuan barang berhasil diperbarui");
      }

      if (isMounted.current) {
        await fetchSatuanBarang();
        setDialogMode(null);
        setSelectedSatuanBarang(null);
      }
    } catch (err) {
      console.error(err);
      toastRef.current?.showToast("01", "Gagal menyimpan satuan barang");
    }
  };

  // 🗑️ Hapus data
  const handleDelete = (rowData) => {
    confirmDialog({
      message: `Yakin ingin menghapus satuan barang "${rowData.satuan_barang}"?`,
      header: "Konfirmasi Hapus",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Hapus",
      rejectLabel: "Batal",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          await fetch(`${API_URL}/master-satuanbarang/${rowData.id_satuan}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          toastRef.current?.showToast("00", "Satuan barang berhasil dihapus");
          if (isMounted.current) await fetchSatuanBarang();
        } catch (err) {
          console.error(err);
          toastRef.current?.showToast("01", "Gagal menghapus satuan barang");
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
          setSelectedSatuanBarang(rowData);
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
    { field: "id_satuan", header: "ID", style: { width: "60px" } },
    { field: "kode", header: "Kode", style: { minWidth: "150px" } },
    { field: "satuan_barang", header: "Satuan Barang", style: { minWidth: "150px" } },
    { field: "status", header: "Status", style: { minWidth: "100px" } },
    { field: "keterangan", header: "Keterangan", style: { minWidth: "200px" } },
    { header: "Actions", body: actionBodyTemplate, style: { width: "120px" } },
  ];

  return (
    <div className="card p-4">
      <ToastNotifier ref={toastRef} />
      <ConfirmDialog />

      <h3 className="text-xl font-semibold mb-3">Master Satuan Barang</h3>

      {/* 🔍 HeaderBar untuk cari & tambah */}
      <div className="flex items-center justify-end mb-3">
        <HeaderBar
          title=""
          placeholder="Cari Satuan Barang"
          onSearch={handleSearch}
          onAddClick={() => {
            setDialogMode("add");
            setSelectedSatuanBarang(null);
          }}
        />
      </div>

      <CustomDataTable data={satuanBarangList} loading={isLoading} columns={columns} />

      {/* Form tambah / edit */}
      <FormSatuanBarang
        visible={dialogMode !== null}
        onHide={() => {
          setDialogMode(null);
          setSelectedSatuanBarang(null);
        }}
        selectedSatuanBarang={selectedSatuanBarang}
        onSave={handleSubmit}
        toastRef={toastRef}
      />
    </div>
  );
}
