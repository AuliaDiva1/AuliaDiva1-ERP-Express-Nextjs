"use client";

import React, { useMemo } from "react"; // 🔽 Tambahkan import React & useMemo
import { Dialog } from "primereact/dialog";
import { Divider } from "primereact/divider";
import { Skeleton } from "primereact/skeleton";
import { Tag } from "primereact/tag";
import { TabView, TabPanel } from "primereact/tabview";
import { Fieldset } from "primereact/fieldset";
import { Image } from "primereact/image";
import { Galleria } from "primereact/galleria";

// === KONSTANTA & HELPER (DI LUAR KOMPONEN) ===
// Pindahkan helper murni ke luar komponen agar tidak dibuat ulang setiap render

// Mendapatkan base URL API
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8100";

/**
 * Komponen reusable untuk menampilkan item label-value
 */
const InfoItem = ({ label, value, large = false }) => (
  <div className="mb-3">
    <span className="text-600 text-sm font-medium block mb-1">{label}</span>
    {large ? (
      <span className="text-900 font-bold text-lg">{value || "-"}</span>
    ) : (
      <span className="text-900 font-semibold">{value || "-"}</span>
    )}
  </div>
);

// === FUNGSI FORMATTING ===

const formatRupiah = (number) => {
  if (number === null || number === undefined) return "-";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(number);
};

