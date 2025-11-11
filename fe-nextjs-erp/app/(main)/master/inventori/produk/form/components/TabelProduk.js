"use client";

// 🔽 DIUBAH: Tambahkan import untuk optimasi
import { useState, useCallback, useMemo } from "react";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import CustomDataTable from "../../../../../../components/DataTable";
import ProdukDetailDialog from "./ProdukDetailDialog";

// === HELPER TEMPLATE (DI LUAR KOMPONEN) ===
// Pindahkan helper murni ke luar agar tidak dibuat ulang setiap render

/**
 * 🔽 DIOPTIMASI & DIPERBAIKI: Template harga generik
 * Sekarang bisa dipakai untuk 'harga_jual_1' dan 'harga_beli_1'
 */
const hargaTemplate = (rowData, col) => {
  const value = rowData[col.field]; // Ambil value dari field kolom
  if (value === null || value === undefined) {
    return "-";
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
};

/**
 * 🔽 BARU & DIPERBAIKI: Template untuk tanggal
 * Ini memperbaiki bug di mana tanggal diformat sebagai Rupiah
 */
const tanggalTemplate = (row) => {
  // Konsisten dengan logika di ProdukDetailDialog
  if (row.punya_kadaluarsa === false) {
    return <Tag severity="info" value="Tidak Punya" />;
  }

  const isoString = row.tanggal_kadularsa;
  if (!isoString) return "-";

  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "-"; // Tanggal tidak valid

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

/**
 * ==========================================================
 * KOMPONEN UTAMA: Komponen untuk menampilkan tabel data Master Produk
 * ==========================================================
 */
const TabelProduk = ({ data, loading, onEdit, onDelete }) => {
  const [selectedProduk, setSelectedProduk] = useState(null);
  const [visibleDetail, setVisibleDetail] = useState(false);

  /**
   * 🔽 DIOPTIMASI: Gunakan useCallback
   */
  const handleDetail = useCallback((row) => {
    setSelectedProduk(row); // Langsung set data dari baris
    setVisibleDetail(true);
  }, []); // Tidak ada dependensi

  /**
   * 🔽 DIOPTIMASI: Template untuk tombol aksi (dibungkus useCallback)
   */
  const actionTemplate = useCallback(
    (row) => (
      <div className="flex gap-2 justify-content-center">
        <Button
          icon="pi pi-search"
          size="small"
          severity="info"
          onClick={() => handleDetail(row)} // 🔹 Panggil handleDetail
          tooltip="Detail"
          tooltipOptions={{ position: "top" }}
        />
        <Button
          icon="pi pi-pencil"
          size="small"
          severity="warning"
          onClick={() => onEdit(row)} // 🔹 Dari props
          tooltip="Edit"
          tooltipOptions={{ position: "top" }}
        />
        <Button
          icon="pi pi-trash"
          size="small"
          severity="danger"
          onClick={() => onDelete(row)} // 🔹 Dari props
          tooltip="Hapus"
          tooltipOptions={{ position: "top" }}
        />
      </div>
    ),
    [handleDetail, onEdit, onDelete] // 🔹 Dependensi callback
  );

  /**
   * 🔽 DIOPTIMASI: Definisi kolom dibungkus useMemo
   */
  const columns = useMemo(
    () => [
      {
        field: "kode_produk",
        header: "Kode",
        style: { minWidth: "120px", fontWeight: 700 },
      },
      {
        field: "nama_produk",
        header: "Nama Produk",
        style: { minWidth: "250px" },
      },
      {
        field: "harga_jual_1",
        header: "Harga Jual",
        body: hargaTemplate, // 🔹 Pakai template generik
        style: { minWidth: "150px", textAlign: "right" },
      },
      {
        field: "harga_beli_1",
        header: "Harga Beli",
        body: hargaTemplate, // 🔹 Pakai template generik
        style: { minWidth: "150px", textAlign: "right" },
      },
      {
        field: "stok_awal_1", // 🔹 Sesuaikan field ini jika nama field stok berbeda
        header: "Stok",
        style: { minWidth: "100px", textAlign: "center", fontWeight: 700 },
      },
      {
        header: "Aksi",
        body: actionTemplate,
        style: { width: "150px", textAlign: "center" },
      },
    ],
    [actionTemplate] // 🔹 Dependensi useMemo
  );

  return (
    <>
      <CustomDataTable
        data={data}
        loading={loading}
        columns={columns}
        paginator
        rows={10}
        rowsPerPageOptions={[10, 25, 50]}
      />

      {/* 🔹 Dialog untuk detail produk */}
      <ProdukDetailDialog
        visible={visibleDetail}
        onHide={() => setVisibleDetail(false)}
        produk={selectedProduk} // 🔹 Kirim data produk terpilih
      />
    </>
  );
};

export default TabelProduk;