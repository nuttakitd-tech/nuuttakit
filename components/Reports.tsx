import React, { useState } from 'react';
import { Transaction } from '../types';
import { FileText, Download } from 'lucide-react';

interface ReportsProps {
  transactions: Transaction[];
  onBack: () => void;
}

export const Reports: React.FC<ReportsProps> = ({ transactions, onBack }) => {
  const [filterType, setFilterType] = useState('daily');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [communityFilter, setCommunityFilter] = useState('');

  // Get unique communities
  const communities = Array.from(new Set(transactions.map(t => t.memberCommunity).filter(Boolean)));

  const filteredTransactions = transactions.filter(t => {
    const txDate = new Date(t.timestamp).toISOString().split('T')[0];
    const dateMatch = txDate >= startDate && txDate <= endDate;
    const communityMatch = communityFilter ? t.memberCommunity === communityFilter : true;
    return dateMatch && communityMatch;
  });

  const totalRevenue = filteredTransactions.reduce((sum, t) => sum + t.totalAmount, 0);
  const totalWeight = filteredTransactions.reduce((sum, t) => sum + t.items.reduce((w, i) => w + i.quantity, 0), 0);
  
  // Aggregate Material Data
  const materialStats: Record<string, number> = {};
  filteredTransactions.forEach(t => {
    t.items.forEach(i => {
       materialStats[i.materialName] = (materialStats[i.materialName] || 0) + i.quantity;
    });
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <h2 className="text-2xl font-bold text-gray-800">รายงานสรุป (Reports)</h2>
         <button onClick={onBack} className="text-sm text-gray-500 hover:underline">กลับหน้าหลัก</button>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ชุมชน</label>
          <select 
            className="w-full p-2 border border-gray-300 rounded-lg"
            value={communityFilter}
            onChange={e => setCommunityFilter(e.target.value)}
          >
            <option value="">ทั้งหมด</option>
            {communities.map(c => <option key={c} value={c as string}>{c}</option>)}
          </select>
        </div>
        <div>
           <label className="block text-sm font-medium text-gray-700 mb-1">ประเภทรายงาน</label>
           <select 
            className="w-full p-2 border border-gray-300 rounded-lg"
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
          >
            <option value="daily">รายวัน</option>
            <option value="monthly">รายเดือน</option>
            <option value="yearly">รายปี</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ตั้งแต่วันที่</label>
          <input type="date" className="w-full p-2 border border-gray-300 rounded-lg" value={startDate} onChange={e => setStartDate(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ถึงวันที่</label>
          <input type="date" className="w-full p-2 border border-gray-300 rounded-lg" value={endDate} onChange={e => setEndDate(e.target.value)} />
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-6 border-b pb-4">
          <h3 className="font-bold text-lg">ผลลัพธ์การรายงาน</h3>
          <button className="flex items-center gap-2 text-green-600 hover:bg-green-50 px-3 py-1 rounded-lg transition-colors">
            <Download size={18} /> Export Excel
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 text-center">
             <p className="text-gray-500">ยอดรับซื้อทั้งหมด</p>
             <p className="text-2xl font-bold text-blue-700">{totalRevenue.toLocaleString()} บาท</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg border border-green-100 text-center">
             <p className="text-gray-500">น้ำหนักรวม</p>
             <p className="text-2xl font-bold text-green-700">{totalWeight.toLocaleString()} กก.</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-100 text-center">
             <p className="text-gray-500">จำนวนธุรกรรม</p>
             <p className="text-2xl font-bold text-purple-700">{filteredTransactions.length} ครั้ง</p>
          </div>
        </div>

        <h4 className="font-bold mb-3 text-gray-700">อันดับวัสดุรับซื้อสูงสุด</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-sm text-gray-600">
               <tr>
                 <th className="p-3 border">ชื่อวัสดุ</th>
                 <th className="p-3 border text-right">น้ำหนักรวม (กก.)</th>
               </tr>
            </thead>
            <tbody>
              {Object.entries(materialStats).sort((a,b) => b[1] - a[1]).map(([name, weight], idx) => (
                <tr key={name} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="p-3 border">{name}</td>
                  <td className="p-3 border text-right font-medium">{weight.toLocaleString()}</td>
                </tr>
              ))}
              {Object.keys(materialStats).length === 0 && (
                <tr><td colSpan={2} className="p-4 text-center text-gray-400">ไม่มีข้อมูลในช่วงเวลาที่เลือก</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};