"use client";

import { useState } from "react";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import CustomDataTable from "../../../../../components/DataTable";
// 🔹 DIUBAH: Import dialog supplier
import SupplierDetailDialog from "./SupplierDetailDialog";

/**
 * Komponen untuk menampilkan tabel data Master Supplier
 * @param {object} props
 * @param {Array<object>} props.data - Array data supplier (sudah di-join)
 * @param {boolean} props.loading - Status loading
 * @param {function} props.onEdit - Fungsi callback saat tombol Edit diklik
 * @param {function} props.onDelete - Fungsi callback saat tombol Delete diklik
 */
const TabelSupplier = ({ data, loading, onEdit, onDelete }) => {
  // 🔹 DIUBAH: State untuk supplier
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [visibleDetail, setVisibleDetail] = useState(false);

  /**
   * 🔹 DIUBAH: handleDetail
   * Tidak perlu axios, karena 'data' dari props sudah berisi data lengkap (hasil join)
   */
  const handleDetail = (row) => {
    setSelectedSupplier(row); // Langsung set data dari baris
    setVisibleDetail(true);
  };

  // Template untuk tombol aksi
  const actionTemplate = (row) => (
    <div className="flex gap-2">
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
  );

  // Template untuk kolom status
  const statusTemplate = (row) => {
    const severity = row.status ? "success" : "warning";
    const value = row.status ? "Aktif" : "Non-Aktif";
    return <Tag severity={severity} value={value} />;
  };

  // 🔹 DIUBAH: Definisi kolom disesuaikan untuk supplier
  const columns = [
    {
      field: "id",
      header: "ID",
      style: { minWidth: "70px", textAlign: "center" },
    },
    {
      field: "kode_supplier",
      header: "Kode",
      style: { minWidth: "120px", fontWeight: 700 },
    },
    {
      field: "nama_supplier",
      header: "Nama Supplier",
      style: { minWidth: "250px" },
    },
    {
      field: "jenis_supplier_keterangan", // 🔹 Data dari JOIN
      header: "Jenis",
      style: { minWidth: "180px" },
    },
    {
      field: "telepon",
      header: "Telepon",
      style: { minWidth: "150px" },
    },
    {
      field: "pic",
      header: "PIC",
      style: { minWidth: "150px" },
    },
    {
      field: "status",
      header: "Status",
      body: statusTemplate, // 🔹 Pakai template status
      style: { minWidth: "120px", textAlign: "center" },
    },
    {
      header: "Aksi",
      body: actionTemplate,
      style: { width: "150px", textAlign: "center" }, // 🔹 Pakai template aksi
    },
  ];

  return (
    <>
      <CustomDataTable data={data} loading={loading} columns={columns} />

      {/* 🔹 DIUBAH: Dialog untuk detail supplier */}
      <SupplierDetailDialog
        visible={visibleDetail}
        onHide={() => setVisibleDetail(false)}
        supplier={selectedSupplier} // 🔹 Kirim data supplier terpilih
      />
    </>
  );
};

export default TabelSupplier;