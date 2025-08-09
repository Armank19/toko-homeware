'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

type CheckoutItem = {
  id: string;
  nama: string;
  harga: number;
  qty: number;
  total: number;
};

export default function BayarPage() {
  const [checkoutItems, setCheckoutItems] = useState<CheckoutItem[]>([]);
  const [paymentType, setPaymentType] = useState('Cash');
  const [transactionDate, setTransactionDate] = useState('');
  const router = useRouter();

  useEffect(() => {
    const items = localStorage.getItem('checkoutItems');
    if (items) {
      setCheckoutItems(JSON.parse(items));
    }

    const now = new Date();
    const formatted = now.toLocaleString('id-ID', {
      dateStyle: 'long',
      timeStyle: 'short',
    });
    setTransactionDate(formatted);
  }, []);

  const totalHarga = checkoutItems.reduce((acc, item) => acc + item.total, 0);

  
  const handleCetak = async () => {
    try {
      const transaksiId = uuidv4();
      const itemsWithHargaBeli = [];

      // Update stok, sold, dan ambil harga_beli untuk tiap item
      for (const item of checkoutItems) {
        const { data: current, error } = await supabase
          .from('produk')
          .select('stok, sold, harga_beli')
          .eq('id', item.id)
          .single();

        if (error || !current) continue;

        const newStok = current.stok - item.qty;
        const newSold = (current.sold || 0) + item.qty;

        await supabase
          .from('produk')
          .update({ stok: newStok, sold: newSold })
          .eq('id', item.id);

        itemsWithHargaBeli.push({
          ...item,
          harga_beli: current.harga_beli || 0
        });
      }

      // Simpan data transaksi ke Supabase
      const { error: insertError } = await supabase.from('transaksi').insert([
        {
          id: transaksiId,
          tanggal: new Date().toISOString(),
          tipe_pembayaran: paymentType,
          total: totalHarga,
          items: itemsWithHargaBeli
        }
      ]);

      if (insertError) {
        console.error('Gagal simpan transaksi:', insertError);
        return alert('Gagal menyimpan transaksi.');
      }

      const handleCetak = async () => {
  try {
    const transaksiId = uuidv4();
    const itemsWithHargaBeli = [];
} catch (error) {
    alert("Error saat proses transaksi");
  } finally {
    console.log("Transaksi selesai");
  }
  };
    // ... kode update stok & simpan transaksi tetap sama ...

    // Generate PDF tampilan mirip halaman
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Aira Electronic', 105, 15, { align: 'center' });

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Jl. Poros Tanabatue-Palattae, Palakka, Kec. Kahu, Kab. Bone', 105, 22, { align: 'center' });
    doc.text('Telp: 0813-3484-8838', 105, 28, { align: 'center' });

    doc.text(`Tanggal: ${transactionDate}`, 14, 38);
    doc.text(`Tipe Pembayaran: ${paymentType}`, 14, 44);

    autoTable(doc, {
      startY: 50,
      head: [['Produk', 'Qty', 'Total']],
      body: checkoutItems.map((item) => [
        item.nama,
        item.qty.toString(),
        `Rp ${item.total.toLocaleString()}`
      ]),
      styles: {
        fontSize: 10,
        cellPadding: 2,
      },
      headStyles: {
        fillColor: [71, 65, 166], // sama seperti tombol ungu
        textColor: 255,
      },
      columnStyles: {
        2: { halign: 'right' },
        1: { halign: 'center' },
      }
    });

    const finalY = (doc as any).lastAutoTable.finalY || 70;
    doc.setFont('helvetica', 'bold');
    doc.text(`Total Bayar: Rp ${totalHarga.toLocaleString()}`, 14, finalY + 10);

    const filename = `transaksi_${transaksiId.slice(0, 8)}.pdf`;
    doc.save(filename);

    localStorage.removeItem('checkoutItems');
    alert('Transaksi berhasil!');
    router.push('/transaksi');
  } catch (error) {
    console.error('Gagal cetak transaksi:', error);
    alert('Terjadi kesalahan.');
  }
};


  return (
    <main className="min-h-screen bg-white p-4 text-black">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-6 border border-gray-300">
        <h2 className="text-xl font-bold text-center mb-2">Aira Electronic</h2>
        <p className="text-sm text-center">Jl. Poros Tanabatue-Palattae, Palakka, Kec. Kahu, Kab. Bone</p>
        <p className="text-sm text-center mb-2">Telp: 0813-3484-8838</p>
        <p className="text-sm text-center mb-2">{transactionDate}</p>

        <hr className="my-4" />

        <table className="w-full text-sm mb-4">
          <thead>
            <tr className="font-semibold border-b border-black">
              <th className="text-left">Produk</th>
              <th>Qty</th>
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {checkoutItems.map((item) => (
              <tr key={item.id}>
                <td>{item.nama}</td>
                <td className="text-center">{item.qty}</td>
                <td className="text-right">Rp {item.total.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="font-bold text-right mb-4">
          Total Bayar: Rp {totalHarga.toLocaleString()}
        </div>

        <div className="text-sm mb-4">
          <label className="block mb-1 font-semibold">Tipe Pembayaran:</label>
          <select
            value={paymentType}
            onChange={(e) => setPaymentType(e.target.value)}
            className="w-full border px-3 py-2 rounded"
          >
            <option value="Cash">Cash</option>
            <option value="Transfer">Transfer</option>
            <option value="Cicil">Cicil</option>
          </select>
        </div>

        <button
          onClick={handleCetak}
          className="bg-[#4741a6] text-white font-bold w-full py-2 rounded hover:bg-[#3a3685] transition"
        >
          Bayar & Download Struk
        </button>
      </div>
    </main>
  );
}