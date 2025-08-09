'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { FaPlus, FaMinus } from 'react-icons/fa';
import { supabase } from "@/lib/supabase";
import { useRouter } from 'next/navigation';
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

export default function EtalasePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const router = useRouter();



  // Ambil data dari Supabase
  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('produk')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Gagal fetch data:', error);
    } else {
      setProducts(data as Product[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(
    (product) =>
      product.nama.toLowerCase().includes(search.toLowerCase()) &&
      (category === '' || product.kategori === category)
  );

  const toggleSelect = (id: string) => {
    setSelectedItems((prev) => {
      const isSelected = id in prev;
      if (isSelected) {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      }
      return { ...prev, [id]: 1 };
    });
  };

  const changeQty = (id: string, delta: number) => {
    setSelectedItems((prev) => {
      const qty = prev[id] || 1;
      const newQty = Math.max(1, qty + delta);
      return { ...prev, [id]: newQty };
    });
  };

  const totalHarga = Object.entries(selectedItems).reduce((acc, [id, qty]) => {
    const product = products.find((p) => p.id === id);
    return acc + (product ? product.harga_jual * qty : 0);
  }, 0);

  const fotoUrl = (path: string) =>
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/foto/${path}`;

function handleBayar(event: React.MouseEvent<HTMLButtonElement>) {
  event.preventDefault();

  // Ambil data yang akan dikirim
  const itemsToBuy = Object.entries(selectedItems).map(([id, qty]) => {
    const product = products.find((p) => p.id === id);
    return {
      id,
      nama: product?.nama,
      harga: product?.harga_jual,
      qty,
      total: product ? product.harga_jual * qty : 0,
    };
  });

  // Simpan ke localStorage
  localStorage.setItem('checkoutItems', JSON.stringify(itemsToBuy));

  // Arahkan ke halaman bayar
  router.push('/etalase/bayar');
}



  return (
  <main className="min-h-screen bg-[#d9eff7]">
    
    {/* Tombol Home kiri atas */}
    <div className="p-4">
      <Link href="/dashboard" className="flex items-center gap-2 text-sky-800 hover:text-sky-950">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 9.75L12 3l9 6.75V21a.75.75 0 01-.75.75H3.75A.75.75 0 013 21V9.75z" />
        </svg>
        <span className="font-semibold">Home</span>
      </Link>
    </div>

    {/* Search dan Filter */}
    <div className="bg-[#f9ce69] p-4 flex items-center gap-3">
      <input
        type="text"
        placeholder="Cari produk..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="flex-1 px-4 py-2 rounded-xl border focus:ring-[#9bbbfc] text-black"
      />
      
      <div className="relative">
        <button onClick={() => setShowFilter(!showFilter)} className="flex items-center gap-2">
          <Image src="/filter.png" alt="Filter" width={20} height={20} />
          <span className="text-[#4741a6] font-semibold">Filter</span>
        </button>

        {showFilter && (
          <div className="absolute z-10 right-0 mt-2 bg-white border rounded-xl shadow-md py-2 w-48">
            {['', 'peralatan makan', 'peralatan masak', 'perabotan', 'elektronik'].map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setCategory(cat);
                  setShowFilter(false);
                }}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-[#d9eff7] ${
                  category === cat ? 'bg-[#9bbbfc] text-white font-semibold' : 'text-black'
                }`}
              >
                {cat === ''
                  ? 'Semua'
                  : cat.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
              </button>
            ))}
          </div>
        )}
    </div>
    </div>


      <div className="max-w-5xl mx-auto p-4">
        {loading ? (
          <p className="text-center mt-10">Memuat produk...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-center mt-10">Tidak ada produk ditemukan.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {filteredProducts.map((product) => {
              const isSelected = product.id in selectedItems;
              return (
                <div
                  key={product.id}
                  className={`rounded-xl p-3 border shadow hover:shadow-md cursor-pointer transition bg-white relative ${
                    isSelected ? 'ring-2 ring-[#4741a6]' : ''
                  }`}
                  onClick={() => toggleSelect(product.id)}
                >
                  <img
                    src={fotoUrl(product.foto)}
                    alt={product.nama}
                    className="w-full h-32 object-cover rounded"
                  />
                  <p className="text-sm text-[#d14b4b] font-bold">Rp {product.harga_jual.toLocaleString()}</p>
                  <p className="font-semibold text-[#4741a6] mt-2 truncate">{product.nama}</p>
                  <p className="text-sm text-gray-600">Stok: {product.stok}</p>
                  <p className="text-xs text-[#4741a6] font-medium">Terjual: {product.sold}</p>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    readOnly
                    className="absolute top-2 right-2 scale-125"
                  />

                  {isSelected && (
                    <div className="flex items-center justify-between mt-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          changeQty(product.id, -1);
                        }}
                        className="bg-[#f9ce69] text-[#4741a6] px-2 py-1 rounded-full"
                      >
                        <FaMinus size={12} />
                      </button>
                      <span className="text-sm font-bold">{selectedItems[product.id]}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          changeQty(product.id, 1);
                        }}
                        className="bg-[#f9ce69] text-[#4741a6] px-2 py-1 rounded-full"
                      >
                        <FaPlus size={12} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

                <div className={`fixed bottom-0 left-0 w-full bg-[#9bbbfc] border-t transition-all duration-300 ${isMinimized ? 'p-1 h-6' : 'p-4'}`}>
          <div className="flex flex-col md:flex-row justify-between items-center max-w-5xl mx-auto relative">

            {/* Tombol Panah Toggle */}
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="absolute -top-5 left-1/2 transform -translate-x-1/2 bg-white text-[#4741a6] rounded-full p-1 shadow-md z-10"
              aria-label="Toggle Minimize"
            >
              {isMinimized ? '⬆️' : '⬇️'}
            </button>

            {!isMinimized && (
              <>

    <button
      onClick={handleBayar}
      className="bg-[#4741a6] text-white font-semibold py-2 px-6 rounded-xl hover:bg-[#3a3685] w-full md:w-auto mb-4 md:mb-0"
    >
      Bayar
    </button>

  <div className="text-black w-full md:w-auto text-center md:text-right">
    {Object.keys(selectedItems).length === 0 ? (
      <p>Belum ada barang dipilih</p>
    ) : (
      <>
        <p className="text-sm font-medium mb-1">Barang dipilih:</p>
        <ul className="text-sm">
          {Object.entries(selectedItems).map(([id, qty]) => {
            const product = products.find((p) => p.id === id);
            return (
              <li key={id}>
                {product?.nama} x {qty}
              </li>
            );
          })}
        </ul>
        <p className="font-bold mt-1">Total: Rp {totalHarga.toLocaleString()}</p>
      </>
    )}
  </div>
</>
            )}
          </div>
        </div>

      </div>
    </main>
  );
}
