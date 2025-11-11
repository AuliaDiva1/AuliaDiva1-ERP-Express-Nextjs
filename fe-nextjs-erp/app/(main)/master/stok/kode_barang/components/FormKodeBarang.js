// File: FormKodeBarang.js (SUDAH DIPERBAIKI)

"use client";

import { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

const FormKodeBarang = ({ visible, onHide, onSave, selectedKodeBarang }) => {
  const [kodeBarang, setKodeBarang] = useState("");

  useEffect(() => {
    if (selectedKodeBarang) {
      // PERBAIKAN 1: Gunakan 'kode_barang' sesuai nama kolom di database
      setKodeBarang(selectedKodeBarang.kode_barang || "");
    } else {
      setKodeBarang("");
    }
  }, [selectedKodeBarang, visible]);

  const handleSubmit = () => {
    if (!kodeBarang) {
      alert("Kode barang wajib diisi!");
      return;
    }
    // PERBAIKAN 2: Kirim data dengan key 'kode_barang'
    onSave({ kode_barang: kodeBarang });
  };

  return (
    <Dialog
      header={selectedKodeBarang ? "Edit Kode Barang" : "Tambah Kode Barang"}
      visible={visible}
      style={{ width: "40vw" }}
      modal
      onHide={onHide}
    >
      <div className="p-fluid">
        <div className="field">
          <label htmlFor="kodeBarang">Kode Barang</label>
          <InputText
            id="kodeBarang"
            value={kodeBarang}
            onChange={(e) => setKodeBarang(e.target.value)}
            placeholder="Contoh: A001"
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

export default FormKodeBarang;