const formatTanggal = (isoString) => {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatDateTime = (isoString) => {
  if (!isoString) return "-";
  return new Date(isoString).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Membuat URL gambar yang benar sesuai dengan route di src/app.js
 */
const getImageUrl = (filePath) => {
  if (!filePath) return null; // Return null jika tidak ada path
  const fileName = filePath.split("/").pop();
  return `${API_URL}/uploads/produk/${fileName}`;
};

// === TEMPLATE UNTUK GALLERIA ===
const itemTemplate = (item) => {
  return (
    <Image
      src={item.itemImageSrc}
      alt={item.alt}
      style={{ width: "100%", height: "400px", objectFit: "contain" }}
      preview
      downloadable
      onError={(e) => {
        e.target.src = "https://placehold.co/600x400?text=Gagal+Muat";
      }}
    />
  );
};

const thumbnailTemplate = (item) => {
  return (
    <Image
      src={item.thumbnailImageSrc}
      alt={item.alt}
      style={{
        width: "100px",
        height: "75px",
        objectFit: "cover",
        border: "2px solid #ddd",
        borderRadius: "4px",
      }}
      onError={(e) => {
        e.target.src = "https://placehold.co/100x75?text=404";
      }}
    />
  );
};

/**
 * 🔽🔽 SUB-KOMPONEN BARU 🔽🔽
 * Komponen untuk menampilkan info satuan, harga, dan stok
 * (Menggantikan 3 Fieldset yang berulang)
 */
const SatuanInfoBox = ({
  level,
  nama,
  konversi,
  hargaBeli,
  hargaJual,
  stokAwal,
  minStok,
  maxStok,
}) => {
  const icon = level === 1 ? "pi-box" : "pi-clone";
  const title = `Satuan ${level}` + (level === 1 ? " (Dasar)" : "");
  const konversiLabel = level > 1 ? `Konversi (x Satuan 1)` : "Konversi";

  return (
    <Fieldset
      legend={
        <>
          <i className={`pi ${icon} mr-2`} />
          {title}
        </>
      }
      className="mb-3"
    >
      <div className="grid">
        <div className="col-6">
          <InfoItem label="Satuan" value={nama} />
        </div>
        <div className="col-6">
          <InfoItem label={konversiLabel} value={konversi} />
        </div>
        <div className="col-6">
          <InfoItem label="Harga Beli" value={formatRupiah(hargaBeli)} />
        </div>
        <div className="col-6">
          <InfoItem label="Harga Jual" value={formatRupiah(hargaJual)} />
        </div>
        <div className="col-4">
          <InfoItem label="Stok Awal" value={stokAwal || 0} />
        </div>
        <div className="col-4">
          <InfoItem label="Min Stok" value={minStok || 0} />
        </div>
        <div className="col-4">
          <InfoItem label="Max Stok" value={maxStok || 0} />
        </div>
      </div>
    </Fieldset>
  );
};
// 🔼🔼 -------------------------------------- 🔼🔼

/**
 * ==========================================================
 * KOMPONEN UTAMA: Dialog untuk menampilkan detail lengkap Produk
 * ==========================================================
 */
const ProdukDetailDialog = ({ visible, onHide, produk }) => {
  // === HELPER GAMBAR (Menggunakan useMemo) ===
  // 🔽🔽 Gunakan useMemo agar tidak diproses ulang setiap render 🔽🔽
  const gambarList = useMemo(() => {
    if (!produk) return [];

    const images = [];
    const paths = [
      produk.file_gambar_1,
      produk.file_gambar_2,
      produk.file_gambar_3,
    ];

    paths.forEach((path, index) => {
      const url = getImageUrl(path); // Memanggil helper dari luar
      if (url) {
        images.push({
          itemImageSrc: url,
          thumbnailImageSrc: url,
          alt: `Gambar ${index + 1} - ${produk.nama_produk}`,
          title: `Gambar ${index + 1}`,
        });
      }
    });

    // Jika tidak ada gambar sama sekali, tambahkan placeholder
    if (images.length === 0) {
      images.push({
        itemImageSrc: "https://placehold.co/600x400?text=Tidak+Ada+Gambar",
        thumbnailImageSrc: "https://placehold.co/100x75?text=N/A",
        alt: "Tidak ada gambar",
        title: "Tidak ada gambar",
      });
    }

    return images;
  }, [produk]); // Dependensi: hanya 'produk'

  // === HEADER DIALOG ===
  const dialogHeader = (
    <div className="flex align-items-center gap-2">
      <i className="pi pi-search-plus text-primary text-2xl"></i>
      <span className="font-bold text-xl">Detail Lengkap Produk</span>
    </div>
  );

  return (
    <Dialog
      header={dialogHeader}
      visible={visible}
      style={{ width: "900px", maxWidth: "95vw" }}
      modal
      draggable={false}
      onHide={onHide}
      className="p-fluid"
    >
      {produk ? (
        // ====== KONTEN UTAMA JIKA DATA PRODUK ADA ======
        // <div> {/* Menghapus <Card> yang tidak perlu */}
        <>
          {/* ====== HEADER INFO UTAMA ====== */}
          <div className="text-center mb-4">
            {/* 🔽 h1 -> h2 untuk semantik yang lebih baik di dalam dialog 🔽 */}
            <h2 className="mt-0 mb-2 text-primary text-3xl font-bold">
              {produk.nama_produk}
            </h2>
            <InfoItem label="Kode Produk" value={produk.kode_produk} large />
            <div className="flex flex-wrap justify-content-center gap-2 mt-3">
              <Tag
                severity={produk.jenis === "Barang" ? "info" : "warning"}
                value={produk.jenis?.toUpperCase() || "BARANG"}
                icon="pi pi-tag"
                className="text-lg px-3 py-2"
              />
              <Tag
                severity={produk.kena_pajak ? "success" : "secondary"}
                value={produk.kena_pajak ? "KENA PAJAK (PPN)" : "BEBAS PAJAK"}
                icon="pi pi-check-circle"
                className="text-lg px-3 py-2"
              />
            </div>
          </div>

          <Divider layout="horizontal" align="center" className="mb-4">
            <i className="pi pi-ellipsis-h"></i>
          </Divider>

          {/* ====== DATA RINCI DALAM TAB ====== */}
          <TabView>
            {/* TAB 1: GAMBAR (GALLERIA) */}
            <TabPanel
              header="Gambar Produk"
              leftIcon="pi pi-image mr-2"
            >
              <Galleria
                value={gambarList} // 🔽 Menggunakan data yang sudah di-memoize
                numVisible={4}
                style={{ maxWidth: "100%" }}
                item={itemTemplate}
                thumbnail={thumbnailTemplate}
                circular
                autoPlay
                transitionInterval={3000}
                showItemNavigators
                showThumbnails
                thumbnailsPosition="bottom"
              />
            </TabPanel>

            {/* TAB 2: DETAIL ITEM */}
            <TabPanel
              header="Detail Item"
              leftIcon="pi pi-info-circle mr-2"
            >
              <div className="grid">
                <div className="col-12 md:col-6">
                  <Fieldset
                    legend={
                      <>
                        <i className="pi pi-id-card mr-2" />
                        Info Utama & Barcode
                      </>
                    }
                  >
                    <InfoItem
                      label="Nama Master Barcode"
                      value={produk.barcode_nama}
                    />
                    <InfoItem
                      label="Nomor Barcode"
                      value={
                        produk.barcode_number ? (
                          <code className="text-lg bg-gray-200 p-1 border-round">
                            {produk.barcode_number}
                          </code>
                        ) : (
                          "-"
                        )
                      }
                    />
                  </Fieldset>
                </div>
                <div className="col-12 md:col-6">
                  <Fieldset
                    legend={
                      <>
                        <i className="pi pi-tags mr-2" />
                        Klasifikasi
                      </>
                    }
                  >
                    <InfoItem
                      label="Kategori (Golongan)"
                      value={produk.kategori_nama}
                    />
                    <InfoItem
                      label="Supplier"
                      value={produk.supplier_nama}
                    />
                  </Fieldset>
                </div>
                <div className="col-12 md:col-6">
                  <Fieldset
                    legend={
                      <>
                        <i className="pi pi-map-marker mr-2" />
                        Lokasi
                      </>
                    }
                  >
                    <InfoItem label="Gudang" value={produk.gudang_nama} />
                    <InfoItem label="Rak" value={produk.rak_nama} />
                  </Fieldset>
                </div>
                <div className="col-12 md:col-6">
                  <Fieldset
                    legend={
                      <>
                        <i className="pi pi-compass mr-2" />
                        Fisik & Kadaluarsa
                      </>
                    }
                  >
                    <InfoItem
                      label="Berat"
                      value={`${produk.berat || 0} Gram`}
                    />
                    <InfoItem
                      label="Tanggal Kadaluarsa"
                      value={
                        produk.punya_kadaluarsa
                          ? formatTanggal(produk.tanggal_kadaluarsa)
                          : "Tidak Punya"
                      }
                    />
                  </Fieldset>
                </div>
              </div>
            </TabPanel>

            {/* TAB 3: HARGA & SATUAN (DIRAPIKAN) */}
            <TabPanel
              header="Harga & Satuan"
              leftIcon="pi pi-dollar mr-2"
            >
              <div className="grid">
                <div className="col-12 md:col-6">
                  <InfoItem
                    label="Diskon Umum"
                    value={`${produk.diskon || 0} %`}
                  />
                </div>
                <div className="col-12 md:col-6">
                  <InfoItem
                    label="Pajak"
                    value={produk.kena_pajak ? "Kena PPN" : "Bebas PPN"}
                  />
                </div>
              </div>

              <Divider />

              {/* 🔽🔽 Menggunakan Sub-Komponen SatuanInfoBox 🔽🔽 */}

              {/* Level 1 */}
              <SatuanInfoBox
                level={1}
                nama={produk.satuan_1_nama}
                konversi={produk.konversi_1}
                hargaBeli={produk.harga_beli_1}
                hargaJual={produk.harga_jual_1}
                stokAwal={produk.stok_awal_1}
                minStok={produk.min_stock_1}
                maxStok={produk.max_stock_1}
              />

              {/* Level 2 (Hanya tampilkan jika ada) */}
              {produk.kode_satuan_2 && (
                <SatuanInfoBox
                  level={2}
                  nama={produk.satuan_2_nama}
                  konversi={produk.konversi_2}
                  hargaBeli={produk.harga_beli_2}
                  hargaJual={produk.harga_jual_2}
                  stokAwal={produk.stok_awal_2}
                  minStok={produk.min_stock_2}
                  maxStok={produk.max_stock_2}
                />
              )}

              {/* Level 3 (Hanya tampilkan jika ada) */}
              {produk.kode_satuan_3 && (
                <SatuanInfoBox
                  level={3}
                  nama={produk.satuan_3_nama}
                  konversi={produk.konversi_3}
                  hargaBeli={produk.harga_beli_3}
                  hargaJual={produk.harga_jual_3}
                  stokAwal={produk.stok_awal_3}
                  minStok={produk.min_stock_3}
                  maxStok={produk.max_stock_3}
                />
              )}
            </TabPanel>

            {/* TAB 4: INFO SISTEM */}
            <TabPanel
              header="Info Sistem"
              leftIcon="pi pi-history mr-2"
            >
              <InfoItem
                label="Dibuat Pada"
                value={formatDateTime(produk.created_at)}
              />
              <InfoItem
                label="Diperbarui Pada"
                value={formatDateTime(produk.updated_at)}
              />
            </TabPanel>
          </TabView>
        </>
      ) : (
        // ====== SKELETON LOADER (Diperbarui) ======
        <div>
          <div className="text-center mb-4">
            <Skeleton width="60%" height="2.2rem" className="mb-3 mx-auto" />
            <Skeleton width="30%" height="1.3rem" className="mb-4 mx-auto" />
            <div className="flex justify-content-center gap-2">
              <Skeleton width="120px" height="2.5rem" />
              <Skeleton width="150px" height="2.5rem" />
            </div>
          </div>
          <Divider />
          <Skeleton height="35px" className="mb-3" /> {/* Tabs */}
          {/* Skeleton untuk Grid di Tab Detail */}
          <div className="grid mt-3">
            <div className="col-12 md:col-6">
              <Skeleton height="120px" />
            </div>
            <div className="col-12 md:col-6">
              <Skeleton height="120px" />
            </div>
            <div className="col-12 md:col-6">
              <Skeleton height="120px" />
            </div>
            <div className="col-12 md:col-6">
              <Skeleton height="120px" />
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
};

export default ProdukDetailDialog;