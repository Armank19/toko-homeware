'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import Image from 'next/image';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

type TransaksiItem = {
  id: string;
  tanggal: string;
  tipe_pembayaran: string;
  total: number;
  items: {
    nama: string;
    qty: number;
    total: number;
  }[];
};

export default function TransaksiPage() {
  const [data, setData] = useState<TransaksiItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from('transaksi')
        .select('*')
        .order('tanggal', { ascending: false });

      if (!error && data) {
        setData(data as TransaksiItem[]);
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  const handleDownloadPDF = (trx: TransaksiItem) => {
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.text('Aira Electronic', 10, 10);
    doc.text('Jl. Poros Tanabatue-Palattae, Palakka, Kec. Kahu, Kab. Bone', 10, 17);
    doc.text('Telp: 0813-3484-8838', 10, 24);
    doc.text(`Tanggal: ${new Date(trx.tanggal).toLocaleString('id-ID')}`, 10, 31);
    doc.text(`Tipe Pembayaran: ${trx.tipe_pembayaran}`, 10, 38);

    const rows = trx.items.map(item => [
      item.nama,
      item.qty.toString(),
      `Rp ${item.total?.toLocaleString() || '0'}`
    ]);

    autoTable(doc, {
      head: [['Produk', 'Qty', 'Total']],
      body: rows,
      startY: 45
    });

    const finalY = (doc as any).lastAutoTable.finalY || 60;
    doc.text(`Total Bayar: Rp ${trx.total.toLocaleString()}`, 10, finalY + 10);

    const filename = `transaksi_${trx.id.slice(0, 8)}.pdf`;
    doc.save(filename);
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm('Apakah yakin ingin menghapus transaksi ini?');
    if (!confirmDelete) return;

    const { error } = await supabase.from('transaksi').delete().eq('id', id);
    if (!error) {
      setData(prev => prev.filter(trx => trx.id !== id));
    } else {
      alert('Gagal menghapus transaksi.');
    }
  };

  return (
    <>
      <div className="p-4">
        <Link href="/dashboard" className="flex items-center gap-2 text-sky-800 hover:text-sky-950">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none" viewBox="0 0 24 24"
            strokeWidth="1.5" stroke="currentColor"
            className="w-6 h-6"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 9.75L12 3l9 6.75V21a.75.75 0 01-.75.75H3.75A.75.75 0 013 21V9.75z" />
          </svg>
          <span className="font-semibold">Home</span>
        </Link>
      </div>

      <main className="min-h-screen bg-white p-4 text-black">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold mb-4 text-center">Riwayat Transaksi</h1>

          <div className="text-center mt-8">
            <Link href="/etalase">
              <button className="bg-[#4741a6] text-white font-bold px-4 py-2 rounded hover:bg-[#3a3685] transition">
                Belanja Lagi
              </button>
            </Link>
          </div>

          {loading ? (
            <p className="text-center">Memuat...</p>
          ) : data.length === 0 ? (
            <p className="text-center">Belum ada transaksi.</p>
          ) : (
            <div className="space-y-6 mt-6">
              {data.map((trx) => (
                <div key={trx.id} className="relative border border-gray-300 rounded-xl p-4 shadow-sm">
                  {/* ICON ACTION */}
                  <div className="absolute top-2 right-2 flex gap-2">
                    <button onClick={() => handleDownloadPDF(trx)} title="Download Struk">
                      <Image src="/download.svg" alt="Download" width={20} height={20} />
                    </button>
                    <button onClick={() => handleDelete(trx.id)} title="Hapus Transaksi">
                      <Image src="/trash.svg" alt="Delete" width={20} height={20} />
                    </button>
                  </div>

                  {/* ISI TRANSAKSI */}
                  <p className="text-sm text-gray-600">
                    Tanggal: {new Date(trx.tanggal).toLocaleString('id-ID')}
                  </p>
                  <p className="text-sm mb-2">
                    Tipe Pembayaran: <strong>{trx.tipe_pembayaran}</strong>
                  </p>

                  <table className="w-full text-sm mb-2">
                    <thead>
                      <tr className="border-b font-semibold">
                        <th className="text-left">Barang</th>
                        <th className="text-center">Qty</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trx.items?.map((item, index) => (
                        <tr key={index}>
                          <td>{item.nama}</td>
                          <td className="text-center">{item.qty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <p className="font-semibold text-right">
                    Total: Rp {trx.total.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
