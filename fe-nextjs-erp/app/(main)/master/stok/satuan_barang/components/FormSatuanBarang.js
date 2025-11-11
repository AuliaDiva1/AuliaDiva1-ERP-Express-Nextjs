// File: FormSatuanBarang.js

"use client";

import { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown"; // Untuk field status

const FormSatuanBarang = ({ visible, onHide, onSave, selectedSatuanBarang }) => {
  const [kode, setKode] = useState("");
  const [satuanBarang, setSatuanBarang] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [status, setStatus] = useState("Aktif");

  const statusOptions = [
    { label: "Aktif", value: "Aktif" },
    { label: "Tidak Aktif", value: "Tidak Aktif" },
  ];

  useEffect(() => {
    if (selectedSatuanBarang) {
      // PERBAIKAN 1: Gunakan field sesuai dengan database
      setKode(selectedSatuanBarang.kode || "");
      setSatuanBarang(selectedSatuanBarang.satuan_barang || "");
      setKeterangan(selectedSatuanBarang.keterangan || "");
      setStatus(selectedSatuanBarang.status || "Aktif");
    } else {
      setKode("");
      setSatuanBarang("");
      setKeterangan("");
      setStatus("Aktif");
    }
  }, [selectedSatuanBarang, visible]);

  const handleSubmit = () => {
    if (!kode || !satuanBarang) {
      alert("Kode dan Satuan Barang wajib diisi!");
      return;
    }
    // PERBAIKAN 2: Kirim data dengan field yang sesuai
    onSave({
      kode,
      satuan_barang: satuanBarang,
      keterangan,
      status,
    });
  };

  return (
    <Dialog
      header={selectedSatuanBarang ? "Edit Satuan Barang" : "Tambah Satuan Barang"}
      visible={visible}
      style={{ width: "40vw" }}
      modal
      onHide={onHide}
    >
      <div className="p-fluid">
        <div className="field">
          <label htmlFor="kode">Kode</label>
          <InputText
            id="kode"
            value={kode}
            onChange={(e) => setKode(e.target.value)}
            placeholder="Contoh: PCS"
          />
        </div>

        <div className="field">
          <label htmlFor="satuanBarang">Satuan Barang</label>
          <InputText
            id="satuanBarang"
            value={satuanBarang}
            onChange={(e) => setSatuanBarang(e.target.value)}
            placeholder="Contoh: Pieces"
          />
        </div>

        <div className="field">
          <label htmlFor="keterangan">Keterangan</label>
          <InputText
            id="keterangan"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Contoh: Satuan default barang"
          />
        </div>

        <div className="field">
          <label htmlFor="status">Status</label>
          <Dropdown
            id="status"
            value={status}
            options={statusOptions}
            onChange={(e) => setStatus(e.value)}
            placeholder="Pilih Status"
          />
        </div>

        <div className="flex justify-content-end gap-2 mt-3">
          <Button label="Batal" icon="pi pi-times" className="p-button-text" onClick={onHide} />
          <Button label="Simpan" icon="pi pi-check" onClick={handleSubmit} />
        </div>
      </div>
    </Dialog>
  );
};

export default FormSatuanBarang;
