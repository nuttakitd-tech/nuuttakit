import React, { useState } from 'react';
import { Member } from '../types';
import { Search, Plus, Edit, Trash2, Download, Home } from 'lucide-react';

interface MembersProps {
  members: Member[];
  onAddMember: (member: Omit<Member, 'id'>) => void;
  onUpdateMember: (member: Member) => void;
  onDeleteMember: (id: string) => void;
  onBack: () => void;
}

export const Members: React.FC<MembersProps> = ({ members, onAddMember, onUpdateMember, onDeleteMember, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    memberCode: '',
    community: '',
    points: 0
  });

  const filteredMembers = members.filter(m => 
    m.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.memberCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (member?: Member) => {
    if (member) {
      setEditingMember(member);
      setFormData({
        fullName: member.fullName,
        phone: member.phone,
        memberCode: member.memberCode,
        community: member.community,
        points: member.points
      });
    } else {
      setEditingMember(null);
      // Auto generate code logic simplified
      const nextId = members.length + 1;
      setFormData({
        fullName: '',
        phone: '',
        memberCode: `MEM${String(nextId).padStart(3, '0')}`,
        community: '',
        points: 0
      });
    }
    setIsModalOpen(true);
  };

  const validatePhone = (phone: string) => {
    return /^\d{10}$/.test(phone);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePhone(formData.phone)) {
      alert('เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก');
      return;
    }

    if (editingMember) {
      onUpdateMember({ ...editingMember, ...formData });
    } else {
      onAddMember({
        ...formData,
        registeredDate: new Date().toISOString().split('T')[0]
      });
    }
    setIsModalOpen(false);
  };

  const handleExport = () => {
    const header = "Code,Name,Community,Phone,Points,Registered\n";
    const rows = filteredMembers.map(m => `${m.memberCode},"${m.fullName}","${m.community}",${m.phone},${m.points},${m.registeredDate}`).join("\n");
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'members_export.csv';
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
            <Home size={20} />
          </button>
          <h2 className="text-2xl font-bold text-gray-800">จัดการสมาชิก</h2>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50">
            <Download size={18} /> ส่งออก Excel
          </button>
          <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 shadow-sm">
            <Plus size={18} /> เพิ่มสมาชิก
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="ค้นหาชื่อ หรือ รหัสสมาชิก..." 
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-100"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
              <tr>
                <th className="p-4">รหัส</th>
                <th className="p-4">ชื่อ-นามสกุล</th>
                <th className="p-4">ชุมชน</th>
                <th className="p-4">เบอร์โทร</th>
                <th className="p-4">แต้มสะสม</th>
                <th className="p-4">วันที่สมัคร</th>
                <th className="p-4 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredMembers.map(member => (
                <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-mono text-sm text-gray-500">{member.memberCode}</td>
                  <td className="p-4 font-medium text-gray-800">{member.fullName}</td>
                  <td className="p-4 text-gray-600">{member.community}</td>
                  <td className="p-4 text-gray-600">{member.phone}</td>
                  <td className="p-4">
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold">
                      {member.points}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-500">{member.registeredDate}</td>
                  <td className="p-4 text-right space-x-2">
                    <button onClick={() => handleOpenModal(member)} className="text-blue-500 hover:bg-blue-50 p-2 rounded-lg"><Edit size={16} /></button>
                    <button onClick={() => onDeleteMember(member.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">ไม่พบข้อมูลสมาชิก</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md p-6 rounded-xl shadow-xl">
            <h3 className="text-xl font-bold mb-4">{editingMember ? 'แก้ไขข้อมูลสมาชิก' : 'เพิ่มสมาชิกใหม่'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">รหัสสมาชิก</label>
                <input type="text" className="w-full p-2 border border-gray-200 rounded-lg bg-gray-50" value={formData.memberCode} readOnly />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อ-นามสกุล <span className="text-red-500">*</span></label>
                <input required type="text" className="w-full p-2 border border-gray-200 rounded-lg" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ชุมชน <span className="text-red-500">*</span></label>
                <input required type="text" className="w-full p-2 border border-gray-200 rounded-lg" value={formData.community} onChange={e => setFormData({...formData, community: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">เบอร์โทรศัพท์ (10 หลัก) <span className="text-red-500">*</span></label>
                <input 
                  required 
                  type="text" 
                  maxLength={10}
                  className="w-full p-2 border border-gray-200 rounded-lg" 
                  value={formData.phone} 
                  onChange={e => {
                    const val = e.target.value.replace(/\D/g, '');
                    setFormData({...formData, phone: val});
                  }} 
                  placeholder="0812345678"
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">ยกเลิก</button>
                <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">บันทึก</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};