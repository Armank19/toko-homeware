"use client";

import { useState, ChangeEvent } from "react";
import { createClient } from '@supabase/supabase-js';
import Image from "next/image";

// ✅ Diperbaiki: string HARUS dalam tanda kutip
const supabaseUrl = "https://nnpwucphgonenrkmrzdw.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ucHd1Y3BoZ29uZW5ya21yemR3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM1ODA3MDgsImV4cCI6MjA2OTE1NjcwOH0.P5AxNOYOn2vGGr-GpCh91uIIZcr0Ct50zWzqtHdt42I";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const categoryList = [
  "Peralatan Makan",
  "Peralatan Masak",
  "Perabotan",
  "Elektronik",
];

export default function TambahPage() {
  const [preview, setPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    harga_jual: "",
    harga_beli: "",
    stock: "",
    category: "",
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
  // Validasi form
  if (!formData.name || !formData.harga_jual || !formData.harga_beli || !formData.stock || !formData.category) {
    return alert("Semua kolom harus diisi!");
  }

  if (!photoFile) return alert("Foto produk wajib diisi");

  const fileExt = photoFile.name.split(".").pop();
  const fileName = `${Date.now()}.${fileExt}`;
  const filePath = `produk/${fileName}`;

  try {
    // Upload foto
    const { error: uploadError } = await supabase.storage
      .from("foto")
      .upload(filePath, photoFile);

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return alert("Gagal upload gambar");
    }

    // Insert ke database
    const { error: insertError } = await supabase.from("produk").insert({
  nama: formData.name,
  harga_jual: parseInt(formData.harga_jual),
  harga_beli: parseInt(formData.harga_beli),
  stok: parseInt(formData.stock),
  kategori: formData.category,
  foto: filePath,
});


    if (insertError) {
      console.error("Insert error:", insertError?.message || insertError);

      return alert("Gagal simpan ke database");
    }

    alert("Produk berhasil ditambahkan!");

    // Reset form
    setFormData({ name: "", harga_jual: "", harga_beli: "", stock: "", category: "" });
    setPhotoFile(null);
    setPreview(null);
  } catch (err) {
    console.error("Unexpected error:", err);
    alert("Terjadi kesalahan tak terduga");
  }
};

  return (
    <main className="min-h-screen bg-[#d9eff7] p-6">
      <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-2xl p-6">
        <h2 className="text-2xl font-bold text-[#4741a6] mb-4">Tambah Barang ke Gudang</h2>
        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-full md:w-1/3">
            <div className="aspect-square border-2 border-dashed border-[#9bbbfc] rounded-xl flex items-center justify-center overflow-hidden">
              {preview ? (
                <Image src={preview} alt="preview" width={250} height={250} className="object-cover w-full h-full" />
              ) : (
                <span className="text-[#9bbbfc]">Preview Gambar</span>
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImage}
              className="mt-3 text-sm"
            />
          </div>

          <div className="w-full md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1 text-[#4741a6]">Nama Barang</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-xl focus:ring-[#9bbbfc] text-black"
              />
            </div>
            
            <div>
              <label className="block text-sm mb-1 text-[#4741a6]">Harga Beli</label>
              <input
                type="number"
                name="harga_beli"
                value={formData.harga_beli}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-xl focus:ring-[#9bbbfc] text-black"
              />
            </div>
            <div>
              <label className="block text-sm mb-1 text-[#4741a6]">Harga Jual</label>
              <input
                type="number"
                name="harga_jual"
                value={formData.harga_jual}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-xl focus:ring-[#9bbbfc] text-black"
              />
            </div>
            <div>
              <label className="block text-sm mb-1 text-[#4741a6]">Stock</label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-xl focus:ring-[#9bbbfc] text-black"
              />
            </div>
            <div className="col-span-full">
              <label className="block text-sm mb-1 text-[#4741a6]">Kategori</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-xl text-black"
              >
                <option value="">Pilih Kategori</option>
                {categoryList.map((cat) => (
                  <option key={cat} value={cat.toLowerCase()}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          className="mt-6 bg-[#f9ce69] text-[#4741a6] font-semibold px-6 py-2 rounded-xl hover:bg-yellow-300"
        >
          Simpan Barang
        </button>
      </div>
    </main>
  );

}
