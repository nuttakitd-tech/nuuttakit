import { Material, Member, Transaction, User, UserRole, Activity } from './types';

export const MATERIAL_CATEGORIES = [
  'กลุ่มกระดาษ',
  'กลุ่มพลาสติก',
  'กลุ่มแก้ว',
  'อลูมิเนียม',
  'กลุ่มโลหะ',
  'กล่องกระดาษพร้อมขวดเบียร์',
  'กลุ่มอุปกรณ์ไฟฟ้า–อิเล็กทรอนิกส์',
  'กลุ่มเฟอร์นิเจอร์และของใช้เก่า'
];

export const INITIAL_MATERIALS: Material[] = [
  { id: 'm1', name: 'กระดาษขาว-ดำ', pricePerUnit: 4.5, unit: 'กก.', isActive: true, category: 'กลุ่มกระดาษ' },
  { id: 'm2', name: 'กระดาษลัง/กล่อง', pricePerUnit: 3.0, unit: 'กก.', isActive: true, category: 'กลุ่มกระดาษ' },
  { id: 'm3', name: 'ขวดพลาสติกใส (PET)', pricePerUnit: 8.0, unit: 'กก.', isActive: true, category: 'กลุ่มพลาสติก' },
  { id: 'm4', name: 'ขวดพลาสติกขุ่น (HDPE)', pricePerUnit: 5.5, unit: 'กก.', isActive: true, category: 'กลุ่มพลาสติก' },
  { id: 'm5', name: 'กระป๋องอลูมิเนียม', pricePerUnit: 35.0, unit: 'กก.', isActive: true, category: 'อลูมิเนียม' },
  { id: 'm6', name: 'ขวดแก้ว (รวม)', pricePerUnit: 1.0, unit: 'กก.', isActive: true, category: 'กลุ่มแก้ว' },
  { id: 'm7', name: 'เหล็ก', pricePerUnit: 8.0, unit: 'กก.', isActive: true, category: 'กลุ่มโลหะ' },
];

export const INITIAL_MEMBERS: Member[] = [
  { id: 'u1', memberCode: 'MEM001', fullName: 'สมชาย รักโลก', community: 'ชุมชนคลองเตยล็อค 1', phone: '0811111111', points: 150, registeredDate: '2023-01-15' },
  { id: 'u2', memberCode: 'MEM002', fullName: 'สมหญิง จริงใจ', community: 'ชุมชน 70 ไร่', phone: '0892222222', points: 340, registeredDate: '2023-02-20' },
  { id: 'u3', memberCode: 'MEM003', fullName: 'มานะ ขยัน', community: 'ชุมชนแฟลต 23', phone: '0863333333', points: 50, registeredDate: '2023-05-10' },
];

export const INITIAL_USERS: User[] = [
  { id: 'adm1', username: 'admin', fullName: 'ผู้ดูแลระบบหลัก', role: UserRole.ADMIN, password: 'password' },
  { id: 'asst1', username: 'staff', fullName: 'ครูผู้ช่วย', role: UserRole.ASSISTANT, password: 'password' },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx1',
    memberId: 'u1',
    memberName: 'สมชาย รักโลก',
    memberCommunity: 'ชุมชนคลองเตยล็อค 1',
    timestamp: '2023-10-25T10:30:00.000Z',
    items: [
      { materialId: 'm1', materialName: 'กระดาษขาว-ดำ', quantity: 10, unit: 'กก.', pricePerUnit: 4.5, subtotal: 45 }
    ],
    totalAmount: 45,
    totalPoints: 10,
    recordedBy: 'admin',
    paymentMethod: 'เงินสด',
    luckyDrawStatus: 'ยังไม่จับ',
    note: '-'
  },
  {
    id: 'tx2',
    memberId: 'u2',
    memberName: 'สมหญิง จริงใจ',
    memberCommunity: 'ชุมชน 70 ไร่',
    timestamp: '2023-10-26T14:15:00.000Z',
    items: [
      { materialId: 'm3', materialName: 'ขวดพลาสติกใส (PET)', quantity: 5, unit: 'กก.', pricePerUnit: 8.0, subtotal: 40 },
      { materialId: 'm5', materialName: 'กระป๋องอลูมิเนียม', quantity: 2, unit: 'กก.', pricePerUnit: 35.0, subtotal: 70 }
    ],
    totalAmount: 110,
    totalPoints: 20,
    recordedBy: 'staff',
    paymentMethod: 'เงินสด',
    luckyDrawStatus: 'จับแล้ว',
    note: '-'
  }
];

export const INITIAL_ACTIVITIES: Activity[] = [
  { id: 'act1', name: 'รณรงค์แยกขยะวันเด็ก', location: 'ลานกีฬากลาง', date: '2024-01-13', participants: ['u1', 'u2'] }
];