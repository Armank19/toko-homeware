'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';


type Product = {
  id: string;
  nama: string;
  stok: number;
  sold: number;
  harga_jual: number;
  kategori: string;
  foto: string;
};

export default function ManajemenProduk() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [productToEdit, setProductToEdit] = useState<Product | null>(null);


  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('produk')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setProducts(data as Product[]);
    }
    setLoading(false);
  };

  const handleEditClick = (product: Product) => {
  setProductToEdit(product);
  setShowModal(true);
    };

    const handleUpdateProduct = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!productToEdit) return;

  const { error } = await supabase
    .from('produk')
    .update({
      nama: productToEdit.nama,
      harga_jual: productToEdit.harga_jual,
      stok: productToEdit.stok,
      kategori: productToEdit.kategori,
    })
    .eq('id', productToEdit.id);

  if (!error) {
    setShowModal(false);
    fetchProducts(); // refresh
  }
};


  const handleDelete = async (id: string) => {
    if (confirm('Yakin ingin menghapus produk ini?')) {
      const { error } = await supabase.from('produk').delete().eq('id', id);
      if (!error) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
      } else {
        alert('Gagal menghapus produk.');
      }
    }
  };

  const fotoUrl = (path: string) =>
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/foto/${path}`;

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter((p) =>
    p.nama.toLowerCase().includes(search.toLowerCase())
  );

  return (
  <>
    <div className="p-4">
      <Link href="/dashboard" className="flex items-center gap-2 text-sky-800 hover:text-sky-950">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
          className="w-6 h-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 9.75L12 3l9 6.75V21a.75.75 0 01-.75.75H3.75A.75.75 0 013 21V9.75z"
          />
        </svg>
        <span className="font-semibold">Home</span>
      </Link>
    </div>

    



    <main className="min-h-screen bg-[#d9eff7] mt-4">
      <div className="bg-[#f9ce69] p-4 flex items-center gap-3 justify-between">
        <input
          type="text"
          placeholder="Cari produk..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 rounded-xl border focus:ring-[#9bbbfc] text-black"
        />
        <button
          onClick={() => router.push('/tambah')}
          className="bg-[#4741a6] text-white px-4 py-2 rounded-xl hover:bg-[#3a3685] font-semibold"
        >
          Tambah Produk
        </button>
      </div>



        {showModal && productToEdit && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white text-black p-6 rounded-xl w-full max-w-md shadow-lg">
              <h2 className="text-lg font-bold mb-4">Edit Produk</h2>
              <form onSubmit={handleUpdateProduct} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nama Produk</label>
                  <input
                    type="text"
                    value={productToEdit.nama}
                    onChange={(e) => setProductToEdit({ ...productToEdit, nama: e.target.value })}
                    className="w-full border rounded px-3 py-2 text-black" />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Harga Beli</label>
                  <input
                    type="number"
                    value={(productToEdit as any).harga_beli || 0}
                    onChange={(e) => setProductToEdit({ ...productToEdit, harga_beli: Number(e.target.value) } as any)}
                    className="w-full border rounded px-3 py-2 text-black" />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Harga Jual</label>
                  <input
                    type="number"
                    value={productToEdit.harga_jual}
                    onChange={(e) => setProductToEdit({ ...productToEdit, harga_jual: Number(e.target.value) })}
                    className="w-full border rounded px-3 py-2 text-black" />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Stok</label>
                  <input
                    type="number"
                    value={productToEdit.stok}
                    onChange={(e) => setProductToEdit({ ...productToEdit, stok: Number(e.target.value) })}
                    className="w-full border rounded px-3 py-2 text-black" />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Kategori</label>
                  <select
                    value={productToEdit.kategori}
                    onChange={(e) => setProductToEdit({ ...productToEdit, kategori: e.target.value })}
                    className="w-full border rounded px-3 py-2 text-black bg-white"
                  >
                    <option value="">Pilih Kategori</option>
                    <option value="Peralatan Dapur">Peralatan Makan</option>
                    <option value="Elektronik">Peralatan Masak</option>
                    <option value="Dekorasi Rumah">Perabotan</option>
                    <option value="Penyimpanan">Elektronik</option>

                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-gray-300 text-black rounded"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#4741a6] text-white rounded hover:bg-[#3a3685]"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}





        <div className="max-w-5xl mx-auto p-4">
          {loading ? (
            <p className="text-center mt-10">Memuat produk...</p>
          ) : filteredProducts.length === 0 ? (
            <p className="text-center mt-10">Tidak ada produk ditemukan.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="rounded-xl p-3 border shadow bg-white relative"
                >
                  <img
                    src={fotoUrl(product.foto)}
                    alt={product.nama}
                    className="w-full h-32 object-cover rounded" />
                  <p className="text-sm text-[#d14b4b] font-bold">
                    Rp {product.harga_jual.toLocaleString()}
                  </p>
                  <p className="font-semibold text-[#4741a6] mt-2 truncate">
                    {product.nama}
                  </p>
                  <p className="text-sm text-gray-600">Stok: {product.stok}</p>
                  <p className="text-xs text-[#4741a6] font-medium">
                    Terjual: {product.sold}
                  </p>

                  {/* Tombol edit dan delete */}
                  <div className="absolute top-2 right-2 flex gap-2">
                    <button
                      onClick={() => handleEditClick(product)}
                      className="bg-[#f9ce69] p-1 rounded-full text-[#4741a6] hover:bg-[#f1c146]"
                      title="Edit"
                    >
                      <FaEdit size={14} />
                    </button>

                    <button
                      onClick={() => handleDelete(product.id)}
                      className="bg-red-200 p-1 rounded-full text-red-600 hover:bg-red-300"
                      title="Hapus"
                    >
                      <FaTrash size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main></>
  );
}
