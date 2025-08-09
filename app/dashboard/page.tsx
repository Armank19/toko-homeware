'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Bell, Package, DollarSign, TrendingUp, Menu, LogOut, BarChart3, Warehouse } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { error } from 'console';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Transaction = {
  created_at: string;
  quantity: number;
  total_price: number;
  total_cost: number;
};

type TopProduct = {
  name: string;
  total_sold: number;
};

export default function DashboardPage() {
  const [salesData, setSalesData] = useState<any[]>([]);
  const [range, setRange] = useState('daily');
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [totalToday, setTotalToday] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [profitGross, setProfitGross] = useState(0);
  const [profitNet, setProfitNet] = useState(0);
  const router = useRouter();
  const [produkTerjual, setProdukTerjual] = useState([]);
  
  
  // Untuk grafik penjualan & total hari ini
useEffect(() => {
  const fetchSales = async () => {
    const { data, error } = await supabase
      .from('transaksi')
      .select('tanggal, items');

    if (error || !data) {
      console.error("Supabase fetch error:", error);
      return;
    }

    const now = new Date();
    let todayTotal = 0;
    let gross = 0;
    let net = 0;
    const result: Record<string, number> = {};

    for (let trx of data) {
      const trxDate = new Date(trx.tanggal);
      trxDate.setHours(trxDate.getHours() + 7);
      // Cek apakah transaksi terjadi hari ini
      const isSameDate = (d1: Date, d2: Date) =>
  d1.getDate() === d2.getDate() &&
  d1.getMonth() === d2.getMonth() &&
  d1.getFullYear() === d2.getFullYear();

const isToday = isSameDate(new Date(trx.tanggal), new Date());


      let items = trx.items;

      // Parsing jika items berupa string (cadangan jika Supabase menyimpan sebagai JSON string)
      if (typeof items === 'string') {
        try {
          items = JSON.parse(items);
        } catch (err) {
          console.warn('Gagal parse items:', items);
          continue;
        }
      }

      if (!Array.isArray(items)) continue;

      for (let item of items) {
        const qty = item.qty || 0;
        const hargaJual = item.harga || 0;
        const hargaBeli = item.harga_beli || 0;

        const totalJual = hargaJual * qty;
        const totalBeli = hargaBeli * qty;
        const keuntungan = totalJual - totalBeli;

        // Hitung per range (untuk chart)
        let key = '';
        if (range === 'daily') {
          key = trxDate.toLocaleDateString('id-ID');
        } else if (range === 'weekly') {
          key = `Minggu ke-${getWeekNumber(trxDate)}`;
        } else if (range === 'monthly') {
          key = trxDate.toLocaleString('id-ID', { month: 'long' });
        }
        if (!result[key]) result[key] = 0;
        result[key] += totalJual;

        // Hitung khusus untuk hari ini
        if (isToday) {
          todayTotal += totalJual;
        }

        gross += totalJual;
        net += keuntungan;
      }
    }

    setTotalToday(todayTotal);
    setProfitGross(gross);
    setProfitNet(net);

    const chartData = Object.entries(result).map(([label, total]) => ({
      label,
      total,
    }));
    setSalesData(chartData);
  };

  fetchSales();
}, [range]);





// Untuk produk terlaris berdasarkan data JSON kolom 'items'
useEffect(() => {
  const fetchTopProducts = async () => {
    const todayStart = new Date();    
    const todayEnd = new Date();
    todayStart.setHours(0, 0, 0, 0);
    todayEnd.setHours(23, 59, 59, 999);

    const { data, error } = await supabase
      .from('transaksi')
      .select('tanggal, items')
      .gte('tanggal', todayStart.toISOString())
      .lt('tanggal', todayEnd.toISOString());

    if (error || !data) {
      console.error("Supabase fetch error:", error);
      return;
    }

    let todayTotal = 0;
    let gross = 0;
    let net = 0;

    for (let trx of data) {
      let items = trx.items;

      if (typeof items === 'string') {
        try {
          items = JSON.parse(items);
        } catch (err) {
          console.warn('Gagal parse items:', items);
          continue;
        }
      }

      if (!Array.isArray(items)) continue;

      for (let item of items) {
        const qty = item.qty || 0;
        const hargaJual = item.harga || 0;
        const hargaBeli = item.harga_beli || 0;

        const totalJual = hargaJual * qty;
        const totalBeli = hargaBeli * qty;
        const keuntungan = totalJual - totalBeli;

        todayTotal += totalJual;
        gross += totalJual;
        net += keuntungan;
      }
    }

    setTotalToday(todayTotal);
    setProfitGross(gross);
    setProfitNet(net);
  };

  // ✅ Jangan lupa memanggil fungsi async-nya
  fetchTopProducts();
}, []);

  

// Untuk produk terlaris berdasarkan data JSON kolom 'items'
useEffect(() => {
  const fetchTopProducts = async () => {
    const { data, error } = await supabase.from('transaksi').select('items');

    if (error || !data) return;

    const productMap: Record<string, { name: string; total_sold: number }> = {};

    data.forEach((trx) => {
      const items = Array.isArray(trx.items)
        ? trx.items
        : JSON.parse(trx.items || '[]');

      items.forEach((item: any) => {
        const name = item.nama || 'Unknown';
        const qty = item.qty || 0;

        if (!productMap[name]) {
          productMap[name] = { name, total_sold: 0 };
        }

        productMap[name].total_sold += qty;
      });
    });

    const sorted = Object.values(productMap)
      .sort((a, b) => b.total_sold - a.total_sold)
      .slice(0, 3);

    setTopProducts(sorted);
  };

  fetchTopProducts();
}, []);



// Untuk total produk di gudang
useEffect(() => {
  const fetchProductCount = async () => {
    const { count } = await supabase
      .from('produk')
      .select('*', { count: 'exact', head: true });

    setTotalProducts(count || 0);
  };

  fetchProductCount();
}, []);
const now = new Date();
const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1); // 1–12
const [selectedYear, setSelectedYear] = useState(now.getFullYear());

