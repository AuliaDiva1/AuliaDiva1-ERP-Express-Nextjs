// file: src/components/FormBahanBaku.js

"use client";

import { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox"; // Tetap diimpor, tapi tidak digunakan
import { Calendar } from "primereact/calendar";
import { TabView, TabPanel } from "primereact/tabview";
import { Fieldset } from "primereact/fieldset";
import { FileUpload } from "primereact/fileupload";

/*
 * PERBAIKAN:
 * 1. Menghapus state, useEffect, dan formData.append() untuk field yang 
 * TIDAK ADA di DB: konversi, minStock, maxStock, dan punya_kadaluarsa.
 * 2. Menghapus komponen UI yang terkait (Checkbox punya_kadaluarsa).
 */
const FormBahanBaku = ({
    visible,
    onHide,
    onSave,
    selectedBahanBaku,
    // Data master (dari props parent)
    kategoriOptions = [],
    gudangOptions = [],
    rakOptions = [],
    satuanOptions = [],
    barcodeOptions = [], 
}) => {
    // === STATE UNTUK SEMUA FIELD ===

    // Tab: Detail Item
    const [kode, setKode] = useState("");
    const [namaProduk, setNamaProduk] = useState("");
    const [kodeBarcode, setKodeBarcode] = useState(null);
    const [jenis, setJenis] = useState("Barang");
    const [kodeKategori, setKodeKategori] = useState(null);
    const [kodeGudang, setKodeGudang] = useState(null);
    const [kodeRak, setKodeRak] = useState(null);
    const [tglKadaluarsa, setTglKadaluarsa] = useState(null);
    // 🛑 HAPUS STATE: const [punyaKadaluarsa, setPunyaKadaluarsa] = useState(false);
    const [berat, setBerat] = useState(0);

    // Tab: Harga & Satuan
    const [kodeSatuan, setKodeSatuan] = useState(null);
    const [stokAwal, setStokAwal] = useState(0);
    const [hargaBeli, setHargaBeli] = useState(0);
    const [hargaJual, setHargaJual] = useState(0);

    // Tab: Gambar
    const [fileGambar, setFileGambar] = useState(null);
    const [existingFileGambar, setExistingFileGambar] = useState(null);

    // === OPSI DROPDOWN ===
    const jenisOptions = [
        { label: "Barang", value: "Barang" },
        { label: "Jasa", value: "Jasa" },
    ];

    // 🔹 Reset Form
    const resetForm = () => {
        setKode("(Otomatis)");
        setNamaProduk("");
        setKodeBarcode(null);
        setJenis("Barang");
        setKodeKategori(null);
        setKodeGudang(null);
        setKodeRak(null);
        setTglKadaluarsa(null);
        // 🛑 HAPUS RESET: setPunyaKadaluarsa(false);
        setBerat(0);
        
        // Level Satuan
        setKodeSatuan(null);
        setStokAwal(0);
        setHargaBeli(0);
        setHargaJual(0);

        // File
        setFileGambar(null);
        setExistingFileGambar(null);
    };

    // 🔹 Set nilai form dari selectedBahanBaku (saat edit)
    useEffect(() => {
        if (visible) {
            if (selectedBahanBaku) {
                // Detail Item
                setKode(selectedBahanBaku.kode || "");
                setNamaProduk(selectedBahanBaku.nama_produk || "");
                setKodeBarcode(selectedBahanBaku.kode_barcode || null);
                setJenis(selectedBahanBaku.jenis || "Barang");
                setKodeKategori(selectedBahanBaku.kode_kategori || null);
                setKodeGudang(selectedBahanBaku.kode_gudang || null);
                setKodeRak(selectedBahanBaku.kode_rak || null);
                setTglKadaluarsa(
                    selectedBahanBaku.tanggal_kadaluarsa
                        ? new Date(selectedBahanBaku.tanggal_kadaluarsa)
                        : null
                );
                // 🛑 HAPUS SET: setPunyaKadaluarsa(selectedBahanBaku.punya_kadaluarsa || false);
                setBerat(selectedBahanBaku.berat || 0);

                // Level Satuan
                setKodeSatuan(selectedBahanBaku.kode_satuan || null);
                setStokAwal(selectedBahanBaku.stok_awal || 0);
                setHargaBeli(selectedBahanBaku.harga_beli || 0);
                setHargaJual(selectedBahanBaku.harga_jual || 0);
                
                // File
                setExistingFileGambar(selectedBahanBaku.path_gambar || null);
                setFileGambar(null);
            } else {
                resetForm();
            }
        }
    }, [selectedBahanBaku, visible]);

    // 🔹 Submit data
    const handleSubmit = () => {
        if (!namaProduk) {
            alert("Nama Produk wajib diisi!");
            return;
        }
        if (!kodeSatuan) {
            alert("Satuan wajib diisi!");
            return;
        }

        const formData = new FormData();
        
        // Kirim ID (untuk UPDATE)
        if (selectedBahanBaku) {
            formData.append("id", selectedBahanBaku.id); // Asumsi primary key adalah 'id'
            formData.append("kode", kode); // Kirim kode yang ada
        }

        // Detail Item
        formData.append("nama_produk", namaProduk);
        formData.append("kode_barcode", kodeBarcode || "");
        formData.append("jenis", jenis);
        formData.append("kode_kategori", kodeKategori || "");
        formData.append("kode_gudang", kodeGudang || "");
        formData.append("kode_rak", kodeRak || "");
        formData.append(
            "tanggal_kadaluarsa",
            tglKadaluarsa ? tglKadaluarsa.toISOString().split("T")[0] : ""
        );
        formData.append("berat", berat || 0);
        // 🛑 HAPUS APPEND: formData.append("punya_kadaluarsa", punyaKadaluarsa ? 1 : 0);
        
        // Level Satuan (Pastikan konversi, min_stock, max_stock juga tidak ada)
        formData.append("kode_satuan", kodeSatuan || "");
        // formData.append("konversi", 1); // Tidak perlu
        formData.append("stok_awal", stokAwal || 0);
        // formData.append("min_stock", 0); // Tidak perlu
        // formData.append("max_stock", 0); // Tidak perlu
        formData.append("harga_beli", hargaBeli || 0);
        formData.append("harga_jual", hargaJual || 0);

        // =================================================================
        // Pengiriman File (Logika ini sudah benar)
        // =================================================================
        
        if (fileGambar) {
            formData.append("path_gambar", fileGambar); 
        } else if (selectedBahanBaku) {
            if (existingFileGambar) {
                formData.append("path_gambar", existingFileGambar);
            } else {
                formData.append("path_gambar", "null"); 
            }
        }
        
        onSave(formData);
    };

    // Helper untuk FileUpload (TIDAK BERUBAH)
    const fileUploadHeaderTemplate = (options, existingFile) => {
        const { className, chooseButton, cancelButton } = options;
        return (
            <div
                className={className}
                style={{
                    backgroundColor: "transparent",
                    display: "flex",
                    gap: "0.5rem",
                    alignItems: "center"
                }}
            >
                {chooseButton}
                {cancelButton}
                {existingFile && (
                    <span className="p-tag p-tag-info ml-2">
                        File lama: {existingFile.split("/").pop()}
                    </span>
                )}
            </div>
        );
    };

    return (
        <Dialog
            header={selectedBahanBaku ? "Edit Bahan Baku" : "Tambah Bahan Baku"}
            visible={visible}
            style={{ width: "60vw", minWidth: "800px" }}
            modal
            onHide={onHide}
        >
            <div className="p-fluid">
                <TabView>
                    {/* TAB 1: DETAIL ITEM */}
                    <TabPanel header="Detail Item">
                        <div className="formgrid grid">
                            {/* ... (Kode Bahan Baku s/d Rak) */}
                            <div className="field col-12 md:col-6">
                                <label htmlFor="kode">Kode Bahan Baku</label>
                                <InputText id="kode" value={kode} disabled={true} />
                            </div>

                            <div className="field col-12 md:col-6">
                                <label htmlFor="nama_produk">Nama Bahan Baku *</label>
                                <InputText
                                    id="nama_produk"
                                    value={namaProduk}
                                    onChange={(e) => setNamaProduk(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="field col-12 md:col-6">
                                <label htmlFor="kode_barcode">Barcode (dari Master)</label>
                                <Dropdown
                                    id="kode_barcode"
                                    value={kodeBarcode}
                                    options={barcodeOptions}
                                    onChange={(e) => setKodeBarcode(e.value)}
                                    optionLabel="nama" // ❗️ Sesuaikan
                                    optionValue="kode_barcode" // ❗️ Sesuaikan
                                    filter
                                    showClear
                                    placeholder="Cari Barcode"
                                />
                            </div>

                            <div className="field col-12 md:col-6">
                                <label htmlFor="jenis">Jenis</label>
                                <Dropdown
                                    id="jenis"
                                    value={jenis}
                                    options={jenisOptions}
                                    onChange={(e) => setJenis(e.value)}
                                />
                            </div>
                            <div className="field col-12 md:col-6">
                                <label htmlFor="kode_kategori">Kategori (Golongan)</label>
                                <Dropdown
                                    id="kode_kategori"
                                    value={kodeKategori}
                                    options={kategoriOptions}
                                    onChange={(e) => setKodeKategori(e.value)}
                                    optionLabel="kategori_barang" // ❗️ PERIKSA INI
                                    optionValue="kode_barang" // ❗️ PERIKSA INI
                                    filter
                                    showClear
                                    placeholder="Cari Kategori"
                                />
                            </div>
                            
                            <div className="field col-12 md:col-6">
                                <label htmlFor="kode_gudang">Gudang</label>
                                <Dropdown
                                    id="kode_gudang"
                                    value={kodeGudang}
                                    options={gudangOptions}
                                    onChange={(e) => setKodeGudang(e.value)}
                                    optionLabel="keterangan" // ❗️ PERIKSA INI
                                    optionValue="kode" // ❗️ PERIKSA INI
                                    filter
                                    showClear
                                    placeholder="Cari Gudang"
                                />
                            </div>
                            <div className="field col-12 md:col-6">
                                <label htmlFor="kode_rak">Rak</label>
                                <Dropdown
                                    id="kode_rak"
                                    value={kodeRak}
                                    options={rakOptions}
                                    onChange={(e) => setKodeRak(e.value)}
                                    optionLabel="keterangan" // ❗️ PERIKSA INI
                                    optionValue="kode" // ❗️ PERIKSA INI
                                    filter
                                    showClear
                                    placeholder="Cari Rak"
                                />
                            </div>
                            <div className="field col-12 md:col-6">
                                <label htmlFor="berat">Berat (Gram)</label>
                                <InputNumber
                                    id="berat"
                                    value={berat}
                                    onValueChange={(e) => setBerat(e.value)}
                                    mode="decimal"
                                />
                            </div>
                            {/* 🛑 HAPUS CHECKBOX punya_kadaluarsa */}
                            
                            <div className="field col-12 md:col-6">
                                <label htmlFor="tgl_kadaluarsa">Tgl Kadaluarsa</label>
                                <Calendar
                                    id="tgl_kadaluarsa"
                                    value={tglKadaluarsa}
                                    onChange={(e) => setTglKadaluarsa(e.value)}
                                    // 🛑 HAPUS disabled={!punyaKadaluarsa}
                                    showIcon
                                    dateFormat="dd/mm/yy"
                                />
                            </div>
                        </div>
                    </TabPanel>

                    {/* TAB 2: HARGA & SATUAN */}
                    <TabPanel header="Satuan & Harga">
                        <Fieldset legend="Satuan & Harga Dasar" className="mt-3">
                            <div className="formgrid grid">
                                <div className="field col-12 md:col-6">
                                    <label>Satuan *</label>
                                    <Dropdown
                                        value={kodeSatuan}
                                        options={satuanOptions}
                                        onChange={(e) => setKodeSatuan(e.value)}
                                        optionLabel="satuan_barang" // ❗️ PERIKSA INI
                                        optionValue="kode" // ❗️ PERIKSA INI
                                        filter
                                        required
                                        placeholder="Pilih Satuan (cth: KG)"
                                    />
                                </div>
                                {/* 🛑 HAPUS UI: Konversi */}
                                
                                <div className="field col-12 md:col-6">
                                    <label>Stok Awal</label>
                                    <InputNumber
                                        value={stokAwal}
                                        onValueChange={(e) => setStokAwal(e.value)}
                                    />
                                </div>
                                
                                {/* 🛑 HAPUS UI: Min Stock dan Max Stock */}
                                
                                <div className="field col-12 md:col-6">
                                    <label>Harga Beli *</label>
                                    <InputNumber
                                        value={hargaBeli}
                                        onValueChange={(e) => setHargaBeli(e.value)}
                                        mode="currency"
                                        currency="IDR"
                                        locale="id-ID"
                                        required
                                    />
                                </div>
                                <div className="field col-12 md:col-6">
                                    <label>Harga Jual (Opsional)</label>
                                    <InputNumber
                                        value={hargaJual}
                                        onValueChange={(e) => setHargaJual(e.value)}
                                        mode="currency"
                                        currency="IDR"
                                        locale="id-ID"
                                    />
                                </div>
                            </div>
                        </Fieldset>
                    </TabPanel>

                    {/* TAB 3: GAMBAR */}
                    <TabPanel header="Gambar">
                        <div className="formgrid grid">
                            <div className="field col-12">
                                <label>Gambar Bahan Baku</label>
                                <FileUpload
                                    accept="image/*"
                                    maxFileSize={5000000} // 5MB (Sesuai Multer)
                                    mode="advanced"
                                    auto={false} 
                                    customUpload={true} 
                                    onSelect={(e) => setFileGambar(e.files[0])}
                                    onClear={() => {
                                        setFileGambar(null);
                                        if(selectedBahanBaku) setExistingFileGambar(null);
                                    }}
                                    onRemove={() => {
                                        setFileGambar(null);
                                        if(selectedBahanBaku) setExistingFileGambar(null);
                                    }}
                                    emptyTemplate={<p>Pilih atau seret file ke sini.</p>}
                                    headerTemplate={(options) =>
                                        fileUploadHeaderTemplate(options, existingFileGambar)
                                    }
                                />
                                {existingFileGambar && (
                                    <div className="mt-3">
                                        <p>Pratinjau Gambar Lama:</p>
                                        <img 
                                            src={`/uploads/bahanbaku/${existingFileGambar.split("/").pop()}`} 
                                            alt="Gambar Lama" 
                                            style={{ maxWidth: '200px', maxHeight: '200px' }}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </TabPanel>
                </TabView>

                {/* FOOTER BUTTONS */}
                <div className="flex justify-content-end gap-2 mt-5">
                    <Button
                        label="Batal"
                        icon="pi pi-times"
                        className="p-button-text"
                        onClick={onHide}
                    />
                    <Button label="Simpan" icon="pi pi-check" onClick={handleSubmit} />
                </div>
            </div>
        </Dialog>
    );
};

export default FormBahanBaku;