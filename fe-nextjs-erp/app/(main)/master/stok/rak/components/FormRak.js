"use client";

import { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

const FormRak = ({ visible, onHide, onSave, selectedRak }) => {
  const [kode, setKode] = useState("");
  const [keterangan, setKeterangan] = useState("");

  useEffect(() => {
    if (selectedRak) {
      setKode(selectedRak.kode || "");
      setKeterangan(selectedRak.keterangan || "");
    } else {
      setKode("");
      setKeterangan("");
    }
  }, [selectedRak, visible]);

  const handleSubmit = () => {
    if (!kode) {
      alert("Kode wajib diisi!");
      return;
    }

    onSave({
      kode,
      keterangan,
    });
  };

  return (
    <Dialog
      header={selectedRak ? "Edit Rak" : "Tambah Rak"}
      visible={visible}
      style={{ width: "35vw" }}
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
            placeholder="Contoh: R001"
          />
        </div>

        <div className="field">
          <label htmlFor="keterangan">Keterangan</label>
          <InputText
            id="keterangan"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Contoh: Rak bahan baku"
          />
        </div>

        <div className="flex justify-content-end gap-2 mt-3">
          <Button
            label="Batal"
            icon="pi pi-times"
            className="p-button-text"
            onClick={onHide}
          />
          <Button
            label="Simpan"
            icon="pi pi-check"
            onClick={handleSubmit}
          />
        </div>
      </div>
    </Dialog>
  );
};

export default FormRak;
