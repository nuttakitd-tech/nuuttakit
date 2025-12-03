import React, { useState } from 'react';
import { Material } from '../types';
import { MATERIAL_CATEGORIES } from '../constants';
import { Plus, Edit, Trash2, Home } from 'lucide-react';

interface MaterialsProps {
  materials: Material[];
  onAddMaterial: (material: Omit<Material, 'id'>) => void;
  onUpdateMaterial: (material: Material) => void;
  onDeleteMaterial: (id: string) => void;
  onBack: () => void;
}

export const Materials: React.FC<MaterialsProps> = ({ materials, onAddMaterial, onUpdateMaterial, onDeleteMaterial, onBack }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    category: MATERIAL_CATEGORIES[0],
    pricePerUnit: 0,
    unit: 'กก.'
  });

  const handleOpenModal = (material?: Material) => {
    if (material) {
      setEditingMaterial(material);
      setFormData({
        name: material.name,
        category: material.category,
        pricePerUnit: material.pricePerUnit,
        unit: material.unit
      });
    } else {
      setEditingMaterial(null);
      setFormData({
        name: '',
        category: MATERIAL_CATEGORIES[0],
        pricePerUnit: 0,
        unit: 'กก.'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMaterial) {
      onUpdateMaterial({ ...editingMaterial, ...formData, isActive: true });
    } else {
      onAddMaterial({ ...formData, isActive: true });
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
          <h2 className="text-2xl font-bold text-gray-800">จัดการรายการวัสดุ</h2>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 shadow-sm">
          <Plus size={18} /> เพิ่มวัสดุ
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
            <tr>
              <th className="p-4">ประเภทวัสดุ</th>
              <th className="p-4">ชื่อวัสดุ</th>
              <th className="p-4">ราคา/หน่วย (บาท)</th>
              <th className="p-4">หน่วย</th>
              <th className="p-4 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {materials.map(material => (
              <tr key={material.id} className="hover:bg-gray-50">
                <td className="p-4">
                  <span className="px-3 py-1 rounded-full text-xs bg-gray-100 text-gray-600 border border-gray-200">
                    {material.category}
                  </span>
                </td>
                <td className="p-4 font-medium text-gray-800">{material.name}</td>
                <td className="p-4 font-bold text-primary-600">{material.pricePerUnit}</td>
                <td className="p-4 text-gray-500">{material.unit}</td>
                <td className="p-4 text-right space-x-2">
                  <button onClick={() => handleOpenModal(material)} className="text-blue-500 hover:bg-blue-50 p-2 rounded-lg">
                    <Edit size={16} />
                  </button>
                  <button onClick={() => onDeleteMaterial(material.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg">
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
          <div className="bg-white w-full max-w-md p-6 rounded-xl shadow-xl">
            <h3 className="text-xl font-bold mb-4">{editingMaterial ? 'แก้ไขวัสดุ' : 'เพิ่มวัสดุใหม่'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ประเภทวัสดุ</label>
                <select 
                  className="w-full p-2 border border-gray-200 rounded-lg"
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                >
                  {MATERIAL_CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อวัสดุ</label>
                <input required type="text" className="w-full p-2 border border-gray-200 rounded-lg" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ราคาต่อหน่วย</label>
                  <input required type="number" step="0.01" className="w-full p-2 border border-gray-200 rounded-lg" value={formData.pricePerUnit} onChange={e => setFormData({...formData, pricePerUnit: parseFloat(e.target.value)})} />
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">หน่วยนับ</label>
                   <input required type="text" className="w-full p-2 border border-gray-200 rounded-lg" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} />
                </div>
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