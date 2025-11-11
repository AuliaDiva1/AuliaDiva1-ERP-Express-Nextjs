"use client";

import { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

const FormJenisSupplier = ({ visible, onHide, onSave, selectedSupplier }) => {
  const [kode, setKode] = useState("");
  const [keterangan, setKeterangan] = useState("");

  // 🔹 Set nilai form dari selectedSupplier
  useEffect(() => {
    if (selectedSupplier) {
      setKode(selectedSupplier.kode || "");
      setKeterangan(selectedSupplier.keterangan || "");
    } else {
      setKode("");
      setKeterangan("");
    }
  }, [selectedSupplier, visible]);

  // 🔹 Submit data
  const handleSubmit = () => {
    if (!kode || !keterangan) {
      alert("Kode dan Keterangan wajib diisi!");
      return;
    }

    onSave({
      kode,
      keterangan,
    });
  };

  return (
    <Dialog
      header={selectedSupplier ? "Edit Jenis Supplier" : "Tambah Jenis Supplier"}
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
            placeholder="Contoh: SUP001"
          />
        </div>

        <div className="field mt-3">
          <label htmlFor="keterangan">Keterangan</label>
          <InputText
            id="keterangan"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Contoh: Supplier Bahan Bangunan"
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

export default FormJenisSupplier;
