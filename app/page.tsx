'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function HomePage() {
  const router = useRouter();
  const [role, setRole] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    if (role === 'admin') {
      if (password === 'ar.mrt') {
        router.push('/dashboard');
      } else {
        setError('Password salah!');
      }
    } else if (role === 'pembeli') {
      router.push('/etalase');
    } else {
      setError('Pilih peran terlebih dahulu');
    }
  };

  return (
    <main className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-[#fdfcfb] to-[#e2d1c3] text-black">
      <div className="flex flex-col items-center space-y-4 mb-6">
        <Image
          src="/logotoko.png"
          alt="Logo Aira Electronic"
          width={140}
          height={140}
          priority
        />
        <h1 className="text-3xl font-bold text-center text-[#333]">
          Selamat Datang di Aira Electronic
        </h1>
        <p className="text-lg text-gray-700 text-center">
          Nikmati pengalaman belanja terbaik dan terpercaya
        </p>
      </div>

      <div className="bg-white shadow-xl p-6 rounded-2xl w-full max-w-sm transition-all duration-300 hover:shadow-2xl">
        <label className="block mb-2 font-semibold text-[#6c63ff]">Login Sebagai:</label>
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPassword('');
            setError('');
          }}
          className="w-full mb-4 p-2 border border-gray-300 rounded focus:outline-none focus:ring focus:border-blue-300"
        >
          <option value="">Pilih Peran</option>
          <option value="pembeli">Pembeli</option>
          <option value="admin">Admin</option>
        </select>

        {role === 'admin' && (
          <input
            type="password"
            placeholder="Masukkan password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mb-4 p-2 border border-gray-300 rounded focus:outline-none focus:ring focus:border-blue-300"
          />
        )}

        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

        <button
          onClick={handleLogin}
          className="w-full bg-[#6c63ff] text-white font-semibold py-2 rounded hover:bg-[#574fbd] transition-all duration-200"
        >
          Masuk
        </button>
      </div>
    </main>
  );
}
