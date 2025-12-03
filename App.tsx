import React, { useState } from 'react';
import { ViewState, UserRole, User, Member, Material, Transaction, Activity, TransactionItem } from './types';
import { INITIAL_MATERIALS, INITIAL_MEMBERS, INITIAL_USERS, INITIAL_TRANSACTIONS, INITIAL_ACTIVITIES } from './constants';
import { Sidebar } from './components/Sidebar';
import { BuyIn } from './components/BuyIn';
import { Dashboard } from './components/Dashboard';
import { Members } from './components/Members';
import { Materials } from './components/Materials';
import { MemberSummary } from './components/MemberSummary';
import { Reports } from './components/Reports';
import { Activities } from './components/Activities';
import { Users } from './components/Users';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  // --- Global State ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // --- Data State ---
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [materials, setMaterials] = useState<Material[]>(INITIAL_MATERIALS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [activities, setActivities] = useState<Activity[]>(INITIAL_ACTIVITIES);

  // --- Auth Simulation ---
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Login check
    const user = users.find(u => u.username === loginForm.username);
    if (user) {
      // If user has a password set, check it. If not (legacy data), allow login or enforce mock password.
      // Here we check password if it exists in the user object.
      if (user.password && user.password !== loginForm.password) {
        alert('รหัสผ่านไม่ถูกต้อง');
        return;
      }
      setCurrentUser(user);
    } else {
      alert('ชื่อผู้ใช้ไม่ถูกต้อง');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setLoginForm({ username: '', password: '' });
  };

  // --- Actions ---
  const handleSaveTransaction = (
    memberId: string, 
    items: TransactionItem[], 
    details: { paymentMethod: string, luckyDrawStatus: string, note: string, transactionDate: string }
  ) => {
    const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
    const totalPoints = Math.floor(totalAmount / 10);
    const member = members.find(m => m.id === memberId);
    
    // Create timestamp combining selected date with current time (to preserve order)
    const now = new Date();
    const [year, month, day] = details.transactionDate.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day, now.getHours(), now.getMinutes(), now.getSeconds());

    const newTransaction: Transaction = {
      id: `tx${Date.now()}`,
      memberId,
      memberName: member?.fullName || 'Unknown',
      memberCommunity: member?.community || '',
      timestamp: dateObj.toISOString(),
      items,
      totalAmount,
      totalPoints,
      recordedBy: currentUser?.username || 'unknown',
      paymentMethod: details.paymentMethod,
      luckyDrawStatus: details.luckyDrawStatus,
      note: details.note
    };

    setTransactions([newTransaction, ...transactions]);

    // Update Member Points
    setMembers(members.map(m => {
      if (m.id === memberId) {
        return { ...m, points: m.points + totalPoints };
      }
      return m;
    }));
  };

  const handleDeleteTransaction = (id: string) => {
    if (confirm('คุณต้องการลบรายการนี้หรือไม่?')) {
      setTransactions(transactions.filter(t => t.id !== id));
      // Note: Reverting points is complex in a mock app, omitting for simplicity
    }
  };

  // Member Actions
  const handleAddMember = (newMember: Omit<Member, 'id'>) => {
    const memberWithId = { ...newMember, id: `u${Date.now()}` };
    setMembers([...members, memberWithId]);
  };

  const handleUpdateMember = (updatedMember: Member) => {
    setMembers(members.map(m => m.id === updatedMember.id ? updatedMember : m));
  };

  const handleDeleteMember = (id: string) => {
    if (confirm('คุณแน่ใจหรือไม่ที่จะลบสมาชิกนี้?')) {
      setMembers(members.filter(m => m.id !== id));
    }
  };

  // Material Actions
  const handleAddMaterial = (newMaterial: Omit<Material, 'id'>) => {
    setMaterials([...materials, { ...newMaterial, id: `m${Date.now()}` }]);
  };

  const handleUpdateMaterial = (updated: Material) => {
    setMaterials(materials.map(m => m.id === updated.id ? updated : m));
  };

  const handleDeleteMaterial = (id: string) => {
    if (confirm('ยืนยันการลบวัสดุนี้?')) {
      setMaterials(materials.filter(m => m.id !== id));
    }
  };

  // Activity Actions
  const handleAddActivityParticipation = (activityData: Omit<Activity, 'id' | 'participants'>, memberId: string) => {
    // Check if activity exists on this date/name combination, else create new
    let activity = activities.find(a => a.name === activityData.name && a.date === activityData.date);
    
    if (activity) {
      if (!activity.participants.includes(memberId)) {
        const updatedActivity = { ...activity, participants: [...activity.participants, memberId] };
        setActivities(activities.map(a => a.id === updatedActivity.id ? updatedActivity : a));
      }
    } else {
      const newActivity = {
        ...activityData,
        id: `act${Date.now()}`,
        participants: [memberId]
      };
      setActivities([newActivity, ...activities]);
    }
  };

  // User Actions
  const handleAddUser = (user: Omit<User, 'id'>) => {
    setUsers([...users, { ...user, id: `usr${Date.now()}` }]);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  const handleDeleteUser = (id: string) => {
    if (confirm('ลบผู้ใช้งาน?')) setUsers(users.filter(u => u.id !== id));
  };

  // --- Main Render ---
  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-sans">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-primary-600 p-8 text-center">
            <h1 className="text-2xl font-bold text-white mb-2">ระบบสมาชิก</h1>
            <p className="text-primary-100">บริษัทคลองเตยวิสาหกิจ จำกัด</p>
          </div>
          <form onSubmit={handleLogin} className="p-8 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อผู้ใช้งาน</label>
              <input 
                type="text" 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none"
                placeholder="admin"
                value={loginForm.username}
                onChange={e => setLoginForm({...loginForm, username: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">รหัสผ่าน</label>
              <input 
                type="password" 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none"
                placeholder="********"
                onChange={e => setLoginForm({...loginForm, password: e.target.value})}
              />
              <p className="text-xs text-gray-400 mt-2">Hint: รหัสผ่านเริ่มต้น คือ 'password'</p>
            </div>
            <button type="submit" className="w-full bg-primary-600 text-white py-3 rounded-lg font-bold hover:bg-primary-700 transition-colors">
              เข้าสู่ระบบ
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans text-gray-800">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-20 bg-black/50 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}
      
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-white transform transition-transform duration-300 md:translate-x-0 md:static md:block ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
         <Sidebar 
          currentView={currentView} 
          setCurrentView={(v) => { setCurrentView(v); setIsMobileMenuOpen(false); }} 
          currentUserRole={currentUser.role}
          onLogout={handleLogout}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="bg-white border-b border-gray-200 p-4 md:hidden flex items-center justify-between shadow-sm z-10">
          <h1 className="font-bold text-gray-800">ระบบสมาชิกคลองเตยวิสาหกิจ</h1>
          <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-gray-600">
            <Menu />
          </button>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 md:p-8">
          <div className="max-w-7xl mx-auto pb-10">
            {currentView === ViewState.DASHBOARD && (
              <Dashboard 
                transactions={transactions} 
                members={members}
                materials={materials}
              />
            )}
            
            {currentView === ViewState.BUY_IN && (
              <BuyIn 
                members={members} 
                materials={materials}
                transactions={transactions}
                onSaveTransaction={handleSaveTransaction}
                onDeleteTransaction={handleDeleteTransaction}
              />
            )}

            {currentView === ViewState.MEMBERS && (
              <Members 
                members={members}
                onAddMember={handleAddMember}
                onUpdateMember={handleUpdateMember}
                onDeleteMember={handleDeleteMember}
                onBack={() => setCurrentView(ViewState.DASHBOARD)}
              />
            )}

            {currentView === ViewState.MATERIALS && (
              <Materials 
                materials={materials}
                onAddMaterial={handleAddMaterial}
                onUpdateMaterial={handleUpdateMaterial}
                onDeleteMaterial={handleDeleteMaterial}
                onBack={() => setCurrentView(ViewState.DASHBOARD)}
              />
            )}

            {currentView === ViewState.MEMBER_SUMMARY && (
              <MemberSummary 
                members={members}
                transactions={transactions}
              />
            )}
             
            {currentView === ViewState.ACTIVITIES && (
              <Activities 
                members={members}
                activities={activities}
                onAddActivityParticipation={handleAddActivityParticipation}
                onBack={() => setCurrentView(ViewState.DASHBOARD)}
              />
            )}

            {currentView === ViewState.REPORTS && (
              <Reports 
                transactions={transactions}
                onBack={() => setCurrentView(ViewState.DASHBOARD)}
              />
            )}

            {currentView === ViewState.USERS && (
              <Users 
                users={users}
                onAddUser={handleAddUser}
                onUpdateUser={handleUpdateUser}
                onDeleteUser={handleDeleteUser}
                onBack={() => setCurrentView(ViewState.DASHBOARD)}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;