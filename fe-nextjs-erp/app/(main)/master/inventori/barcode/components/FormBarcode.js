"use client";

import { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";

const FormBarcode = ({ visible, onHide, onSave, selectedBarcode }) => {
  const [kodeBarcode, setKodeBarcode] = useState("");
  const [nama, setNama] = useState("");
  const [barcode, setBarcode] = useState("");
  const [status, setStatus] = useState("Aktif"); // default
  const [keterangan, setKeterangan] = useState("");

  // 🔹 Pilihan dropdown
  const statusOptions = [
    { label: "Aktif", value: "Aktif" },
    { label: "Tidak Aktif", value: "Tidak Aktif" },
  ];

  // 🔹 Set nilai form dari selectedBarcode
  useEffect(() => {
    if (selectedBarcode) {
      setKodeBarcode(selectedBarcode.kode_barcode || "");
      setNama(selectedBarcode.nama || "");
      setBarcode(selectedBarcode.barcode || "");
      setStatus(selectedBarcode.status ? "Aktif" : "Tidak Aktif"); // ← fix
      setKeterangan(selectedBarcode.keterangan || "");
    } else {
      setKodeBarcode("");
      setNama("");
      setBarcode("");
      setStatus("Aktif");
      setKeterangan("");
    }
  }, [selectedBarcode, visible]);

  // 🔹 Submit data
  const handleSubmit = () => {
    if (!kodeBarcode || !nama || !barcode) {
      alert("Kode, Nama, dan Barcode wajib diisi!");
      return;
    }

    onSave({
      kode_barcode: kodeBarcode,
      nama,
      barcode,
      status,
      keterangan,
    });
  };

  return (
    <Dialog
      header={selectedBarcode ? "Edit Barcode" : "Tambah Barcode"}
      visible={visible}
      style={{ width: "40vw" }}
      modal
      onHide={onHide}
    >
      <div className="p-fluid">
        <div className="field">
          <label htmlFor="kode_barcode">Kode Barcode</label>
          <InputText
            id="kode_barcode"
            value={kodeBarcode}
            onChange={(e) => setKodeBarcode(e.target.value)}
            placeholder="Contoh: BC001"
          />
        </div>

        <div className="field">
          <label htmlFor="nama">Nama Barang</label>
          <InputText
            id="nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Produk A"
          />
        </div>

        <div className="field">
          <label htmlFor="barcode">Nomor Barcode</label>
          <InputText
            id="barcode"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            placeholder="Contoh: 1234567890123"
          />
        </div>

        <div className="field mt-3">
          <label htmlFor="status">Status</label>
          <Dropdown
            id="status"
            value={status}
            options={statusOptions}
            onChange={(e) => setStatus(e.value)}
            placeholder="Pilih Status"
          />
        </div>

        <div className="field mt-3">
          <label htmlFor="keterangan">Keterangan</label>
          <InputText
            id="keterangan"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Contoh: Produk utama"
          />
        </div>

        <div className="flex justify-content-end gap-2 mt-3">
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

export default FormBarcode;
