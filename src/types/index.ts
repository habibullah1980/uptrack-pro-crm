// UpTrack Pro - Core TypeScript Types

export type UserRole = 'super_admin' | 'admin' | 'sales_member';

export type ProjectStatus = 'Pending' | 'Approved' | 'Completed' | 'Cancelled';

export type SalesType =
  | '3D Animation'
  | '2D Animation'
  | 'Web Design'
  | 'Web Development'
  | 'SEO'
  | 'Video Editing'
  | 'Graphic Design'
  | 'Others';

export type ReportType = 'weekly' | 'monthly' | 'yearly' | 'custom';

// ─────────────────────────────────────────
// DATABASE MODELS
// ─────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Sale {
  id: string;
  user_id: string;
  client_name: string;
  project_name: string;
  sales_type: SalesType;
  gross_amount: number;
  deduction_percentage: number;
  deduction_amount: number;
  net_amount: number;
  project_status: ProjectStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
  // Joined fields
  user?: User;
}

export interface Target {
  id: string;
  user_id: string;
  month: string; // ISO date string (first of month)
  target_amount: number;
  minimum_threshold: number;
  created_at: string;
  updated_at: string;
  // Joined fields
  user?: User;
}

export interface Permission {
  id: string;
  user_id: string;
  can_export: boolean;
  can_edit_sales: boolean;
  can_view_all_team: boolean;
  created_at: string;
}

export interface Report {
  id: string;
  generated_by: string;
  report_type: ReportType;
  filters?: Record<string, unknown>;
  file_url?: string;
  created_at: string;
  // Joined fields
  generated_by_user?: User;
}

// ─────────────────────────────────────────
// FORM TYPES
// ─────────────────────────────────────────

export interface AddSaleFormData {
  clientName: string;
  projectName: string;
  salesType: SalesType;
  grossAmount: number;
  deductionPercentage: number;
  netAmount: number;
  projectStatus: ProjectStatus;
  notes?: string;
}

// ─────────────────────────────────────────
// API RESPONSE TYPES
// ─────────────────────────────────────────

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  error: string | null;
}

// ─────────────────────────────────────────
// DASHBOARD ANALYTICS TYPES
// ─────────────────────────────────────────

export interface DashboardKPIs {
  totalRevenue: number;
  totalGross: number;
  netRevenue: number;
  monthlyGrowth: number;
  totalDeals: number;
  winRate: number;
  avgDealSize: number;
}

export interface MemberPerformance {
  user: User;
  totalRevenue: number;
  totalDeals: number;
  targetAchieved: number;
  targetAmount: number;
  achievementPct: number;
  rank: number;
}
