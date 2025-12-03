import React, { useState } from 'react';
import { Member, Transaction } from '../types';
import { Search } from 'lucide-react';

interface MemberSummaryProps {
  members: Member[];
  transactions: Transaction[];
}

export const MemberSummary: React.FC<MemberSummaryProps> = ({ members, transactions }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const handleSearch = () => {
    const member = members.find(m => 
      m.memberCode.toLowerCase() === searchTerm.toLowerCase() || 
      m.fullName.includes(searchTerm)
    );
    if (member) {
      setSelectedMember(member);
    } else {
      alert('ไม่พบข้อมูลสมาชิก');
      setSelectedMember(null);
    }
  };

  const memberTransactions = selectedMember 
    ? transactions.filter(t => t.memberId === selectedMember.id).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    : [];

  const totalWeight = memberTransactions.reduce((acc, t) => acc + t.items.reduce((w, i) => w + i.quantity, 0), 0);
  const totalAmount = memberTransactions.reduce((acc, t) => acc + t.totalAmount, 0);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">สรุปสมาชิกรายบุคคล</h2>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex gap-2 max-w-xl">
          <input 
            type="text" 
            placeholder="ระบุรหัสสมาชิก หรือ ชื่อ..." 
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-500"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch} className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 flex items-center gap-2">
            <Search size={18} /> ค้นหา
          </button>
        </div>
      </div>

      {selectedMember && (
        <div className="animate-fade-in space-y-6">
          {/* Member Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-l-4 border-l-primary-500 border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-gray-500">ชื่อ-นามสกุล</p>
                <p className="text-xl font-bold text-gray-800">{selectedMember.fullName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">รหัสสมาชิก</p>
                <p className="text-xl font-bold text-gray-800">{selectedMember.memberCode}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">ชุมชน</p>
                <p className="text-xl font-bold text-gray-800">{selectedMember.community}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">แต้มสะสม</p>
                <span className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-full font-bold">
                  {selectedMember.points}
                </span>
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                 <p className="text-gray-500 mb-1">จำนวนครั้งที่ขาย</p>
                 <p className="text-2xl font-bold">{memberTransactions.length} ครั้ง</p>
              </div>
              <div>
                 <p className="text-gray-500 mb-1">น้ำหนักรวม (กก.)</p>
                 <p className="text-2xl font-bold text-blue-600">{totalWeight.toLocaleString()}</p>
              </div>
              <div>
                 <p className="text-gray-500 mb-1">ยอดเงินรวม (บาท)</p>
                 <p className="text-2xl font-bold text-primary-600">{totalAmount.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* History Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <h3 className="bg-gray-50 px-6 py-4 font-bold text-gray-700 border-b">ประวัติการขาย</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="text-sm text-gray-500 border-b">
                  <tr>
                    <th className="px-6 py-3">วันที่</th>
                    <th className="px-6 py-3">รายการวัสดุ (ราคา ณ วันที่ขาย)</th>
                    <th className="px-6 py-3 text-right">ยอดเงิน</th>
                    <th className="px-6 py-3">การจ่าย</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {memberTransactions.map(tx => (
                    <tr key={tx.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 align-top">
                        <div className="font-medium text-gray-800">{new Date(tx.timestamp).toLocaleDateString('th-TH')}</div>
                        <div className="text-xs text-gray-400">{new Date(tx.timestamp).toLocaleTimeString('th-TH')}</div>
                      </td>
                      <td className="px-6 py-4">
                        <ul className="text-sm text-gray-600 space-y-1">
                          {tx.items.map((item, idx) => (
                            <li key={idx} className="flex flex-wrap gap-2">
                              <span className="font-medium">{item.materialName}</span>
                              <span className="text-gray-500">
                                {item.quantity} {item.unit} x <span className="text-primary-600 font-semibold">{item.pricePerUnit} บ.</span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-6 py-4 text-right font-medium align-top">{tx.totalAmount.toFixed(2)}</td>
                      <td className="px-6 py-4 text-sm align-top">{tx.paymentMethod}</td>
                    </tr>
                  ))}
                  {memberTransactions.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-gray-400">ไม่มีประวัติการขาย</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};