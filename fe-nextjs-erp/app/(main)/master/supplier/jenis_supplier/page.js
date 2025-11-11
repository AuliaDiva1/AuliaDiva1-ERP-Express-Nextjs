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
import FormJenisSupplier from './components/FormJenisSupplier';
import AdjustPrintMarginJenisSupplier from './print/AdjustPrintMarginJenisSupplier';

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PDFViewer = dynamic(() => import('./print/PDFViewer'), {
  ssr: false,
  loading: () => <p>Memuat preview...</p>,
});

export default function MasterJenisSupplierPage() {
  const toastRef = useRef(null);
  const [token, setToken] = useState('');
  const [supplierList, setSupplierList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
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
      const res = await axios.get(`${API_URL}/master-jenis-supplier`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      const sortedData = (res.data?.data || []).sort((a, b) => a.id - b.id);
      setSupplierList(sortedData);
    } catch (err) {
      console.error('Fetch Error:', err);
      toastRef.current?.showToast('01', 'Gagal memuat data jenis supplier');
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Filter pencarian
  const filteredData = useMemo(() => {
    if (!searchKeyword) return supplierList;
    const lower = searchKeyword.toLowerCase();
    return supplierList.filter(
      (s) =>
        s.kode?.toLowerCase().includes(lower) ||
        s.keterangan?.toLowerCase().includes(lower)
    );
  }, [supplierList, searchKeyword]);

  // 🔹 Simpan / Update
  const handleSave = async (data) => {
    try {
      if (selectedSupplier) {
        await axios.put(`${API_URL}/master-jenis-supplier/${selectedSupplier.id}`, data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toastRef.current?.showToast('00', 'Data jenis supplier berhasil diperbarui');
      } else {
        await axios.post(`${API_URL}/master-jenis-supplier`, data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toastRef.current?.showToast('00', 'Data jenis supplier berhasil ditambahkan');
      }

      fetchData(token);
      setDialogVisible(false);
      setSelectedSupplier(null);
    } catch (err) {
      console.error('Save Error:', err);
      toastRef.current?.showToast('01', 'Gagal menyimpan data jenis supplier');
    }
  };

  // 🔹 Edit
  const handleEdit = (row) => {
    setSelectedSupplier(row);
    setDialogVisible(true);
  };

  // 🔹 Hapus
  const handleDelete = (row) => {
    confirmDialog({
      message: `Yakin ingin menghapus Jenis Supplier ID: ${row.id}?`,
      header: 'Konfirmasi Hapus',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: async () => {
        try {
          await axios.delete(`${API_URL}/master-jenis-supplier/${row.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          toastRef.current?.showToast('00', 'Jenis supplier berhasil dihapus');
          fetchData(token);
        } catch (err) {
          console.error('Delete Error:', err);
          toastRef.current?.showToast('01', 'Gagal menghapus jenis supplier');
        }
      },
    });
  };

  // 🔹 Kolom tabel
  const columns = [
    { field: 'id', header: 'ID', style: { width: '60px', textAlign: 'center' } },
    { field: 'kode', header: 'Kode', style: { width: '150px' } },
    { field: 'keterangan', header: 'Keterangan', style: { width: '300px' } },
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

      <h3 className="text-xl font-semibold mb-3">Master Jenis Supplier</h3>

      <div className="flex justify-end items-center mb-3 gap-3 flex-wrap">
        <Button
          icon="pi pi-print"
          severity="warning"
          tooltip="Atur & Cetak Laporan Jenis Supplier"
          onClick={() => setAdjustDialog(true)}
        />

        <HeaderBar
          title=""
          placeholder="Cari kode / keterangan..."
          onSearch={setSearchKeyword}
          onAddClick={() => {
            setSelectedSupplier(null);
            setDialogVisible(true);
          }}
        />
      </div>

      <CustomDataTable data={filteredData} loading={loading} columns={columns} />

      {/* 🔹 Form Dialog */}
      <FormJenisSupplier
        visible={dialogVisible}
        onHide={() => {
          setDialogVisible(false);
          setSelectedSupplier(null);
        }}
        selectedSupplier={selectedSupplier}
        onSave={handleSave}
      />

      {/* 🔹 Dialog Cetak */}
      <AdjustPrintMarginJenisSupplier
        adjustDialog={adjustDialog}
        setAdjustDialog={setAdjustDialog}
        dataSupplier={filteredData}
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
        header="Preview Laporan Jenis Supplier"
      >
        <PDFViewer pdfUrl={pdfUrl} fileName={fileName} />
      </Dialog>
    </div>
  );
}
