"use client";

import { useState, useEffect, useMemo } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";

/**
 * Komponen Form untuk Tambah/Edit COA (Master Rekening)
 * @param {object} props
 * @param {boolean} props.visible - Kontrol visibilitas dialog
 * @param {function} props.onHide - Fungsi untuk menutup dialog
 * @param {function} props.onSave - Fungsi untuk submit data
 * @param {object} props.selectedCoa - Data COA yang akan diedit (null jika mode tambah)
 * @param {Array<object>} props.coaList - List SEMUA COA (untuk dropdown parent)
 */
const FormCOA = ({
  visible,
  onHide,
  onSave,
  selectedCoa,
  coaList = [], // Default ke array kosong
}) => {
  // State untuk semua field di form
  const [kodeRekening, setKodeRekening] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [jenisRekening, setJenisRekening] = useState(null);
  const [kelompokRekening, setKelompokRekening] = useState(null);
  const [parentId, setParentId] = useState(null);

  // --- Opsi untuk Dropdown ---
  const jenisOptions = [
    { label: "Induk", value: "Induk" },
    { label: "Detail", value: "Detail" },
  ];

  const kelompokOptions = [
    { label: "Aset", value: "Aset" },
    { label: "Kewajiban", value: "Kewajiban" },
    { label: "Modal", value: "Modal" },
    { label: "Pendapatan", value: "Pendapatan" },
    { label: "Biaya", value: "Biaya" },
  ];

  // Format list COA untuk dropdown parent agar menampilkan 'Kode - Keterangan'
  const parentOptions = useMemo(() => {
    return coaList.map((coa) => ({
      label: `${coa.kode_rekening} - ${coa.keterangan}`,
      value: coa.id, // Simpan ID-nya
    }));
  }, [coaList]);

  // 🔹 Set nilai form saat 'selectedCoa' berubah (mode edit)
  useEffect(() => {
    if (selectedCoa) {
      setKodeRekening(selectedCoa.kode_rekening || "");
      setKeterangan(selectedCoa.keterangan || "");
      setJenisRekening(selectedCoa.jenis_rekening || null);
      setKelompokRekening(selectedCoa.kelompok_rekening || null);
      setParentId(selectedCoa.parent_id || null);
    } else {
      // Reset form (mode tambah)
      setKodeRekening("");
      setKeterangan("");
      setJenisRekening(null);
      setKelompokRekening(null);
      setParentId(null);
    }
  }, [selectedCoa, visible]);

  // 🔹 Submit data
  const handleSubmit = () => {
    // Validasi dasar
    if (!kodeRekening || !keterangan || !jenisRekening || !kelompokRekening) {
      alert("Kode, Keterangan, Jenis, dan Kelompok Rekening wajib diisi!");
      return;
    }

    onSave({
      kode_rekening: kodeRekening,
      keterangan: keterangan,
      jenis_rekening: jenisRekening,
      kelompok_rekening: kelompokRekening,
      parent_id: parentId, // Kirim (bisa null jika top level)
    });
  };

  return (
    <Dialog
      header={selectedCoa ? "Edit Rekening (COA)" : "Tambah Rekening (COA)"}
      visible={visible}
      style={{ width: "45vw" }}
      modal
      onHide={onHide}
    >
      <div className="p-fluid">
        {/* Baris 1: Kode & Keterangan */}
        <div className="grid formgrid">
          <div className="field col-6">
            <label htmlFor="kode_rekening">Kode Rekening *</label>
            <InputText
              id="kode_rekening"
              value={kodeRekening}
              onChange={(e) => setKodeRekening(e.target.value)}
              placeholder="Contoh: 1.100.01"
            />
          </div>
          <div className="field col-6">
            <label htmlFor="keterangan">Keterangan *</label>
            <InputText
              id="keterangan"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Contoh: Kas Besar"
            />
          </div>
        </div>

        {/* Baris 2: Jenis & Kelompok */}
        <div className="grid formgrid mt-3">
          <div className="field col-6">
            <label htmlFor="jenis_rekening">Jenis Rekening *</label>
            <Dropdown
              id="jenis_rekening"
              value={jenisRekening}
              options={jenisOptions}
              onChange={(e) => setJenisRekening(e.value)}
              placeholder="Pilih Jenis (Induk/Detail)"
            />
          </div>
          <div className="field col-6">
            <label htmlFor="kelompok_rekening">Kelompok Rekening *</label>
            <Dropdown
              id="kelompok_rekening"
              value={kelompokRekening}
              options={kelompokOptions}
              onChange={(e) => setKelompokRekening(e.value)}
              placeholder="Pilih Kelompok (Aset, Biaya, dll)"
            />
          </div>
        </div>

        {/* Baris 3: Parent/Induk */}
        <div className="field mt-3">
          <label htmlFor="parent_id">Rekening Induk (Parent)</label>
          <Dropdown
            id="parent_id"
            value={parentId}
            options={parentOptions} // Data dari props
            onChange={(e) => setParentId(e.value)}
            optionLabel="label" // Tampilkan 'Kode - Keterangan'
            optionValue="value" // Simpan 'id'
            placeholder="Pilih Induk (Kosongkan jika rekening utama)"
            filter // Aktifkan search
            showClear // Izinkan untuk mengosongkan (set ke null)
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

export default FormCOA;