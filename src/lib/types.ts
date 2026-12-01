export type UserRole = 'super_admin' | 'clerk' | 'teacher';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave';
export type FeeStatus = 'paid' | 'unpaid' | 'partial';

export interface ClassInfo {
  id: string;
  name: string;
  grade_level: number;
  section: string;
  monthly_fee: number;
  teacher_name?: string;
}

export interface Student {
  id: string;
  roll_number: string;
  full_name: string;
  class_id: string;
  class_name?: string;
  parent_name: string;
  parent_whatsapp: string; // E.164 without '+', e.g. 923001234567
  is_active: boolean;
}

export interface FeeRecord {
  id: string;
  student_id: string;
  student_name: string;
  roll_number: string;
  class_name: string;
  parent_whatsapp: string;
  billing_month: string;
  amount_due: number;
  amount_paid: number;
  status: FeeStatus;
  due_date: string;
  receipt_number?: string;
}

export interface SchoolEvent {
  id: string;
  title: string;
  description: string;
  event_date: string;
  category: 'event' | 'notice' | 'holiday';
}
