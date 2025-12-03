import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Plus, Trash2, Home, Edit, Save, X } from 'lucide-react';

interface UsersProps {
  users: User[];
  onAddUser: (user: Omit<User, 'id'>) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (id: string) => void;
  onBack: () => void;
}

export const Users: React.FC<UsersProps> = ({ users, onAddUser, onUpdateUser, onDeleteUser, onBack }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    role: UserRole.ASSISTANT,
    password: ''
  });

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        password: user.password || ''
      });
    } else {
      setEditingUser(null);
      setFormData({
        username: '',
        fullName: '',
        role: UserRole.ASSISTANT,
        password: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      onUpdateUser({ ...editingUser, ...formData });
    } else {
      onAddUser(formData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
                <Home size={20} />
            </button>
            <h2 className="text-2xl font-bold text-gray-800">จัดการผู้ใช้ระบบ</h2>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
          <Plus size={18} /> เพิ่มผู้ใช้งาน
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
             <tr>
               <th className="p-4">Username</th>
               <th className="p-4">ชื่อ-นามสกุล</th>
               <th className="p-4">สิทธิ์</th>
               <th className="p-4 text-right">จัดการ</th>
             </tr>
          </thead>
          <tbody className="divide-y">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="p-4 font-mono text-gray-600">{u.username}</td>
                <td className="p-4 font-bold">{u.fullName}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs ${u.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="p-4 text-right space-x-2">
                  <button onClick={() => handleOpenModal(u)} className="text-blue-500 hover:bg-blue-50 p-2 rounded">
                    <Edit size={16} />
                  </button>
                  <button onClick={() => onDeleteUser(u.id)} className="text-red-500 hover:bg-red-50 p-2 rounded">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-xl w-full max-w-sm shadow-2xl animate-fade-in">
             <div className="flex justify-between items-center mb-4">
               <h3 className="font-bold text-lg">{editingUser ? 'แก้ไขผู้ใช้งาน' : 'เพิ่มผู้ใช้งานใหม่'}</h3>
               <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                 <X size={20} />
               </button>
             </div>
             
             <form onSubmit={handleSubmit} className="space-y-4">
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Username (ชื่อเข้าใช้งาน)</label>
                 <input 
                  required 
                  type="text" 
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                  value={formData.username}
                  onChange={e => setFormData({...formData, username: e.target.value})}
                  readOnly={!!editingUser} // Prevent changing username if editing, optional
                  style={editingUser ? { backgroundColor: '#f3f4f6' } : {}}
                 />
               </div>
               
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อ-นามสกุล</label>
                 <input 
                  required 
                  type="text" 
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                  value={formData.fullName}
                  onChange={e => setFormData({...formData, fullName: e.target.value})}
                 />
               </div>

               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">รหัสผ่าน</label>
                 <input 
                  required={!editingUser} // Required only when adding new
                  type="text" 
                  placeholder={editingUser ? "เว้นว่างหากไม่ต้องการเปลี่ยน" : ""}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none font-mono"
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                 />
               </div>
               
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">สิทธิ์การใช้งาน</label>
                 <select 
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                 >
                   <option value={UserRole.ASSISTANT}>Assistant (ผู้ช่วย)</option>
                   <option value={UserRole.ADMIN}>Admin (ผู้ดูแลระบบ)</option>
                 </select>
               </div>

               <div className="flex justify-end gap-2 mt-6">
                 <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">ยกเลิก</button>
                 <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2">
                    <Save size={18} /> บันทึก
                 </button>
               </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};