useEffect(() => {
  const fetchMonthlyProfit = async () => {
    const { data, error } = await supabase
      .from('transaksi')
      .select('tanggal, items');

    if (error || !data) {
      console.error("Error fetching monthly profit:", error);
      return;
    }

    let monthlyGross = 0;
    let monthlyNet = 0;

    for (let trx of data) {
      const trxDate = new Date(trx.tanggal);
      trxDate.setHours(trxDate.getHours() + 7);
      const month = trxDate.getMonth() + 1;
      const year = trxDate.getFullYear();

      if (month !== selectedMonth || year !== selectedYear) continue;

      let items = trx.items;
      if (typeof items === 'string') {
        try {
          items = JSON.parse(items);
        } catch {
          continue;
        }
      }

      if (!Array.isArray(items)) continue;

      for (let item of items) {
        const qty = item.qty || 0;
        const harga = item.harga || 0;
        const hargaBeli = item.harga_beli || 0;

        const totalJual = harga * qty;
        const totalBeli = hargaBeli * qty;
        const keuntungan = totalJual - totalBeli;

        monthlyGross += totalJual;
        monthlyNet += keuntungan;
      }
    }

    setProfitGross(monthlyGross);
    setProfitNet(monthlyNet);
  };

  fetchMonthlyProfit();
}, [selectedMonth, selectedYear]);


  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-sky-700 text-white p-4 space-y-4">
        <div className="flex items-center gap-2 font-bold text-lg">
          <Menu /> Menu
        </div>
        <nav className="space-y-2">
          <Link href="/manajemenproduk" className="flex items-center gap-2 hover:bg-sky-600 p-2 rounded">
            <Warehouse /> Gudang
          </Link>
          <Link href="/etalase" className="flex items-center gap-2 hover:bg-sky-600 p-2 rounded">
            <Package /> Produk
          </Link>
          <Link href="/transaksi" className="flex items-center gap-2 hover:bg-sky-600 p-2 rounded">
            <DollarSign /> Transaksi
          </Link>
        </nav>
        <button
  onClick={() => router.push('/')}
  className="flex items-center gap-2 text-red-200 hover:text-white mt-10"
>
  <LogOut /> Keluar
</button>
      </aside>

      {/* Content */}
      <main className="flex-1 bg-gray-100 p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="bg-sky-100 text-black shadow-md relative">
          <Bell className="absolute top-3 right-3 text-gray-600" />

          <CardContent className="pt-6">
    <p className="text-lg font-semibold">Total Penjualan Hari Ini</p>
    <h1 className="text-3xl font-bold mt-2">Rp {totalToday.toLocaleString('id-ID')}</h1>
  </CardContent>
        </Card>

        <Card className="bg-yellow-100 text-black shadow-md">
          <CardContent>
            <p className="text-lg font-semibold">Total Produk</p>
            <h1 className="text-3xl font-bold mt-2">{totalProducts} Barang</h1>
          </CardContent>
        </Card>

        <Card className="bg-green-100 text-black shadow-md col-span-full md:col-span-2">
  <CardHeader className="flex justify-between items-center">
    <p className="text-lg font-semibold">Laba Bulanan</p>
    <div className="flex gap-2">
      <select
        value={selectedMonth}
        onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
        className="px-2 py-1 rounded text-sm"
      >
        {Array.from({ length: 12 }, (_, i) => (
          <option key={i + 1} value={i + 1}>
            {new Date(0, i).toLocaleString('id-ID', { month: 'long' })}
          </option>
        ))}
      </select>
      <select
        value={selectedYear}
        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
        className="px-2 py-1 rounded text-sm"
      >
        {Array.from({ length: 5 }, (_, i) => {
          const year = now.getFullYear() - i;
          return <option key={year} value={year}>{year}</option>;
        })}
      </select>
    </div>
  </CardHeader>
  <CardContent className="mt-2">
    <div className="flex flex-col gap-2">
      <div className="flex justify-between">
        <span className="font-medium">Laba Kotor</span>
        <span className="font-bold text-lg">Rp {profitGross.toLocaleString('id-ID')}</span>
      </div>
      <div className="flex justify-between">
        <span className="font-medium">Laba Bersih</span>
        <span className="font-bold text-lg">Rp {profitNet.toLocaleString('id-ID')}</span>
      </div>
    </div>
  </CardContent>
</Card>


        <Card className="bg-white shadow text-black col-span-full">
          <CardHeader className="flex flex-row justify-between items-center">
            <h2 className="text-xl font-bold">Grafik Penjualan</h2>
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="border px-3 py-1 rounded-md text-sm"
            >
              <option value="daily">Harian</option>
              <option value="weekly">Mingguan</option>
              <option value="monthly">Bulanan</option>
            </select>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salesData}>
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" fill="#0ea5e9" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-pink-100 text-black shadow-md col-span-full">
          <CardHeader>
            <h3 className="text-lg font-bold">Produk Terlaris</h3>
          </CardHeader>
          <CardContent>
            {topProducts.map((item, idx) => (
              <div key={idx} className="flex justify-between border-b py-2 text-sm">
                <span>{item.name}</span>
                <span className="font-semibold">{item.total_sold} pcs</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function getWeekNumber(d: Date) {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d as any) - (yearStart as any)) / 86400000 + 1) / 7);
}

