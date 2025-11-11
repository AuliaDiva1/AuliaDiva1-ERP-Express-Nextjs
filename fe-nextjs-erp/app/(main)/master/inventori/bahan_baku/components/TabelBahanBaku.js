"use client";

import { useState, useCallback, useMemo } from "react";
import { Button } from "primereact/button";
import CustomDataTable from "../../../../../components/DataTable";
import BahanBakuDetailDialog from "./BahanBakuDetailDialog";

// === HELPER TEMPLATE (DI LUAR KOMPONEN) ===

/**
 * Template harga generik
 */
const hargaTemplate = (rowData, col) => {
  const value = rowData[col.field]; 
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
 * ==========================================================
 * KOMPONEN UTAMA: Komponen untuk menampilkan tabel data Master Bahan Baku
 * ==========================================================
 */
const TabelBahanBaku = ({ data, loading, onEdit, onDelete }) => {
  
  const [selectedBahanBaku, setSelectedBahanBaku] = useState(null);
  const [visibleDetail, setVisibleDetail] = useState(false);

  /**
   * Gunakan useCallback untuk detail
   */
  const handleDetail = useCallback((row) => {
    setSelectedBahanBaku(row); 
    setVisibleDetail(true);
  }, []); 

  /**
   * Template untuk tombol aksi
   */
  const actionTemplate = useCallback(
    (row) => (
      <div className="flex gap-2 justify-content-center">
        <Button
          icon="pi pi-search"
          size="small"
          severity="info"
          onClick={() => handleDetail(row)} 
          tooltip="Detail"
          tooltipOptions={{ position: "top" }}
        />
        <Button
          icon="pi pi-pencil"
          size="small"
          severity="warning"
          onClick={() => onEdit(row)} 
          tooltip="Edit"
          tooltipOptions={{ position: "top" }}
        />
        <Button
          icon="pi pi-trash"
          size="small"
          severity="danger"
          onClick={() => onDelete(row)} 
          tooltip="Hapus"
          tooltipOptions={{ position: "top" }}
        />
      </div>
    ),
    [handleDetail, onEdit, onDelete] 
  );

  /**
   * 🔽 DIUBAH: Definisi kolom disesuaikan dengan skema database
   */
  const columns = useMemo(
    () => [
      {
        field: "kode", // 🔽 DIUBAH: kode
        header: "Kode BB",
        style: { minWidth: "120px", fontWeight: 700 },
      },
      {
        field: "nama_produk", // 🔽 DIUBAH: nama_produk
        header: "Nama Bahan Baku",
        style: { minWidth: "300px" },
      },
      {
        field: "harga_beli", // 🔽 DIUBAH: harga_beli
        header: "Harga Beli",
        body: hargaTemplate, 
        style: { minWidth: "150px", textAlign: "right", fontWeight: 700 },
      },
      {
        field: "kode_satuan", // 🔽 DIUBAH: kode_satuan
        header: "Satuan",
        style: { minWidth: "100px", textAlign: "center" },
      },
      {
        field: "stok_awal", // 🔽 DIUBAH: stok_awal
        header: "Stok",
        style: { minWidth: "100px", textAlign: "center", fontWeight: 700 },
      },
      {
        header: "Aksi",
        body: actionTemplate,
        style: { width: "150px", textAlign: "center" },
      },
    ],
    [actionTemplate] 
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

      {/* Dialog untuk detail Bahan Baku */}
      <BahanBakuDetailDialog
        visible={visibleDetail}
        onHide={() => setVisibleDetail(false)}
        bahanBaku={selectedBahanBaku} 
      />
    </>
  );
};

export default TabelBahanBaku;