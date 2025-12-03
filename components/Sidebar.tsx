import React from 'react';
import { ViewState, UserRole } from '../types';
import { LayoutDashboard, Scale, Users, Package, FileText, UserCog, Trophy, LogOut, Contact } from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  setCurrentView: (view: ViewState) => void;
  currentUserRole: UserRole;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView, currentUserRole, onLogout }) => {
  
  const menuItems = [
    { id: ViewState.DASHBOARD, label: 'ภาพรวมระบบ', icon: <LayoutDashboard size={20} /> },
    { id: ViewState.BUY_IN, label: 'รับซื้อวัสดุ', icon: <Scale size={20} /> },
    { id: ViewState.MEMBERS, label: 'จัดการสมาชิก', icon: <Users size={20} /> },
    { id: ViewState.MATERIALS, label: 'จัดการวัสดุ', icon: <Package size={20} /> },
    { id: ViewState.MEMBER_SUMMARY, label: 'สรุปสมาชิกรายบุคคล', icon: <Contact size={20} /> },
    { id: ViewState.ACTIVITIES, label: 'กิจกรรม', icon: <Trophy size={20} /> },
    { id: ViewState.REPORTS, label: 'รายงาน', icon: <FileText size={20} /> },
  ];

  if (currentUserRole === UserRole.ADMIN) {
    menuItems.push({ id: ViewState.USERS, label: 'ผู้ใช้งานระบบ', icon: <UserCog size={20} /> });
  }

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col hidden md:flex fixed left-0 top-0 bottom-0 z-10 no-print">
      <div className="p-6 border-b border-gray-100">
        <h1 className="text-xl font-bold text-primary-700 leading-tight">ระบบสมาชิก</h1>
        <p className="text-xs text-gray-500 mt-1">บริษัทคลองเตยวิสาหกิจ จำกัด</p>
      </div>
      
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {menuItems.map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm font-medium ${
              currentView === item.id 
                ? 'bg-primary-50 text-primary-700' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
        >
          <LogOut size={20} />
          ออกจากระบบ
        </button>
      </div>
    </div>
  );
};