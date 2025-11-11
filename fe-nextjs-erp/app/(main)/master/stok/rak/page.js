"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "primereact/button";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import ToastNotifier from "@/app/components/ToastNotifier";
import CustomDataTable from "@/app/components/DataTable";
import HeaderBar from "@/app/components/headerbar";
import FormRak from "./components/FormRak"; // 👉 gunakan form rak

export default function MasterRakPage() {
  const toastRef = useRef(null);
  const isMounted = useRef(true);

  const [rakList, setRakList] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRak, setSelectedRak] = useState(null);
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

  // Ambil data rak
  useEffect(() => {
    if (token) fetchRak();
  }, [token]);

  const fetchRak = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/master-rak`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!isMounted.current) return;

      setRakList(json.data || []);
      setOriginalData(json.data || []);
    } catch (err) {
      console.error(err);
      toastRef.current?.showToast("01", "Gagal memuat data rak");
    } finally {
      if (isMounted.current) setIsLoading(false);
    }
  };

  // 🔍 Fitur pencarian rak
  const handleSearch = (keyword) => {
    if (!keyword) {
      setRakList(originalData);
    } else {
      const filtered = originalData.filter(
        (item) =>
          item.kode.toLowerCase().includes(keyword.toLowerCase()) ||
          (item.keterangan || "").toLowerCase().includes(keyword.toLowerCase())
      );
      setRakList(filtered);
    }
  };

  // ✏️ Tambah / Edit data rak
  const handleSubmit = async (data) => {
    try {
      // 🚫 Validasi duplikat kode
      const isDuplicate = rakList.some(
        (item) =>
          item.kode.toLowerCase() === data.kode.toLowerCase() &&
          item.id_rak !== selectedRak?.id_rak
      );

      if (isDuplicate) {
        toastRef.current?.showToast("01", "Kode rak sudah digunakan");
        return;
      }

      if (dialogMode === "add") {
        await fetch(`${API_URL}/master-rak`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        toastRef.current?.showToast("00", "Rak berhasil ditambahkan");
      } else if (dialogMode === "edit" && selectedRak) {
        await fetch(`${API_URL}/master-rak/${selectedRak.id_rak}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        toastRef.current?.showToast("00", "Rak berhasil diperbarui");
      }

      if (isMounted.current) {
        await fetchRak();
        setDialogMode(null);
        setSelectedRak(null);
      }
    } catch (err) {
      console.error(err);
      toastRef.current?.showToast("01", "Gagal menyimpan data rak");
    }
  };

  // 🗑️ Hapus data rak
  const handleDelete = (rowData) => {
    confirmDialog({
      message: `Yakin ingin menghapus rak "${rowData.kode}"?`,
      header: "Konfirmasi Hapus",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Hapus",
      rejectLabel: "Batal",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          await fetch(`${API_URL}/master-rak/${rowData.id_rak}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          toastRef.current?.showToast("00", "Rak berhasil dihapus");
          if (isMounted.current) await fetchRak();
        } catch (err) {
          console.error(err);
          toastRef.current?.showToast("01", "Gagal menghapus rak");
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
          setSelectedRak(rowData);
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
    { field: "id_rak", header: "ID", style: { width: "60px" } },
    { field: "kode", header: "Kode Rak", style: { minWidth: "150px" } },
    { field: "keterangan", header: "Keterangan", style: { minWidth: "250px" } },
    { header: "Actions", body: actionBodyTemplate, style: { width: "120px" } },
  ];

  return (
    <div className="card p-4">
      <ToastNotifier ref={toastRef} />
      <ConfirmDialog />

      <h3 className="text-xl font-semibold mb-3">Master Rak</h3>

      <div className="flex items-center justify-end mb-3">
        <HeaderBar
          title=""
          placeholder="Cari Rak"
          onSearch={handleSearch}
          onAddClick={() => {
            setDialogMode("add");
            setSelectedRak(null);
          }}
        />
      </div>

      <CustomDataTable data={rakList} loading={isLoading} columns={columns} />

      <FormRak
        visible={dialogMode !== null}
        onHide={() => {
          setDialogMode(null);
          setSelectedRak(null);
        }}
        selectedRak={selectedRak}
        onSave={handleSubmit}
        toastRef={toastRef}
      />
    </div>
  );
}
