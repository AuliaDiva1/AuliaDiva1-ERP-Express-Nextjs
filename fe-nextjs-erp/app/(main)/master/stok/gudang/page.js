"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "primereact/button";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import ToastNotifier from "@/app/components/ToastNotifier";
import CustomDataTable from "@/app/components/DataTable";
import HeaderBar from "@/app/components/headerbar"; // 🔍 Pakai HeaderBar untuk search dan tambah
import FormGudang from "./components/FormGudang"; // FormGudang yang baru dibuat

export default function MasterGudangPage() {
  const toastRef = useRef(null);
  const isMounted = useRef(true);

  const [gudangList, setGudangList] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGudang, setSelectedGudang] = useState(null);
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

  // Ambil data gudang
  useEffect(() => {
    if (token) fetchGudang();
  }, [token]);

  // Ambil gudang dari API
  const fetchGudang = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/master-gudang`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!isMounted.current) return;

      setGudangList(json.data || []);
      setOriginalData(json.data || []);
    } catch (err) {
      console.error(err);
      toastRef.current?.showToast("01", "Gagal memuat data gudang");
    } finally {
      if (isMounted.current) setIsLoading(false);
    }
  };

  // 🔍 Fitur pencarian gudang
  const handleSearch = (keyword) => {
    if (!keyword) {
      setGudangList(originalData);
    } else {
      const filtered = originalData.filter(
        (item) =>
          item.kode.toLowerCase().includes(keyword.toLowerCase()) ||
          item.keterangan.toLowerCase().includes(keyword.toLowerCase())
      );
      setGudangList(filtered);
    }
  };

  // ✏️ Tambah / Edit data gudang
  const handleSubmit = async (data) => {
    try {
      // 🚫 Validasi: kode gudang tidak boleh duplikat
      const isDuplicate = gudangList.some(
        (item) =>
          item.kode.toLowerCase() === data.kode.toLowerCase() &&
          item.id_gudang !== selectedGudang?.id_gudang
      );

      if (isDuplicate) {
        toastRef.current?.showToast("01", "Kode gudang sudah digunakan");
        return;
      }

      if (dialogMode === "add") {
        await fetch(`${API_URL}/master-gudang`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        toastRef.current?.showToast("00", "Gudang berhasil ditambahkan");
      } else if (dialogMode === "edit" && selectedGudang) {
        await fetch(`${API_URL}/master-gudang/${selectedGudang.id_gudang}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        toastRef.current?.showToast("00", "Gudang berhasil diperbarui");
      }

      if (isMounted.current) {
        await fetchGudang();
        setDialogMode(null);
        setSelectedGudang(null);
      }
    } catch (err) {
      console.error(err);
      toastRef.current?.showToast("01", "Gagal menyimpan gudang");
    }
  };

  // 🗑️ Hapus data
  const handleDelete = (rowData) => {
    confirmDialog({
      message: `Yakin ingin menghapus gudang "${rowData.keterangan}"?`,
      header: "Konfirmasi Hapus",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Hapus",
      rejectLabel: "Batal",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          await fetch(`${API_URL}/master-gudang/${rowData.id_gudang}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          toastRef.current?.showToast("00", "Gudang berhasil dihapus");
          if (isMounted.current) await fetchGudang();
        } catch (err) {
          console.error(err);
          toastRef.current?.showToast("01", "Gagal menghapus gudang");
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
          setSelectedGudang(rowData);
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

  // 🧾 Kolom tabel tanpa status
  const columns = [
    { field: "id_gudang", header: "ID", style: { width: "60px" } },
    { field: "kode", header: "Kode", style: { minWidth: "150px" } },
    { field: "keterangan", header: "Keterangan", style: { minWidth: "200px" } },
    { header: "Actions", body: actionBodyTemplate, style: { width: "120px" } },
  ];

  return (
    <div className="card p-4">
      <ToastNotifier ref={toastRef} />
      <ConfirmDialog />

      <h3 className="text-xl font-semibold mb-3">Master Gudang</h3>

      {/* 🔍 HeaderBar untuk cari & tambah */}
      <div className="flex items-center justify-end mb-3">
        <HeaderBar
          title=""
          placeholder="Cari Gudang"
          onSearch={handleSearch}
          onAddClick={() => {
            setDialogMode("add");
            setSelectedGudang(null);
          }}
        />
      </div>

      <CustomDataTable data={gudangList} loading={isLoading} columns={columns} />

      {/* Form tambah / edit */}
      <FormGudang
        visible={dialogMode !== null}
        onHide={() => {
          setDialogMode(null);
          setSelectedGudang(null);
        }}
        selectedGudang={selectedGudang}
        onSave={handleSubmit}
        toastRef={toastRef}
      />
    </div>
  );
}
