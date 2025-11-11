"use client";

import { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown"; // Untuk Supplier & Barcode
import { InputNumber } from "primereact/inputnumber"; // Untuk Stok & Reorder
import { Button } from "primereact/button";

/**
 * Komponen Form untuk Tambah/Edit Stok Supplier
 * @param {object} props
 * @param {boolean} props.visible - Kontrol visibilitas dialog
 * @param {function} props.onHide - Fungsi untuk menutup dialog
 * @param {function} props.onSave - Fungsi untuk submit data
 * @param {object} props.selectedStok - Data stok yang akan diedit (null jika mode tambah)
 * @param {Array<object>} props.supplierList - List supplier (cth: [{kode_supplier: 'S-001', nama_supplier: 'PT A'}])
 * @param {Array<object>} props.barcodeList - List barcode/barang (cth: [{kode_barcode: 'BC001', nama: 'Barang A'}])
 */
const FormStokSupplier = ({
  visible,
  onHide,
  onSave,
  selectedStok,
  supplierList = [], // Data untuk dropdown supplier
  barcodeList = [], // Data untuk dropdown barcode
}) => {
  // State untuk 4 field di form
  const [kodeSupplier, setKodeSupplier] = useState(null);
  const [kodeBarcode, setKodeBarcode] = useState(null);
  const [reorderPoint, setReorderPoint] = useState(0);
  const [sisaStok, setSisaStok] = useState(0);

  // 🔹 Set nilai form saat 'selectedStok' berubah (mode edit)
  useEffect(() => {
    if (selectedStok) {
      setKodeSupplier(selectedStok.kode_supplier || null);
      setKodeBarcode(selectedStok.kode_barcode || null);
      setReorderPoint(selectedStok.reorder_point || 0);
      setSisaStok(selectedStok.sisa_stok || 0);
    } else {
      // Reset form (mode tambah)
      setKodeSupplier(null);
      setKodeBarcode(null);
      setReorderPoint(0);
      setSisaStok(0);
    }
  }, [selectedStok, visible]); // 'visible' memastikan form reset saat dibuka

  // 🔹 Submit data
  const handleSubmit = () => {
    // Validasi dasar
    if (!kodeSupplier || !kodeBarcode) {
      alert("Supplier dan Barcode (Barang) wajib diisi!");
      return;
    }

    onSave({
      kode_supplier: kodeSupplier,
      kode_barcode: kodeBarcode,
      reorder_point: reorderPoint || 0, // Pastikan kirim angka
      sisa_stok: sisaStok || 0, // Pastikan kirim angka
    });
  };

  return (
    <Dialog
      header={selectedStok ? "Edit Stok Supplier" : "Tambah Stok Supplier"}
      visible={visible}
      style={{ width: "45vw" }}
      modal
      onHide={onHide}
    >
      <div className="p-fluid">
        {/* Baris 1: Dropdown Supplier */}
        <div className="field">
          <label htmlFor="kode_supplier">Supplier *</label>
          <Dropdown
            id="kode_supplier"
            value={kodeSupplier}
            options={supplierList} // Data dari props
            onChange={(e) => setKodeSupplier(e.value)}
            optionLabel="nama_supplier" // Tampilkan nama
            optionValue="kode_supplier" // Simpan kode
            placeholder="Pilih Supplier"
            filter // Tambahkan filter search
            disabled={!!selectedStok} // Tidak bisa diubah saat edit
          />
        </div>

        {/* Baris 2: Dropdown Barcode (Barang) */}
        <div className="field mt-3">
          <label htmlFor="kode_barcode">Barcode (Barang) *</label>
          <Dropdown
            id="kode_barcode"
            value={kodeBarcode}
            options={barcodeList} // Data dari props
            onChange={(e) => setKodeBarcode(e.value)}
            optionLabel="nama" // Tampilkan nama barang
            optionValue="kode_barcode" // Simpan kode barcode
            placeholder="Pilih Barang"
            filter // Tambahkan filter search
            disabled={!!selectedStok} // Tidak bisa diubah saat edit
          />
        </div>

        {/* Baris 3: Reorder & Sisa Stok */}
        <div className="grid formgrid mt-3">
          <div className="field col-6">
            <label htmlFor="reorder_point">Reorder Point</label>
            <InputNumber
              id="reorder_point"
              value={reorderPoint}
              onValueChange={(e) => setReorderPoint(e.value)}
              min={0}
              placeholder="Contoh: 10"
            />
          </div>
          <div className="field col-6">
            <label htmlFor="sisa_stok">Sisa Stok</label>
            <InputNumber
              id="sisa_stok"
              value={sisaStok}
              onValueChange={(e) => setSisaStok(e.value)}
              min={0}
              placeholder="Contoh: 50"
            />
          </div>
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

export default FormStokSupplier;