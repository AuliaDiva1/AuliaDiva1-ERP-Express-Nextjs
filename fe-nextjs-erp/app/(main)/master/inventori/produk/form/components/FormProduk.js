"use client";

import { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { Calendar } from "primereact/calendar";
import { TabView, TabPanel } from "primereact/tabview";
import { Fieldset } from "primereact/fieldset";
import { FileUpload } from "primereact/fileupload";

/* PENTING:
  - 'onSave' akan mengirimkan 'FormData', bukan JSON.
  - Ini WAJIB karena kita meng-upload file.
  - Controller 'addProduk' dan 'updateProduk' Anda sudah siap menerima 'form-data'.
*/
const FormProduk = ({
  visible,
  onHide,
  onSave,
  selectedProduk,
  // Anda perlu mengirimkan data master ini sebagai props dari halaman utama
  kategoriOptions = [],
  gudangOptions = [],
  rakOptions = [],
  supplierOptions = [],
  satuanOptions = [],
  barcodeOptions = [], // 🔽🔽 TAMBAHAN BARU 🔽🔽
}) => {
  // === STATE UNTUK SEMUA FIELD ===

  // Tab: Detail Item
  const [kodeProduk, setKodeProduk] = useState("");
  const [namaProduk, setNamaProduk] = useState("");
  // 🔽🔽 DIUBAH (Barcode FK) 🔽🔽
  const [kodeBarcode, setKodeBarcode] = useState(null);
  // 🔼🔼 ------------------- 🔼🔼
  const [jenis, setJenis] = useState("Barang");
  const [kodeKategori, setKodeKategori] = useState(null);
  const [kodeGudang, setKodeGudang] = useState(null);
  const [kodeRak, setKodeRak] = useState(null);
  const [kodeSupplier, setKodeSupplier] = useState(null);
  const [tglKadaluarsa, setTglKadaluarsa] = useState(null);
  const [punyaKadaluarsa, setPunyaKadaluarsa] = useState(false);
  const [berat, setBerat] = useState(0);

  // Tab: Harga & Satuan (Umum)
  const [diskon, setDiskon] = useState(0);
  const [kenaPajak, setKenaPajak] = useState(false);

  // ... (State Satuan Level 1, 2, 3) ...
  const [kodeSatuan1, setKodeSatuan1] = useState(null);
  const [konversi1, setKonversi1] = useState(1);
  const [stokAwal1, setStokAwal1] = useState(0);
  const [minStock1, setMinStock1] = useState(0);
  const [maxStock1, setMaxStock1] = useState(0);
  const [hargaBeli1, setHargaBeli1] = useState(0);
  const [hargaJual1, setHargaJual1] = useState(0);

  const [kodeSatuan2, setKodeSatuan2] = useState(null);
  const [konversi2, setKonversi2] = useState(0);
  const [stokAwal2, setStokAwal2] = useState(0);
  const [minStock2, setMinStock2] = useState(0);
  const [maxStock2, setMaxStock2] = useState(0);
  const [hargaBeli2, setHargaBeli2] = useState(0);
  const [hargaJual2, setHargaJual2] = useState(0);

  const [kodeSatuan3, setKodeSatuan3] = useState(null);
  const [konversi3, setKonversi3] = useState(0);
  const [stokAwal3, setStokAwal3] = useState(0);
  const [minStock3, setMinStock3] = useState(0);
  const [maxStock3, setMaxStock3] = useState(0);
  const [hargaBeli3, setHargaBeli3] = useState(0);
  const [hargaJual3, setHargaJual3] = useState(0);

  // Tab: Gambar (File Object)
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  const [file3, setFile3] = useState(null);
  const [existingFile1, setExistingFile1] = useState(null);
  const [existingFile2, setExistingFile2] = useState(null);
  const [existingFile3, setExistingFile3] = useState(null);

  // === OPSI DROPDOWN ===
  const jenisOptions = [
    { label: "Barang", value: "Barang" },
    { label: "Jasa", value: "Jasa" },
  ];

  // 🔹 Reset Form
  const resetForm = () => {
    // 🔽🔽 DIUBAH (Kode Produk Otomatis) 🔽🔽
    setKodeProduk("(Otomatis)");
    // 🔼🔼 -------------------------------- 🔼🔼
    setNamaProduk("");
    // 🔽🔽 DIUBAH (Barcode FK) 🔽🔽
    setKodeBarcode(null);
    // 🔼🔼 --------------------- 🔼🔼
    setJenis("Barang");
    setKodeKategori(null);
    setKodeGudang(null);
    setKodeRak(null);
    setKodeSupplier(null);
    setTglKadaluarsa(null);
    setPunyaKadaluarsa(false);
    setBerat(0);
    setDiskon(0);
    setKenaPajak(false);
    // Level 1
    setKodeSatuan1(null);
    setKonversi1(1);
    setStokAwal1(0);
    setMinStock1(0);
    setMaxStock1(0);
    setHargaBeli1(0);
    setHargaJual1(0);
    // Level 2
    setKodeSatuan2(null);
    setKonversi2(0);
    setStokAwal2(0);
    setMinStock2(0);
    setMaxStock2(0);
    setHargaBeli2(0);
    setHargaJual2(0);
    // Level 3
    setKodeSatuan3(null);
    setKonversi3(0);
    setStokAwal3(0);
    setMinStock3(0);
    setMaxStock3(0);
    setHargaBeli3(0);
    setHargaJual3(0);
    // File
    setFile1(null);
    setFile2(null);
    setFile3(null);
    setExistingFile1(null);
    setExistingFile2(null);
    setExistingFile3(null);
  };

  // 🔹 Set nilai form dari selectedProduk (saat edit)
  useEffect(() => {
    if (visible) {
      if (selectedProduk) {
        setKodeProduk(selectedProduk.kode_produk || "");
        setNamaProduk(selectedProduk.nama_produk || "");
        // 🔽🔽 DIUBAH (Barcode FK) 🔽🔽
        setKodeBarcode(selectedProduk.kode_barcode || null);
        // 🔼🔼 --------------------- 🔼🔼
        setJenis(selectedProduk.jenis || "Barang");
        setKodeKategori(selectedProduk.kode_kategori || null);
        setKodeGudang(selectedProduk.kode_gudang || null);
        setKodeRak(selectedProduk.kode_rak || null);
        setKodeSupplier(selectedProduk.kode_supplier || null);
        setTglKadaluarsa(
          selectedProduk.tanggal_kadaluarsa
            ? new Date(selectedProduk.tanggal_kadaluarsa)
            : null
        );
        setPunyaKadaluarsa(selectedProduk.punya_kadaluarsa || false);
        setBerat(selectedProduk.berat || 0);
        setDiskon(selectedProduk.diskon || 0);
        setKenaPajak(selectedProduk.kena_pajak || false);
        // Level 1
        setKodeSatuan1(selectedProduk.kode_satuan_1 || null);
        setKonversi1(selectedProduk.konversi_1 || 1);
        setStokAwal1(selectedProduk.stok_awal_1 || 0);
        setMinStock1(selectedProduk.min_stock_1 || 0);
        setMaxStock1(selectedProduk.max_stock_1 || 0);
        setHargaBeli1(selectedProduk.harga_beli_1 || 0);
        setHargaJual1(selectedProduk.harga_jual_1 || 0);
        // Level 2
        setKodeSatuan2(selectedProduk.kode_satuan_2 || null);
        setKonversi2(selectedProduk.konversi_2 || 0);
        setStokAwal2(selectedProduk.stok_awal_2 || 0);
        setMinStock2(selectedProduk.min_stock_2 || 0);
        setMaxStock2(selectedProduk.max_stock_2 || 0);
        setHargaBeli2(selectedProduk.harga_beli_2 || 0);
        setHargaJual2(selectedProduk.harga_jual_2 || 0);
        // Level 3
        setKodeSatuan3(selectedProduk.kode_satuan_3 || null);
        setKonversi3(selectedProduk.konversi_3 || 0);
        setStokAwal3(selectedProduk.stok_awal_3 || 0);
        setMinStock3(selectedProduk.min_stock_3 || 0);
        setMaxStock3(selectedProduk.max_stock_3 || 0);
        setHargaBeli3(selectedProduk.harga_beli_3 || 0);
        setHargaJual3(selectedProduk.harga_jual_3 || 0);
        // File
        setExistingFile1(selectedProduk.file_gambar_1 || null);
        setExistingFile2(selectedProduk.file_gambar_2 || null);
        setExistingFile3(selectedProduk.file_gambar_3 || null);
        setFile1(null);
        setFile2(null);
        setFile3(null);
      } else {
        resetForm();
      }
    }
  }, [selectedProduk, visible]);

  // 🔹 Submit data
  const handleSubmit = () => {
    // 🔽🔽 DIUBAH (Validasi) 🔽🔽
    if (!namaProduk) {
      alert("Nama Produk wajib diisi!");
      return;
    }
    // 🔼🔼 -------------------- 🔼🔼

    const formData = new FormData();

    // 🔽🔽 DIUBAH (Kode Produk Otomatis) 🔽🔽
    // if (selectedProduk) {
    //   // Hanya kirim kode saat EDIT
    //   formData.append("kode_produk", kodeProduk);
    // }
    // 🔼🔼 ----------------------------------- 🔼🔼
    // PERBAIKAN: Selalu kirim 'kode_produk' jika ada.
    // Saat ADD, isinya "(Otomatis)", tapi backend addProduk akan MENGGANTInya.
    // Saat EDIT, isinya "PRD-xxxx", dan backend updateProduk akan MENGGUNAKANNYA (tapi tidak mengubahnya).
    // Logika Anda sebelumnya (if selectedProduk) juga sudah benar, karena backend addProduk
    // tidak memerlukannya. Kita biarkan
    if (selectedProduk) {
      formData.append("kode_produk", kodeProduk);
    }

    formData.append("nama_produk", namaProduk);
    // 🔽🔽 DIUBAH (Barcode FK) 🔽🔽
    formData.append("kode_barcode", kodeBarcode || "");
    // 🔼🔼 --------------------- 🔼🔼
    formData.append("jenis", jenis);
    formData.append("kode_kategori", kodeKategori || "");
    formData.append("kode_gudang", kodeGudang || "");
    formData.append("kode_rak", kodeRak || "");
    formData.append("kode_supplier", kodeSupplier || "");
    formData.append(
      "tanggal_kadaluarsa",
      tglKadaluarsa ? tglKadaluarsa.toISOString().split("T")[0] : ""
    );
    formData.append("berat", berat || 0);
    formData.append("diskon", diskon || 0);
    
    // 🔽🔽 PERBAIKAN (Boolean ke 1/0) - INI SUDAH BENAR 🔽🔽
    formData.append("punya_kadaluarsa", punyaKadaluarsa ? 1 : 0);
    formData.append("kena_pajak", kenaPajak ? 1 : 0);
    // 🔼🔼 ---------------------------------------------- 🔼🔼

    // Level 1
    formData.append("kode_satuan_1", kodeSatuan1 || "");
    formData.append("konversi_1", konversi1 || 1);
    formData.append("stok_awal_1", stokAwal1 || 0);
    formData.append("min_stock_1", minStock1 || 0);
    formData.append("max_stock_1", maxStock1 || 0);
    formData.append("harga_beli_1", hargaBeli1 || 0);
    formData.append("harga_jual_1", hargaJual1 || 0);

    // Level 2
    formData.append("kode_satuan_2", kodeSatuan2 || "");
    formData.append("konversi_2", konversi2 || 0);
    formData.append("stok_awal_2", stokAwal2 || 0);
    formData.append("min_stock_2", minStock2 || 0);
    formData.append("max_stock_2", maxStock2 || 0);
    formData.append("harga_beli_2", hargaBeli2 || 0);
    formData.append("harga_jual_2", hargaJual2 || 0);

    // Level 3
    formData.append("kode_satuan_3", kodeSatuan3 || "");
    formData.append("konversi_3", konversi3 || 0);
    formData.append("stok_awal_3", stokAwal3 || 0);
    formData.append("min_stock_3", minStock3 || 0);
    formData.append("max_stock_3", maxStock3 || 0);
    formData.append("harga_beli_3", hargaBeli3 || 0);
    formData.append("harga_jual_3", hargaJual3 || 0);

    // Append file (jika ada file baru dipilih)
    if (file1) formData.append("file_gambar_1", file1);
    if (file2) formData.append("file_gambar_2", file2);
    if (file3) formData.append("file_gambar_3", file3);

    onSave(formData);
  };

  // Helper untuk FileUpload
  const fileUploadHeaderTemplate = (options, existingFile) => {
    const { className, chooseButton, uploadButton, cancelButton } = options;
    return (
      <div
        className={className}
        style={{
          backgroundColor: "transparent",
          display: "flex",
          gap: "0.5rem",
          alignItems: "center" // Menambahkan alignment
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
      header={selectedProduk ? "Edit Produk" : "Tambah Produk"}
      visible={visible}
      style={{ width: "60vw", minWidth: "800px" }} // Menambah minWidth
      modal
      onHide={onHide}
    >
      <div className="p-fluid">
        <TabView>
          {/* TAB 1: DETAIL ITEM */}
          <TabPanel header="Detail Item">
            <div className="formgrid grid">
              {/* 🔽🔽 DIUBAH (Kode Produk Otomatis) 🔽🔽 */}
              <div className="field col-12 md:col-6">
                <label htmlFor="kode_produk">Kode Produk</label>
                <InputText
                  id="kode_produk"
                  value={kodeProduk}
                  disabled={true} // <-- Selalu nonaktif
                />
              </div>
              {/* 🔼🔼 -------------------------------- 🔼🔼 */}

              <div className="field col-12 md:col-6">
                <label htmlFor="nama_produk">Nama Produk *</label>
                <InputText
                  id="nama_produk"
                  value={namaProduk}
                  onChange={(e) => setNamaProduk(e.target.value)}
                  required
                />
              </div>

              {/* 🔽🔽 DIUBAH (Barcode Dropdown) 🔽🔽 */}
              <div className="field col-12 md:col-6">
                <label htmlFor="kode_barcode">Barcode (dari Master)</label>
                <Dropdown
                  id="kode_barcode"
                  value={kodeBarcode}
                  options={barcodeOptions} // <-- Dari props
                  onChange={(e) => setKodeBarcode(e.value)}
                  optionLabel="nama" // <-- Tampilkan NAMA BARANG
                  optionValue="kode_barcode" // <-- Simpan KODE BARCODE
                  filter
                  showClear
                  placeholder="Cari Barcode (dari master)"
                />
              </div>
              {/* 🔼🔼 ----------------------------- 🔼🔼 */}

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
                  options={kategoriOptions} // Prop dari parent
                  onChange={(e) => setKodeKategori(e.value)}
                  optionLabel="kategori_barang" // ❗️ PERIKSA INI
                  optionValue="kode_barang" // ❗️ PERIKSA INI
                  filter
                  showClear
                  placeholder="Cari Kategori"
                />
              </div>
              <div className="field col-12 md:col-6">
                <label htmlFor="kode_supplier">Supplier</label>
                <Dropdown
                  id="kode_supplier"
                  value={kodeSupplier}
                  options={supplierOptions} // Prop dari parent
                  onChange={(e) => setKodeSupplier(e.value)}
                  optionLabel="nama_supplier" // ❗️ PERIKSA INI
                  optionValue="kode_supplier" // ❗️ PERIKSA INI
                  filter
                  showClear
                  placeholder="Cari Supplier"
                />
              </div>
              <div className="field col-12 md:col-6">
                <label htmlFor="kode_gudang">Gudang</label>
                <Dropdown
                  id="kode_gudang"
                  value={kodeGudang}
                  options={gudangOptions} // Prop dari parent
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
                  options={rakOptions} // Prop dari parent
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
              <div className="field-checkbox col-12 md:col-6 flex align-items-center">
                <Checkbox
                  inputId="punya_kadaluarsa"
                  checked={punyaKadaluarsa}
                  onChange={(e) => setPunyaKadaluarsa(e.checked)}
                />
                <label htmlFor="punya_kadaluarsa" className="ml-2">
                  Punya Tgl Kadaluarsa
                </label>
              </div>
              <div className="field col-12 md:col-6">
                <label htmlFor="tgl_kadaluarsa">Tgl Kadaluarsa</label>
                <Calendar
                  id="tgl_kadaluarsa"
                  value={tglKadaluarsa}
                  onChange={(e) => setTglKadaluarsa(e.value)}
                  disabled={!punyaKadaluarsa}
                  showIcon
                  dateFormat="dd/mm/yy"
                />
              </div>
            </div>
          </TabPanel>

          {/* TAB 2: HARGA & SATUAN */}
          <TabPanel header="Harga & Satuan">
            <div className="formgrid grid">
              <div className="field col-6">
                <label htmlFor="diskon">Diskon (%)</label>
                <InputNumber
                  id="diskon"
                  value={diskon}
                  onValueChange={(e) => setDiskon(e.value)}
                  maxFractionDigits={2}
                  suffix=" %"
                />
              </div>
              <div className="field-checkbox col-6 flex align-items-center">
                <Checkbox
                  inputId="kena_pajak"
                  checked={kenaPajak}
                  onChange={(e) => setKenaPajak(e.checked)}
                />
                <label htmlFor="kena_pajak" className="ml-2">
                  Barang Kena Pajak (PPN)
                </label>
              </div>
            </div>

            <Fieldset legend="Satuan & Harga Level 1 (Satuan Dasar)" className="mt-3">
              <div className="formgrid grid">
                <div className="field col-6">
                  <label>Satuan 1 *</label>
                  <Dropdown
                    value={kodeSatuan1}
                    options={satuanOptions}
                    onChange={(e) => setKodeSatuan1(e.value)}
                    optionLabel="satuan_barang"
                    optionValue="kode"
                    filter
                    required
                    placeholder="Pilih Satuan (cth: PCS)"
                  />
                </div>
                <div className="field col-6">
                  <label>Konversi</label>
                  <InputNumber
                    value={konversi1}
                    onValueChange={(e) => setKonversi1(e.value)}
                    disabled
                  />
                </div>
                <div className="field col-4">
                  <label>Stok Awal</label>
                  <InputNumber
                    value={stokAwal1}
                    onValueChange={(e) => setStokAwal1(e.value)}
                  />
                </div>
                <div className="field col-4">
                  <label>Min Stok</label>
                  <InputNumber
                    value={minStock1}
                    onValueChange={(e) => setMinStock1(e.value)}
                  />
                </div>
                <div className="field col-4">
                  <label>Max Stok</label>
                  <InputNumber
                    value={maxStock1}
                    onValueChange={(e) => setMaxStock1(e.value)}
                  />
                </div>
                <div className="field col-6">
                  <label>Harga Beli 1</label>
                  <InputNumber
                    value={hargaBeli1}
                    onValueChange={(e) => setHargaBeli1(e.value)}
                    mode="currency"
                    currency="IDR"
                    locale="id-ID"
                  />
                </div>
                <div className="field col-6">
                  <label>Harga Jual 1 *</label>
                  <InputNumber
                    value={hargaJual1}
                    onValueChange={(e) => setHargaJual1(e.value)}
                    mode="currency"
                    currency="IDR"
                    locale="id-ID"
                    required
                  />
                </div>
              </div>
            </Fieldset>

            <Fieldset legend="Satuan & Harga Level 2" className="mt-3">
              {/* (Salinan dari Level 1) */}
              <div className="formgrid grid">
                <div className="field col-6">
                  <label>Satuan 2</label>
                  <Dropdown
                    value={kodeSatuan2}
                    options={satuanOptions}
                    onChange={(e) => setKodeSatuan2(e.value)}
                    optionLabel="satuan_barang"
                    optionValue="kode"
                    filter
                    showClear
                    placeholder="Pilih Satuan (cth: DUS)"
                  />
                </div>
                <div className="field col-6">
                  <label>Konversi (isi Satuan 2 = ... Satuan 1)</label>
                  <InputNumber
                    value={konversi2}
                    onValueChange={(e) => setKonversi2(e.value)}
                  />
                </div>
                {/* ... (Stok, Min, Max Level 2) ... */}
                <div className="field col-4">
                  <label>Stok Awal</label>
                  <InputNumber
                    value={stokAwal2}
                    onValueChange={(e) => setStokAwal2(e.value)}
                  />
                </div>
                <div className="field col-4">
                  <label>Min Stok</label>
                  <InputNumber
                    value={minStock2}
                    onValueChange={(e) => setMinStock2(e.value)}
                  />
                </div>
                <div className="field col-4">
                  <label>Max Stok</label>
                  <InputNumber
                    value={maxStock2}
                    onValueChange={(e) => setMaxStock2(e.value)}
                  />
                </div>
                <div className="field col-6">
                  <label>Harga Beli 2</label>
                  <InputNumber
                    value={hargaBeli2}
                    onValueChange={(e) => setHargaBeli2(e.value)}
                    mode="currency"
                    currency="IDR"
                    locale="id-ID"
                  />
                </div>
                <div className="field col-6">
                  <label>Harga Jual 2</label>
                  <InputNumber
                    value={hargaJual2}
                    onValueChange={(e) => setHargaJual2(e.value)}
                    mode="currency"
                    currency="IDR"
                    locale="id-ID"
                  />
                </div>
              </div>
            </Fieldset>

            <Fieldset legend="Satuan & Harga Level 3" className="mt-3">
              {/* (Salinan dari Level 1) */}
              <div className="formgrid grid">
                <div className="field col-6">
                  <label>Satuan 3</label>
                  <Dropdown
                    value={kodeSatuan3}
                    options={satuanOptions}
                    onChange={(e) => setKodeSatuan3(e.value)}
                    optionLabel="satuan_barang"
                    optionValue="kode"
                    filter
                    showClear
                    placeholder="Pilih Satuan (cth: KARTON)"
                  />
                </div>
                <div className="field col-6">
                  <label>Konversi (isi Satuan 3 = ... Satuan 1)</label>
                  <InputNumber
                    value={konversi3}
                    onValueChange={(e) => setKonversi3(e.value)}
                  />
                </div>
                {/* ... (Stok, Min, Max Level 3) ... */}
                <div className="field col-4">
                  <label>Stok Awal</label>
                  <InputNumber
                    value={stokAwal3}
                    onValueChange={(e) => setStokAwal3(e.value)}
                  />
                </div>
                <div className="field col-4">
                  <label>Min Stok</label>
                  <InputNumber
                    value={minStock3}
                    onValueChange={(e) => setMinStock3(e.value)}
                  />
                </div>
                <div className="field col-4">
                  <label>Max Stok</label>
                  <InputNumber
                    value={maxStock3}
                    onValueChange={(e) => setMaxStock3(e.value)}
                  />
                </div>
                <div className="field col-6">
                  <label>Harga Beli 3</label>
                  <InputNumber
                    value={hargaBeli3}
                    onValueChange={(e) => setHargaBeli3(e.value)}
                    mode="currency"
                    currency="IDR"
                    locale="id-ID"
                  />
                </div>
                <div className="field col-6">
                  <label>Harga Jual 3</label>
                  <InputNumber
                    value={hargaJual3}
                    onValueChange={(e) => setHargaJual3(e.value)}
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
                <label>Gambar 1 (Utama)</label>
                <FileUpload
                  name="file_gambar_1"
                  accept="image/*"
                  maxFileSize={2000000} // 2MB
                  mode="advanced"
                  auto={false} // Jangan auto-upload
                  customUpload={true} // Kita handle manual
                  onSelect={(e) => setFile1(e.files[0])}
                  onClear={() => {
                    setFile1(null);
                  }}
                  onRemove={() => {
                    setFile1(null);
                  }}
                  emptyTemplate={<p>Pilih atau seret file ke sini.</p>}
                  headerTemplate={(options) =>
                    fileUploadHeaderTemplate(options, existingFile1)
                  }
                />
              </div>
              <div className="field col-12">
                <label>Gambar 2</label>
                <FileUpload
                  name="file_gambar_2"
                  accept="image/*"
                  maxFileSize={2000000}
                  mode="advanced"
                  auto={false}
                  customUpload={true}
                  onSelect={(e) => setFile2(e.files[0])}
                  onClear={() => {
                    setFile2(null);
                  }}
                  onRemove={() => {
                    setFile2(null);
                  }}
                  emptyTemplate={<p>Pilih atau seret file ke sini.</p>}
                  headerTemplate={(options) =>
                    fileUploadHeaderTemplate(options, existingFile2)
                  }
                />
              </div>
              <div className="field col-12">
                <label>Gambar 3</label>
                <FileUpload
                  name="file_gambar_3"
                  accept="image/*"
                  maxFileSize={2000000}
                  mode="advanced"
                  auto={false}
                  customUpload={true}
                  onSelect={(e) => setFile3(e.files[0])}
                  onClear={() => {
                    setFile3(null);
                  }}
                  onRemove={() => {
                    setFile3(null);
                  }}
                  emptyTemplate={<p>Pilih atau seret file ke sini.</p>}
                  headerTemplate={(options) =>
                    fileUploadHeaderTemplate(options, existingFile3)
                  }
                />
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

export default FormProduk;