import React, { useState } from 'react';
import { Member, Activity } from '../types';
import { Search, Plus } from 'lucide-react';

interface ActivitiesProps {
  members: Member[];
  activities: Activity[];
  onAddActivityParticipation: (activityData: Omit<Activity, 'id' | 'participants'>, memberId: string) => void;
  onBack: () => void;
}

export const Activities: React.FC<ActivitiesProps> = ({ members, activities, onAddActivityParticipation, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    date: new Date().toISOString().split('T')[0]
  });

  const handleMemberSearch = () => {
     const member = members.find(m => m.memberCode.toLowerCase() === searchTerm.toLowerCase());
     if (member) {
       setSelectedMember(member);
     } else {
       alert('ไม่พบรหัสสมาชิกนี้');
     }
  };

  const handleSubmit = () => {
    if (selectedMember && formData.name) {
      onAddActivityParticipation(formData, selectedMember.id);
      alert('บันทึกการเข้าร่วมกิจกรรมเรียบร้อย');
      // Reset logic if needed or keep fields for next member
      setSelectedMember(null);
      setSearchTerm('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">การเข้าร่วมกิจกรรม</h2>
        <button onClick={onBack} className="text-sm text-gray-500 hover:underline">กลับหน้าหลัก</button>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <div className="space-y-4">
           <h3 className="font-bold text-lg text-primary-700 mb-2">ลงทะเบียนเข้าร่วม</h3>
           
           <div className="flex gap-2">
             <input 
               type="text" 
               className="flex-1 p-2 border border-gray-300 rounded-lg"
               placeholder="รหัสสมาชิก..."
               value={searchTerm}
               onChange={e => setSearchTerm(e.target.value)}
               onKeyDown={e => e.key === 'Enter' && handleMemberSearch()}
             />
             <button onClick={handleMemberSearch} className="bg-blue-600 text-white px-4 rounded-lg"><Search size={18} /></button>
           </div>
           
           {selectedMember && (
             <div className="bg-green-50 p-3 rounded-lg border border-green-100 text-sm">
               <p><strong>ชื่อ:</strong> {selectedMember.fullName}</p>
               <p><strong>ชุมชน:</strong> {selectedMember.community}</p>
             </div>
           )}

           <div>
             <label className="block text-sm font-medium mb-1">วันที่</label>
             <input type="date" className="w-full p-2 border border-gray-300 rounded-lg" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
           </div>

           <div>
             <label className="block text-sm font-medium mb-1">ชื่อกิจกรรม</label>
             <input type="text" className="w-full p-2 border border-gray-300 rounded-lg" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="เช่น อบรมคัดแยกขยะ" />
           </div>

           <div>
             <label className="block text-sm font-medium mb-1">สถานที่</label>
             <input type="text" className="w-full p-2 border border-gray-300 rounded-lg" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
           </div>

           <button 
            onClick={handleSubmit} 
            disabled={!selectedMember || !formData.name}
            className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 disabled:bg-gray-300"
           >
             บันทึก
           </button>
        </div>

        {/* List */}
        <div>
           <h3 className="font-bold text-lg text-gray-700 mb-4">กิจกรรมล่าสุด</h3>
           <div className="space-y-3">
             {activities.slice(0, 5).map(act => (
               <div key={act.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                 <p className="font-bold text-gray-800">{act.name}</p>
                 <p className="text-xs text-gray-500">{act.date} | {act.location}</p>
                 <p className="text-xs mt-1 text-primary-600">{act.participants.length} ผู้เข้าร่วม</p>
               </div>
             ))}
             {activities.length === 0 && <p className="text-gray-400 text-center py-4">ยังไม่มีข้อมูลกิจกรรม</p>}
           </div>
        </div>
      </div>
    </div>
  );
};