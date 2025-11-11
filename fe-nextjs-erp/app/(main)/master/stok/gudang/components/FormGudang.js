"use client";

import { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown"; // Untuk field status

const FormGudang = ({ visible, onHide, onSave, selectedGudang }) => {
  const [kode, setKode] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [status, setStatus] = useState("Aktif");

  const statusOptions = [
    { label: "Aktif", value: "Aktif" },
    { label: "Tidak Aktif", value: "Tidak Aktif" },
  ];

  useEffect(() => {
    if (selectedGudang) {
      // PERBAIKAN 1: Gunakan field sesuai dengan database
      setKode(selectedGudang.kode || "");
      setKeterangan(selectedGudang.keterangan || "");
      setStatus(selectedGudang.status || "Aktif");
    } else {
      setKode("");
      setKeterangan("");
      setStatus("Aktif");
    }
  }, [selectedGudang, visible]);

  const handleSubmit = () => {
    if (!kode) {
      alert("Kode wajib diisi!");
      return;
    }
    // PERBAIKAN 2: Kirim data dengan field yang sesuai
    onSave({
      kode,
      keterangan,
      status,
    });
  };

  return (
    <Dialog
      header={selectedGudang ? "Edit Gudang" : "Tambah Gudang"}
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
            placeholder="Contoh: G001"
          />
        </div>

        <div className="field">
          <label htmlFor="keterangan">Keterangan</label>
          <InputText
            id="keterangan"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Contoh: Gudang utama"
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

export default FormGudang;
