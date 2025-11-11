"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "primereact/button";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import ToastNotifier from "@/app/components/ToastNotifier";
import CustomDataTable from "@/app/components/DataTable";
import FormKategoriBarang from "./components/FormKategoriBarang";
import HeaderBar from "@/app/components/headerbar"; // 🧩 tambahkan ini seperti di kurikulum

export default function MasterKategoriBarangPage() {
  const toastRef = useRef(null);
  const isMounted = useRef(true);

  const [kategoriBarangList, setKategoriBarangList] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedKategoriBarang, setSelectedKategoriBarang] = useState(null);
  const [dialogMode, setDialogMode] = useState(null);
  const [token, setToken] = useState("");
  const [kodeBarangOptions, setKodeBarangOptions] = useState([]);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // ambil token dari local storage
  useEffect(() => {
    const t = localStorage.getItem("token");
    if (!t) window.location.href = "/";
    else setToken(t);

    return () => {
      isMounted.current = false;
      toastRef.current = null;
    };
  }, []);

  // ambil data kategori & kode barang
  useEffect(() => {
    if (token) {
      fetchKategoriBarang();
      fetchKodeBarangOptions();
    }
  }, [token]);

  // ambil kategori barang dari API
  const fetchKategoriBarang = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/master-kategoribarang`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!isMounted.current) return;

      setKategoriBarangList(json.data || []);
      setOriginalData(json.data || []);
    } catch (err) {
      console.error(err);
      toastRef.current?.showToast("01", "Gagal memuat data kategori barang");
    } finally {
      if (isMounted.current) setIsLoading(false);
    }
  };

  // ambil kode barang untuk dropdown
  const fetchKodeBarangOptions = async () => {
    try {
      const res = await fetch(`${API_URL}/master-kodebarang`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!isMounted.current) return;

      const options = json.data.map((item) => ({
        label: item.kode_barang,
        value: item.kode_barang,
      }));
      setKodeBarangOptions(options);
    } catch (err) {
      console.error(err);
      toastRef.current?.showToast("01", "Gagal memuat kode barang untuk dropdown");
    }
  };

  // 🔎 fitur cari kategori
  const handleSearch = (keyword) => {
    if (!keyword) {
      setKategoriBarangList(originalData);
    } else {
      const filtered = originalData.filter(
        (item) =>
          item.kategori_barang.toLowerCase().includes(keyword.toLowerCase()) ||
          item.kode_barang.toLowerCase().includes(keyword.toLowerCase()) ||
          item.status.toLowerCase().includes(keyword.toLowerCase()) ||
          item.keterangan.toLowerCase().includes(keyword.toLowerCase())
      );
      setKategoriBarangList(filtered);
    }
  };

  // tambah / edit
  const handleSubmit = async (data) => {
    try {
      // 🚫 Validasi: kode_barang tidak boleh duplikat antar kategori
      const isDuplicate = kategoriBarangList.some(
        (item) =>
          item.kode_barang.toLowerCase() === data.kode_barang.toLowerCase() &&
          item.id_kategori !== selectedKategoriBarang?.id_kategori
      );

      if (isDuplicate) {
        toastRef.current?.showToast("01", "Kode barang sudah digunakan di kategori lain");
        return;
      }

      if (dialogMode === "add") {
        await fetch(`${API_URL}/master-kategoribarang`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        toastRef.current?.showToast("00", "Kategori barang berhasil ditambahkan");
      } else if (dialogMode === "edit" && selectedKategoriBarang) {
        await fetch(`${API_URL}/master-kategoribarang/${selectedKategoriBarang.id_kategori}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        toastRef.current?.showToast("00", "Kategori barang berhasil diperbarui");
      }

      if (isMounted.current) {
        await fetchKategoriBarang();
        setDialogMode(null);
        setSelectedKategoriBarang(null);
      }
    } catch (err) {
      console.error(err);
      toastRef.current?.showToast("01", "Gagal menyimpan kategori barang");
    }
  };

  // hapus kategori
  const handleDelete = (rowData) => {
    confirmDialog({
      message: `Yakin ingin menghapus kategori barang "${rowData.kategori_barang}"?`,
      header: "Konfirmasi Hapus",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Hapus",
      rejectLabel: "Batal",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          await fetch(`${API_URL}/master-kategoribarang/${rowData.id_kategori}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          toastRef.current?.showToast("00", "Kategori barang berhasil dihapus");
          if (isMounted.current) await fetchKategoriBarang();
        } catch (err) {
          console.error(err);
          toastRef.current?.showToast("01", "Gagal menghapus kategori barang");
        }
      },
    });
  };

  // tombol aksi edit/delete
  const actionBodyTemplate = (rowData) => (
    <div className="flex gap-2">
      <Button
        icon="pi pi-pencil"
        size="small"
        severity="warning"
        onClick={() => {
          setSelectedKategoriBarang(rowData);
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

  // kolom tabel
  const columns = [
    { field: "id_kategori", header: "ID", style: { width: "60px" } },
    { field: "kode_barang", header: "Kode Barang", style: { minWidth: "150px" } },
    { field: "kategori_barang", header: "Kategori Barang", style: { minWidth: "150px" } },
    { field: "status", header: "Status", style: { minWidth: "100px" } },
    { field: "keterangan", header: "Keterangan", style: { minWidth: "200px" } },
    { header: "Actions", body: actionBodyTemplate, style: { width: "120px" } },
  ];

  return (
    <div className="card p-4">
      <ToastNotifier ref={toastRef} />
      <ConfirmDialog />

      <h3 className="text-xl font-semibold mb-3">Master Kategori Barang</h3>

      {/* 🔍 HeaderBar untuk cari & tambah */}
      <div className="flex items-center justify-end mb-3">
        <HeaderBar
          title=""
          placeholder="Cari Kategori Barang"
          onSearch={handleSearch}
          onAddClick={() => {
            setDialogMode("add");
            setSelectedKategoriBarang(null);
          }}
        />
      </div>

      <CustomDataTable data={kategoriBarangList} loading={isLoading} columns={columns} />

      <FormKategoriBarang
        visible={dialogMode !== null}
        onHide={() => {
          setDialogMode(null);
          setSelectedKategoriBarang(null);
        }}
        selectedKategoriBarang={selectedKategoriBarang}
        onSave={handleSubmit}
        toastRef={toastRef}
        kodeBarangOptions={kodeBarangOptions}
      />
    </div>
  );
}
