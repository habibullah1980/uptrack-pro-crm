'use client';

export type ProjectStatus = 'Pending' | 'Approved' | 'Completed' | 'Cancelled';

export type Sale = {
  id: string;
  clientName: string;
  projectName: string;
  salesType: string;
  grossAmount: number;
  deductionPercentage: number;
  deductionAmount: number;
  netAmount: number;
  projectStatus: ProjectStatus;
  notes?: string;
  date: string;
  salerName: string;
};

export type Member = {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  status: 'Active' | 'Inactive';
  achieved: number;
  target: number;
  permissions: { export: boolean; editSales: boolean; viewAll: boolean; addMember: boolean; addSales: boolean };
};

// No seed sales — starts clean in production
const DEFAULT_SALES: Sale[] = [];

// Only the root Super Admin is seeded — all other members are added via the Team page
const DEFAULT_MEMBERS: Member[] = [
  { id: 'admin-habib', name: 'Habib', email: 'habib@uptrack.pro', role: 'Super Admin', avatar: 'HB', status: 'Active', achieved: 0, target: 0, permissions: { export: true, editSales: true, viewAll: true, addMember: true, addSales: true } },
];

export function getLocalSales(): Sale[] {
  if (typeof window === 'undefined') return DEFAULT_SALES;
  const data = localStorage.getItem('uptrack_sales');
  if (!data) {
    localStorage.setItem('uptrack_sales', JSON.stringify(DEFAULT_SALES));
    return DEFAULT_SALES;
  }
  return JSON.parse(data);
}

export function saveLocalSales(sales: Sale[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('uptrack_sales', JSON.stringify(sales));
}

export function addLocalSale(sale: Omit<Sale, 'id' | 'date'>): Sale {
  const sales = getLocalSales();
  const newSale: Sale = {
    ...sale,
    id: 'sale-' + Math.random().toString(36).substr(2, 9),
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  };
  sales.unshift(newSale);
  saveLocalSales(sales);
  return newSale;
}

export function deleteLocalSale(id: string) {
  const sales = getLocalSales();
  const filtered = sales.filter(s => s.id !== id);
  saveLocalSales(filtered);
  return filtered;
}

export function updateLocalSaleStatus(id: string, status: ProjectStatus) {
  const sales = getLocalSales();
  const updated = sales.map(s => s.id === id ? { ...s, projectStatus: status } : s);
  saveLocalSales(updated);
  return updated;
}

export function updateLocalSale(updatedSale: Sale) {
  const sales = getLocalSales();
  const updated = sales.map(s => s.id === updatedSale.id ? updatedSale : s);
  saveLocalSales(updated);
  return updated;
}


export function getLocalMembers(): Member[] {
  if (typeof window === 'undefined') return DEFAULT_MEMBERS;
  const data = localStorage.getItem('uptrack_members');
  if (!data) {
    localStorage.setItem('uptrack_members', JSON.stringify(DEFAULT_MEMBERS));
    return DEFAULT_MEMBERS;
  }
  return JSON.parse(data);
}

export function saveLocalMembers(members: Member[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('uptrack_members', JSON.stringify(members));
}

export type Profile = {
  name: string;
  email: string;
  role: string;
  phone: string;
  avatar: string;
};

const DEFAULT_PROFILE: Profile = {
  name: 'Habib',
  email: 'habib@uptrack.pro',
  role: 'Super Admin',
  phone: '',
  avatar: ''
};

export function getLocalProfile(): Profile {
  if (typeof window === 'undefined') return DEFAULT_PROFILE;
  const name = localStorage.getItem('uptrack_profile_name') || DEFAULT_PROFILE.name;
  const email = localStorage.getItem('uptrack_profile_email') || DEFAULT_PROFILE.email;
  const role = localStorage.getItem('uptrack_profile_job') || DEFAULT_PROFILE.role;
  const phone = localStorage.getItem('uptrack_profile_phone') || DEFAULT_PROFILE.phone;
  const avatar = localStorage.getItem('uptrack_profile_avatar') || DEFAULT_PROFILE.avatar;
  return { name, email, role, phone, avatar };
}

export function saveLocalProfile(profile: Profile) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('uptrack_profile_name', profile.name);
  localStorage.setItem('uptrack_profile_email', profile.email);
  localStorage.setItem('uptrack_profile_job', profile.role);
  localStorage.setItem('uptrack_profile_phone', profile.phone);
  localStorage.setItem('uptrack_profile_avatar', profile.avatar);
  window.dispatchEvent(new Event('profile-update'));
}

export type NotificationItem = {
  id: number;
  type: string;
  icon: string;
  iconBg: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
};

// Starts with no notifications — generated dynamically as real activity happens
const DEFAULT_NOTIFICATIONS: NotificationItem[] = [];

export function getLocalNotifications(): NotificationItem[] {
  if (typeof window === 'undefined') return DEFAULT_NOTIFICATIONS;
  const data = localStorage.getItem('uptrack_notifications');
  if (!data) {
    localStorage.setItem('uptrack_notifications', JSON.stringify(DEFAULT_NOTIFICATIONS));
    return DEFAULT_NOTIFICATIONS;
  }
  return JSON.parse(data);
}

export function saveLocalNotifications(list: NotificationItem[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('uptrack_notifications', JSON.stringify(list));
  window.dispatchEvent(new Event('notifications-update'));
}


