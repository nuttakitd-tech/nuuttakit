import React, { useState } from 'react';
import { Transaction, Material, Member } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Coins, Scale, Users, TrendingUp, Sparkles, FileText } from 'lucide-react';
import { analyzeDataWithGemini } from '../services/geminiService';

interface DashboardProps {
  transactions: Transaction[];
  members: Member[];
  materials: Material[];
}

export const Dashboard: React.FC<DashboardProps> = ({ transactions, members, materials }) => {
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  // Stats Calculation
  const totalRevenue = transactions.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const totalWeight = transactions.reduce((acc, curr) => 
    acc + curr.items.reduce((w, i) => w + i.quantity, 0), 0);
  const totalTransactions = transactions.length;

  // Chart Data Preparation (Group by Material Category for simplicity)
  const categoryData = transactions.reduce((acc, curr) => {
    curr.items.forEach(item => {
      const mat = materials.find(m => m.id === item.materialId);
      const category = mat?.category || 'Other';
      const existing = acc.find(d => d.name === category);
      if (existing) {
        existing.weight += item.quantity;
        existing.value += item.subtotal;
      } else {
        acc.push({ name: category, weight: item.quantity, value: item.subtotal });
      }
    });
    return acc;
  }, [] as { name: string, weight: number, value: number }[]);

  const handleAiAnalyze = async () => {
    setLoadingAi(true);
    const result = await analyzeDataWithGemini(transactions, materials, members);
    setAiAnalysis(result);
    setLoadingAi(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">ภาพรวมระบบ (Dashboard)</h2>
        <button 
          onClick={handleAiAnalyze}
          disabled={loadingAi}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-lg shadow hover:opacity-90 disabled:opacity-50 transition-all"
        >
          {loadingAi ? <Sparkles className="animate-spin w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
          {loadingAi ? 'กำลังวิเคราะห์...' : 'ขอคำแนะนำจาก AI'}
        </button>
      </div>

      {/* AI Analysis Result */}
      {aiAnalysis && (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100 shadow-sm">
          <h3 className="flex items-center gap-2 font-bold text-indigo-800 mb-3">
            <Sparkles className="w-5 h-5" />
            คำแนะนำจาก AI Assistant
          </h3>
          <div className="prose prose-sm max-w-none text-indigo-900 whitespace-pre-line">
            {aiAnalysis}
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">ยอดรับซื้อสะสม (บาท)</p>
            <h3 className="text-3xl font-bold text-primary-600">{totalRevenue.toLocaleString()}</h3>
          </div>
          <div className="p-3 bg-primary-100 rounded-full text-primary-600">
            <Coins size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">ปริมาณขยะรีไซเคิล (กก.)</p>
            <h3 className="text-3xl font-bold text-blue-600">{totalWeight.toLocaleString()}</h3>
          </div>
          <div className="p-3 bg-blue-100 rounded-full text-blue-600">
            <Scale size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">จำนวนรายการซื้อขาย</p>
            <h3 className="text-3xl font-bold text-orange-600">{totalTransactions.toLocaleString()}</h3>
          </div>
          <div className="p-3 bg-orange-100 rounded-full text-orange-600">
            <FileText size={24} />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
            <TrendingUp size={20} />
            ปริมาณรับซื้อแยกตามประเภท (กก.)
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="weight" fill="#10b981" radius={[4, 4, 0, 0]} name="น้ำหนัก (กก.)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
            <Coins size={20} />
            มูลค่ารับซื้อแยกตามประเภท (บาท)
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} name="มูลค่า (บาท)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};