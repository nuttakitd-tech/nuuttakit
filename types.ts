export enum UserRole {
  ADMIN = 'ADMIN',
  ASSISTANT = 'ASSISTANT'
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  password?: string; // Added field
}

export interface Member {
  id: string;
  memberCode: string;
  fullName: string;
  community: string; // Added field
  phone: string;
  points: number;
  registeredDate: string;
}

export interface Material {
  id: string;
  name: string;
  pricePerUnit: number;
  unit: string;
  isActive: boolean;
  category: string;
}

export interface TransactionItem {
  materialId: string;
  materialName: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  memberId: string;
  memberName: string;
  memberCommunity?: string; // Added for display convenience
  timestamp: string;
  items: TransactionItem[];
  totalAmount: number;
  totalPoints: number;
  recordedBy: string;
  // New fields
  paymentMethod: string;
  luckyDrawStatus: string;
  note: string;
}

export interface Activity {
  id: string;
  name: string;
  location: string;
  date: string;
  participants: string[]; // Member IDs
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  BUY_IN = 'BUY_IN',
  MEMBERS = 'MEMBERS',
  MATERIALS = 'MATERIALS',
  MEMBER_SUMMARY = 'MEMBER_SUMMARY',
  ACTIVITIES = 'ACTIVITIES',
  REPORTS = 'REPORTS',
  USERS = 'USERS'
}