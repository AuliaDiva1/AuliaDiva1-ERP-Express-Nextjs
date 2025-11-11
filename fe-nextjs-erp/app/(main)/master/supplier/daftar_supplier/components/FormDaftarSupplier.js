"use client";

import { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea"; // Untuk alamat
import { Dropdown } from "primereact/dropdown"; // Untuk Jenis Supplier
import { Button } from "primereact/button";

/**
 * Komponen Form untuk Tambah/Edit Supplier
 * @param {object} props
 * @param {boolean} props.visible - Kontrol visibilitas dialog
 * @param {function} props.onHide - Fungsi untuk menutup dialog
 * @param {function} props.onSave - Fungsi untuk submit data
 * @param {object} props.selectedSupplier - Data supplier yang akan diedit (null jika mode tambah)
 * @param {Array<object>} props.jenisSupplierList - List jenis supplier untuk dropdown (cth: [{kode: 'SUP001', keterangan: 'Elektronik'}])
 */
const FormDaftarSupplier = ({
  visible,
  onHide,
  onSave,
  selectedSupplier,
  jenisSupplierList = [], // Default ke array kosong
}) => {
  // State untuk semua field di form
  const [kodeSupplier, setKodeSupplier] = useState("");
  const [namaSupplier, setNamaSupplier] = useState("");
  const [alamat, setAlamat] = useState("");
  const [telepon, setTelepon] = useState("");
  const [email, setEmail] = useState("");
  const [pic, setPic] = useState("");
  const [kodeJenis, setKodeJenis] = useState(null); // 'null' untuk Dropdown

  // 🔹 Set nilai form saat 'selectedSupplier' berubah (mode edit)
  useEffect(() => {
    if (selectedSupplier) {
      setKodeSupplier(selectedSupplier.kode_supplier || "");
      setNamaSupplier(selectedSupplier.nama_supplier || "");
      setAlamat(selectedSupplier.alamat || "");
      setTelepon(selectedSupplier.telepon || "");
      setEmail(selectedSupplier.email || "");
      setPic(selectedSupplier.pic || "");
      setKodeJenis(selectedSupplier.kode_jenis || null);
    } else {
      // Reset form (mode tambah)
      setKodeSupplier("");
      setNamaSupplier("");
      setAlamat("");
      setTelepon("");
      setEmail("");
      setPic("");
      setKodeJenis(null);
    }
  }, [selectedSupplier, visible]); // 'visible' memastikan form reset saat dibuka

  // 🔹 Submit data
  const handleSubmit = () => {
    // Validasi dasar
    if (!kodeSupplier || !namaSupplier || !kodeJenis) {
      alert("Kode, Nama, dan Jenis Supplier wajib diisi!");
      return;
    }

    onSave({
      kode_supplier: kodeSupplier,
      nama_supplier: namaSupplier,
      alamat: alamat,
      telepon: telepon,
      email: email,
      pic: pic,
      kode_jenis: kodeJenis,
    });
  };

  return (
    <Dialog
      header={selectedSupplier ? "Edit Supplier" : "Tambah Supplier Baru"}
      visible={visible}
      style={{ width: "45vw" }} // Sedikit lebih lebar
      modal
      onHide={onHide}
    >
      <div className="p-fluid">
        {/* Baris 1: Kode & Nama */}
        <div className="grid formgrid">
          <div className="field col-6">
            <label htmlFor="kode_supplier">Kode Supplier *</label>
            <InputText
              id="kode_supplier"
              value={kodeSupplier}
              onChange={(e) => setKodeSupplier(e.target.value)}
              placeholder="Contoh: S-001"
            />
          </div>
          <div className="field col-6">
            <label htmlFor="nama_supplier">Nama Supplier *</label>
            <InputText
              id="nama_supplier"
              value={namaSupplier}
              onChange={(e) => setNamaSupplier(e.target.value)}
              placeholder="Contoh: PT. Sukses Jaya"
            />
          </div>
        </div>

        {/* Baris 2: Jenis Supplier */}
        <div className="field mt-3">
          <label htmlFor="kode_jenis">Jenis Supplier *</label>
          <Dropdown
            id="kode_jenis"
            value={kodeJenis}
            options={jenisSupplierList} // Data dari props
            onChange={(e) => setKodeJenis(e.value)}
            optionLabel="keterangan" // Tampilkan 'keterangan' (cth: Supplier Elektronik)
            optionValue="kode" // Simpan 'kode' (cth: SUP001)
            placeholder="Pilih Jenis Supplier"
          />
        </div>

        {/* Baris 3: Alamat */}
        <div className="field mt-3">
          <label htmlFor="alamat">Alamat</label>
          <InputTextarea
            id="alamat"
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            rows={3}
            placeholder="Jl. Glodok No. 123"
          />
        </div>

        {/* Baris 4: Telepon & Email */}
        <div className="grid formgrid">
          <div className="field col-6">
            <label htmlFor="telepon">Telepon</label>
            <InputText
              id="telepon"
              value={telepon}
              onChange={(e) => setTelepon(e.target.value)}
              placeholder="021-555-1234"
            />
          </div>
          <div className="field col-6">
            <label htmlFor="email">Email</label>
            <InputText
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sales@suksesjaya.com"
            />
          </div>
        </div>

        {/* Baris 5: PIC */}
        <div className="field mt-3">
          <label htmlFor="pic">Kontak PIC</label>
          <InputText
            id="pic"
            value={pic}
            onChange={(e) => setPic(e.target.value)}
            placeholder="Bapak Anton"
          />
        </div>

        {/* Tombol Simpan & Batal */}
        <div className="flex justify-content-end gap-2 mt-4">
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

export default FormDaftarSupplier;