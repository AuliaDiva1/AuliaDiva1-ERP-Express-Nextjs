"use client";

import { useState, useEffect, useMemo } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";

const FormKategoriBarang = ({
  visible,
  onHide,
  onSave,
  selectedKategoriBarang,
  kodeBarangOptions,
}) => {
  const [kodeBarang, setKodeBarang] = useState("");
  const [kategoriBarang, setKategoriBarang] = useState("");
  const [status, setStatus] = useState("Aktif");
  const [keterangan, setKeterangan] = useState("");

  // Normalisasi opsi ke bentuk { label, value }
  const normalizedKodeOptions = useMemo(() => {
    return (kodeBarangOptions || []).map((opt) => {
      if (typeof opt === "string") {
        return { label: opt, value: opt };
      }
      if ("label" in opt && "value" in opt) {
        return opt; // sudah sesuai
      }
      if ("kode_barang" in opt) {
        return { label: opt.kode_barang, value: opt.kode_barang };
      }
      return { label: String(opt), value: String(opt) };
    });
  }, [kodeBarangOptions]);

  useEffect(() => {
    if (selectedKategoriBarang) {
      setKodeBarang(selectedKategoriBarang.kode_barang || "");
      setKategoriBarang(selectedKategoriBarang.kategori_barang || "");
      setStatus(selectedKategoriBarang.status || "Aktif");
      setKeterangan(selectedKategoriBarang.keterangan || "");
    } else {
      setKodeBarang("");
      setKategoriBarang("");
      setStatus("Aktif");
      setKeterangan("");
    }
  }, [selectedKategoriBarang, visible]);

  const handleSubmit = () => {
    if (!kodeBarang || !kategoriBarang) {
      alert("Kode barang dan Kategori barang wajib diisi!");
      return;
    }
    onSave({ kode_barang: kodeBarang, kategori_barang: kategoriBarang, status, keterangan });
  };

  return (
    <Dialog
      header={selectedKategoriBarang ? "Edit Kategori Barang" : "Tambah Kategori Barang"}
      visible={visible}
      style={{ width: "30vw", maxWidth: 600 }}
      modal
      onHide={onHide}
    >
      <div className="p-fluid">
        {/* KODE BARANG (Dropdown + Search) */}
        <div className="field">
          <label htmlFor="kodeBarang">Kode Barang</label>
          <Dropdown
            id="kodeBarang"
            value={kodeBarang}
            options={normalizedKodeOptions}
            optionLabel="label"
            optionValue="value"
            onChange={(e) => setKodeBarang(e.value)}
            placeholder="Pilih / cari kode barang"
            filter
            filterBy="label"
            filterPlaceholder="Cari kode..."
            showClear
            appendTo={typeof window !== "undefined" ? document.body : null}
            style={{ width: "100%" }}
          />
        </div>

        {/* KATEGORI BARANG */}
        <div className="field">
          <label htmlFor="kategoriBarang">Kategori Barang</label>
          <InputText
            id="kategoriBarang"
            value={kategoriBarang}
            onChange={(e) => setKategoriBarang(e.target.value)}
            placeholder="Contoh: Elektronik"
          />
        </div>

        {/* STATUS */}
        <div className="field">
          <label htmlFor="status">Status</label>
          <Dropdown
            id="status"
            value={status}
            options={["Aktif", "Tidak Aktif"].map((s) => ({ label: s, value: s }))}
            onChange={(e) => setStatus(e.value)}
            style={{ width: "100%" }}
          />
        </div>

        {/* KETERANGAN */}
        <div className="field">
          <label htmlFor="keterangan">Keterangan</label>
          <InputText
            id="keterangan"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Contoh: Berisi item elektronik ringan"
          />
        </div>

        {/* ACTIONS */}
        <div className="flex justify-content-end gap-2 mt-3">
          <Button label="Batal" icon="pi pi-times" className="p-button-text" onClick={onHide} />
          <Button label="Simpan" icon="pi pi-check" onClick={handleSubmit} />
        </div>
      </div>
    </Dialog>
  );
};

export default FormKategoriBarang;
