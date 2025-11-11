"use client";

import React, { useMemo } from "react";
import { Dialog } from "primereact/dialog";
import { Divider } from "primereact/divider";
import { Skeleton } from "primereact/skeleton";
import { Tag } from "primereact/tag";
import { TabView, TabPanel } from "primereact/tabview";
import { Fieldset } from "primereact/fieldset";
import { Image } from "primereact/image";
import { Galleria } from "primereact/galleria";

// === KONSTANTA & HELPER (DI LUAR KOMPONEN) ===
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
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Membuat URL gambar
 */
const getImageUrl = (filePath) => {
  if (!filePath) return null;
  // Menangani jika path sudah URL lengkap, jika tidak, asumsikan berada di folder 'bahan_baku'
  const finalPath = filePath.startsWith('http') ? filePath : `${API_URL}/uploads/bahanbaku/${filePath.split('/').pop()}`;
  return finalPath;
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
 * Sub-Komponen Satuan Tunggal (Disesuaikan dengan skema Anda)
 */
const SatuanInfoBox = ({ kodeSatuan, hargaBeli, hargaJual, stokAwal }) => {
    return (
        <Fieldset legend={<><i className={`pi pi-box mr-2`} /> **Informasi Satuan**</>} className="mb-3">
            <div className="grid">
                <div className="col-12 md:col-4">
                    <InfoItem label="Kode Satuan" value={kodeSatuan} large/>
                </div>
                <div className="col-12 md:col-4">
                    <InfoItem label="Harga Beli" value={formatRupiah(hargaBeli)} large/>
                </div>
                <div className="col-12 md:col-4">
                    {/* Harga Jual ditampilkan jika ada, walau jarang di Bahan Baku */}
                    <InfoItem label="Harga Jual" value={formatRupiah(hargaJual)} large/>
                </div>
                <div className="col-12">
                    <InfoItem label="Stok Awal" value={stokAwal || 0} large/>
                </div>
            </div>
        </Fieldset>
    );
};

/**
 * ==========================================================
 * KOMPONEN UTAMA: Dialog untuk menampilkan detail lengkap Bahan Baku
 * ==========================================================
 */
const BahanBakuDetailDialog = ({ visible, onHide, bahanBaku }) => {
  
  // === HELPER GAMBAR (Menggunakan useMemo) ===
  const gambarList = useMemo(() => {
    if (!bahanBaku || !bahanBaku.path_gambar) {
        return [{
          itemImageSrc: "https://placehold.co/600x400?text=Tidak+Ada+Gambar",
          thumbnailImageSrc: "https://placehold.co/100x75?text=N/A",
          alt: "Tidak ada gambar",
          title: "Tidak ada gambar",
        }];
    }

    const url = getImageUrl(bahanBaku.path_gambar);
    return [{
      itemImageSrc: url,
      thumbnailImageSrc: url,
      alt: `Gambar - ${bahanBaku.nama_produk}`,
      title: `Gambar Utama`,
    }];

  // Penyesuaian dependency array agar lebih eksplisit
  }, [bahanBaku?.path_gambar, bahanBaku?.nama_produk]); 

  // === HEADER DIALOG ===
  const dialogHeader = (
    <div className="flex align-items-center gap-2">
      <i className="pi pi-search-plus text-primary text-2xl"></i>
      <span className="font-bold text-xl">Detail Lengkap Bahan Baku</span>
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
      {bahanBaku ? (
        // ====== KONTEN UTAMA JIKA DATA BAHAN BAKU ADA ======
        <>
          {/* ====== HEADER INFO UTAMA ====== */}
          <div className="text-center mb-4">
            <h2 className="mt-0 mb-2 text-primary text-3xl font-bold">
              {bahanBaku.nama_produk} 
            </h2>
            <InfoItem label="Kode Bahan Baku" value={bahanBaku.kode} large /> 
            <div className="flex flex-wrap justify-content-center gap-2 mt-3">
              <Tag
                severity="info" 
                value={bahanBaku.jenis?.toUpperCase() || "BAHAN BAKU"} 
                icon="pi pi-box"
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
              header="Gambar Bahan Baku"
              leftIcon="pi pi-image mr-2"
            >
              <Galleria
                value={gambarList}
                numVisible={1}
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
                    legend={<><i className="pi pi-id-card mr-2" /> **Info Utama & Barcode**</>}
                  >
                    <InfoItem
                      label="Nomor Barcode"
                      value={
                        bahanBaku.kode_barcode ? (
                          <code className="text-lg bg-gray-200 p-1 border-round">
                            {bahanBaku.kode_barcode}
                          </code>
                        ) : ("-")
                      }
                    />
                  </Fieldset>
                </div>
                <div className="col-12 md:col-6">
                  <Fieldset
                    legend={<><i className="pi pi-tags mr-2" /> **Klasifikasi**</>}
                  >
                    <InfoItem
                      label="Kode Kategori"
                      value={bahanBaku.kode_kategori} 
                    />
                  </Fieldset>
                </div>
                <div className="col-12 md:col-6">
                  <Fieldset
                    legend={<><i className="pi pi-map-marker mr-2" /> **Lokasi**</>}
                  >
                    <InfoItem label="Kode Gudang" value={bahanBaku.kode_gudang} />
                    <InfoItem label="Kode Rak" value={bahanBaku.kode_rak} /> 
                  </Fieldset>
                </div>
                <div className="col-12 md:col-6">
                  <Fieldset
                    legend={<><i className="pi pi-compass mr-2" /> **Fisik & Kadaluarsa**</>}
                  >
                    <InfoItem
                      label="Berat"
                      value={`${bahanBaku.berat || 0} Gram`}
                    />
                    <InfoItem
                      label="Tanggal Kadaluarsa"
                      value={formatTanggal(bahanBaku.tanggal_kadaluarsa)}
                    />
                  </Fieldset>
                </div>
              </div>
            </TabPanel>

            {/* TAB 3: HARGA & SATUAN */}
            <TabPanel
              header="Harga & Satuan"
              leftIcon="pi pi-dollar mr-2"
            >
              <SatuanInfoBox
                kodeSatuan={bahanBaku.kode_satuan}
                hargaBeli={bahanBaku.harga_beli}
                hargaJual={bahanBaku.harga_jual}
                stokAwal={bahanBaku.stok_awal}
              />
            </TabPanel>

            {/* TAB 4: INFO SISTEM */}
            <TabPanel
              header="Info Sistem"
              leftIcon="pi pi-history mr-2"
            >
              <InfoItem
                label="Dibuat Pada"
                value={formatDateTime(bahanBaku.created_at)}
              />
              <InfoItem
                label="Diperbarui Pada"
                value={formatDateTime(bahanBaku.updated_at)}
              />
            </TabPanel>
          </TabView>
        </>
      ) : (
        // ====== SKELETON LOADER ======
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
          <Skeleton height="35px" className="mb-3" /> 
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

export default BahanBakuDetailDialog;