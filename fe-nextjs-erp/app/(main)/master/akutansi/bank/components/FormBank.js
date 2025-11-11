"use client";

import { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { Checkbox } from "primereact/checkbox";
import { Button } from "primereact/button";

const FormBank = ({ visible, onHide, onSave, selectedBank }) => {
  const [kode, setKode] = useState("");
  const [rekening, setRekening] = useState("");
  const [penarikanTunai, setPenarikanTunai] = useState(false);
  const [administrasi, setAdministrasi] = useState(null);
  const [keterangan, setKeterangan] = useState("");

  // Saat form dibuka atau data berubah
  useEffect(() => {
    if (selectedBank) {
      setKode(selectedBank.kode || "");
      setRekening(selectedBank.rekening || "");
      setPenarikanTunai(!!selectedBank.penarikan_tunai);
      setAdministrasi(selectedBank.administrasi ?? null);
      setKeterangan(selectedBank.keterangan || "");
    } else {
      setKode("");
      setRekening("");
      setPenarikanTunai(false);
      setAdministrasi(null);
      setKeterangan("");
    }
  }, [selectedBank, visible]);

  const handleSubmit = () => {
    if (!kode || !rekening) {
      alert("Kode dan nomor rekening wajib diisi!");
      return;
    }

    onSave({
      kode,
      rekening,
      penarikan_tunai: penarikanTunai,
      administrasi: administrasi || 0,
      keterangan,
    });
  };

  return (
    <Dialog
      header={selectedBank ? "Edit Bank" : "Tambah Bank"}
      visible={visible}
      style={{ width: "40vw" }}
      modal
      onHide={onHide}
    >
      <div className="p-fluid">
        <div className="field">
          <label htmlFor="kode">Kode Bank</label>
          <InputText
            id="kode"
            value={kode}
            onChange={(e) => setKode(e.target.value)}
            placeholder="Contoh: BCA"
          />
        </div>

        <div className="field">
          <label htmlFor="rekening">Nomor Rekening</label>
          <InputText
            id="rekening"
            value={rekening}
            onChange={(e) => setRekening(e.target.value)}
            placeholder="Contoh: 1234567890"
          />
        </div>

        <div className="field flex align-items-center gap-2 mt-3">
          <Checkbox
            inputId="penarikanTunai"
            checked={penarikanTunai}
            onChange={(e) => setPenarikanTunai(e.checked)}
          />
          <label htmlFor="penarikanTunai">Bisa Penarikan Tunai</label>
        </div>

        <div className="field mt-3">
          <label htmlFor="administrasi">Biaya Administrasi</label>
          <InputNumber
            id="administrasi"
            value={administrasi}
            onValueChange={(e) => setAdministrasi(e.value)}
            placeholder="Contoh: 2500"
            mode="currency"
            currency="IDR"
            locale="id-ID"
          />
        </div>

        <div className="field">
          <label htmlFor="keterangan">Keterangan</label>
          <InputText
            id="keterangan"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Contoh: Bank utama perusahaan"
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

export default FormBank;
