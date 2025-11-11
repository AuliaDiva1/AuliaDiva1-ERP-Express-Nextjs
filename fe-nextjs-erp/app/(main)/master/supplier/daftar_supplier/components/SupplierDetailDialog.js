"use client";

import { Dialog } from "primereact/dialog";
import { Card } from "primereact/card";
import { Divider } from "primereact/divider";
import { Skeleton } from "primereact/skeleton"; // Dipakai jika 'supplier' belum ada
import { Tag } from "primereact/tag";

/**
 * Komponen reusable untuk menampilkan item label-value
 * @param {object} props
 * @param {string} props.label - Label untuk item
 * @param {string} props.value - Nilai untuk item
 */
const InfoItem = ({ label, value }) => (
  <div className="mb-3">
    <span className="text-600 text-sm font-medium block mb-1">{label}</span>
    <span className="text-900 font-semibold">{value || "-"}</span>
  </div>
);

/**
 * Dialog untuk menampilkan detail lengkap Supplier
 * @param {object} props
 * @param {boolean} props.visible - Kontrol visibilitas dialog
 * @param {function} props.onHide - Fungsi untuk menutup dialog
 * @param {object} props.supplier - Objek data supplier (hasil join)
 */
const SupplierDetailDialog = ({ visible, onHide, supplier }) => {
  // Helper untuk format tanggal
  const formatTanggal = (isoString) => {
    if (!isoString) return "-";
    return new Date(isoString).toLocaleString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Dialog
      header={
        <div className="flex align-items-center gap-2">
          {/* Ganti ikon sesuai konteks */}
          <i className="pi pi-building text-primary text-2xl"></i>
          <span className="font-bold text-xl">Detail Supplier</span>
        </div>
      }
      visible={visible}
      style={{ width: "800px", maxWidth: "95vw" }} // Sedikit lebih ramping
      modal
      draggable={false}
      onHide={onHide}
      className="p-fluid"
    >
      {supplier ? (
        <div className="pb-2">
          {/* ====== HEADER CARD - INFO UTAMA (Tanpa Ikon) ====== */}
          <Card className="mb-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-none shadow-3">
            <div className="grid align-items-center">
              {/* Kolom Info Utama (Full Width) */}
              <div className="col-12">
                <h2 className="mt-0 mb-2 text-primary">
                  {supplier.nama_supplier}
                </h2>
                <div className="flex flex-wrap gap-2 mb-3">
                  <Tag
                    severity={supplier.status ? "success" : "warning"}
                    value={supplier.status ? "AKTIF" : "NON-AKTIF"}
                    icon="pi pi-check-circle"
                  />
                  {/* Ambil dari data JOIN */}
                  <Tag
                    severity="info"
                    value={supplier.jenis_supplier_keterangan || "Belum ada jenis"}
                    icon="pi pi-tag"
                  />
                </div>
                <div className="grid">
                  <div className="col-12 md:col-6">
                    <InfoItem label="Kode Supplier" value={supplier.kode_supplier} />
                    <InfoItem label="Kontak PIC" value={supplier.pic} />
                  </div>
                  <div className="col-12 md:col-6">
                    <InfoItem label="No. Telepon" value={supplier.telepon} />
                    <InfoItem label="Email" value={supplier.email} />
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* ====== DATA RINCI ====== */}
          <Card title="Data Rinci Supplier" className="mb-4 shadow-2">
            <div className="grid">
              <div className="col-12 md:col-6">
                <InfoItem label="Alamat Lengkap" value={supplier.alamat} />
                <InfoItem label="Kode Jenis (Raw)" value={supplier.kode_jenis} />
              </div>
              <div className="col-12 md:col-6">
                <InfoItem
                  label="Dibuat Pada"
                  value={formatTanggal(supplier.created_at)}
                />
                <InfoItem
                  label="Diperbarui Pada"
                  value={formatTanggal(supplier.updated_at)}
                />
              </div>
            </div>
          </Card>

          <Divider />
          <div className="text-center text-500 text-sm">
            ID Supplier: {supplier.id}
          </div>
        </div>
      ) : (
        // Tampilan loading jika data supplier belum siap
        <div className="text-center py-6">
          <Skeleton width="300px" height="40px" className="mb-3" />
          <Skeleton width="100%" height="150px" className="mb-4" />
          <Skeleton width="100%" height="100px" />
        </div>
      )}
    </Dialog>
  );
};

export default SupplierDetailDialog;