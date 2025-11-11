'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import axios from 'axios';
import dynamic from 'next/dynamic';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';

import ToastNotifier from '@/app/components/ToastNotifier';
import CustomDataTable from '@/app/components/DataTable';
import HeaderBar from '@/app/components/headerbar';
import FormBarcode from './components/FormBarcode';
import AdjustPrintMarginBarcode from './print/AdjustPrintMarginBarcode';

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PDFViewer = dynamic(() => import('./print/PDFViewer'), {
  ssr: false,
  loading: () => <p>Memuat preview...</p>,
});

export default function MasterBarcodePage() {
  const toastRef = useRef(null);
  const [token, setToken] = useState('');
  const [barcodeList, setBarcodeList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedBarcode, setSelectedBarcode] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState('');

  const [adjustDialog, setAdjustDialog] = useState(false);
  const [pdfUrl, setPdfUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [jsPdfPreviewOpen, setJsPdfPreviewOpen] = useState(false);
  const [dataAdjust, setDataAdjust] = useState({
    marginTop: 10,
    marginBottom: 10,
    marginRight: 10,
    marginLeft: 10,
    paperSize: 'A4',
    orientation: 'landscape',
  });

  // 🔹 Ambil token & data awal
  useEffect(() => {
    const t = localStorage.getItem('token');
    if (!t) {
      window.location.href = '/';
      return;
    }
    setToken(t);
    fetchData(t);
  }, []);

  // 🔹 Ambil data dari API
  const fetchData = async (t) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/master-barcode`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      const sortedData = (res.data?.data || []).sort((a, b) => a.id - b.id);
      setBarcodeList(sortedData);
    } catch (err) {
      console.error('Fetch Error:', err);
      toastRef.current?.showToast('01', 'Gagal memuat data barcode');
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Filter pencarian
  const filteredData = useMemo(() => {
    if (!searchKeyword) return barcodeList;
    const lower = searchKeyword.toLowerCase();
    return barcodeList.filter(
      (b) =>
        b.kode_barcode?.toLowerCase().includes(lower) ||
        b.nama?.toLowerCase().includes(lower) ||
        b.keterangan?.toLowerCase().includes(lower)
    );
  }, [barcodeList, searchKeyword]);

  // 🔹 Simpan / Update
  const handleSave = async (data) => {
    try {
      // ✅ Konversi status string ke boolean
      const payload = {
        ...data,
        status: data.status === 'Aktif' ? true : false,
      };

      if (selectedBarcode) {
        await axios.put(`${API_URL}/master-barcode/${selectedBarcode.id}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toastRef.current?.showToast('00', 'Data barcode berhasil diperbarui');
      } else {
        await axios.post(`${API_URL}/master-barcode`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toastRef.current?.showToast('00', 'Data barcode berhasil ditambahkan');
      }

      fetchData(token);
      setDialogVisible(false);
      setSelectedBarcode(null);
    } catch (err) {
      console.error('Save Error:', err);
      toastRef.current?.showToast('01', 'Gagal menyimpan data barcode');
    }
  };

  // 🔹 Edit
  const handleEdit = (row) => {
    setSelectedBarcode(row);
    setDialogVisible(true);
  };

  // 🔹 Hapus
  const handleDelete = (row) => {
    confirmDialog({
      message: `Yakin ingin menghapus Barcode ID: ${row.id}?`,
      header: 'Konfirmasi Hapus',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: async () => {
        try {
          await axios.delete(`${API_URL}/master-barcode/${row.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          toastRef.current?.showToast('00', 'Barcode berhasil dihapus');
          fetchData(token);
        } catch (err) {
          console.error('Delete Error:', err);
          toastRef.current?.showToast('01', 'Gagal menghapus barcode');
        }
      },
    });
  };

  // 🔹 Kolom tabel
  const columns = [
    { field: 'id', header: 'ID', style: { width: '60px', textAlign: 'center' } },
    { field: 'kode_barcode', header: 'Kode Barcode', style: { width: '150px' } },
    { field: 'nama', header: 'Nama', style: { width: '180px' } },
    { field: 'barcode', header: 'Barcode', style: { width: '150px' } },
    {
      field: 'status',
      header: 'Status',
      body: (row) => (row.status ? 'Aktif' : 'Tidak Aktif'),
      style: { width: '100px', textAlign: 'center' },
    },
    { field: 'keterangan', header: 'Keterangan', style: { width: '200px' } },
    {
      header: 'Aksi',
      body: (row) => (
        <div className="flex gap-2 justify-center">
          <Button
            icon="pi pi-pencil"
            size="small"
            severity="warning"
            onClick={() => handleEdit(row)}
          />
          <Button
            icon="pi pi-trash"
            size="small"
            severity="danger"
            onClick={() => handleDelete(row)}
          />
        </div>
      ),
      style: { width: '120px', textAlign: 'center' },
    },
  ];

  return (
    <div className="card p-4">
      <ToastNotifier ref={toastRef} />
      <ConfirmDialog />

      <h3 className="text-xl font-semibold mb-3">Master Barcode</h3>

      <div className="flex justify-end items-center mb-3 gap-3 flex-wrap">
        <Button
          icon="pi pi-print"
          severity="warning"
          tooltip="Atur & Cetak Laporan Barcode"
          onClick={() => setAdjustDialog(true)}
        />

        <HeaderBar
          title=""
          placeholder="Cari kode / nama / keterangan..."
          onSearch={setSearchKeyword}
          onAddClick={() => {
            setSelectedBarcode(null);
            setDialogVisible(true);
          }}
        />
      </div>

      <CustomDataTable data={filteredData} loading={loading} columns={columns} />

      {/* 🔹 Form Dialog */}
      <FormBarcode
        visible={dialogVisible}
        onHide={() => {
          setDialogVisible(false);
          setSelectedBarcode(null);
        }}
        selectedBarcode={selectedBarcode}
        onSave={handleSave}
      />

      {/* 🔹 Dialog Cetak */}
      <AdjustPrintMarginBarcode
        adjustDialog={adjustDialog}
        setAdjustDialog={setAdjustDialog}
        dataBarcode={filteredData}
        setPdfUrl={setPdfUrl}
        setFileName={setFileName}
        setJsPdfPreviewOpen={setJsPdfPreviewOpen}
        dataAdjust={dataAdjust}
        setDataAdjust={setDataAdjust}
      />

      {/* 🔹 Preview PDF */}
      <Dialog
        visible={jsPdfPreviewOpen}
        onHide={() => setJsPdfPreviewOpen(false)}
        modal
        style={{ width: '90vw', height: '90vh' }}
        header="Preview Laporan Barcode"
      >
        <PDFViewer pdfUrl={pdfUrl} fileName={fileName} />
      </Dialog>
    </div>
  );
}
