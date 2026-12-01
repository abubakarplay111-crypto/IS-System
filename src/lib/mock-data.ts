import { ClassInfo, FeeRecord, SchoolEvent, Student } from './types';

export const SCHOOL_INFO = {
  name: 'Islamabad Schools (& Colleges)',
  tagline: 'Excellence in Character, Knowledge & Leadership',
  mission:
    'To nurture curious, ethical, and resilient learners through modern STEM & humanities education, transparent parent communication, and personalized mentorship.',
  admissionsOpen: true,
  academicYear: '2026–2027',
  phone: '+92 300 1234567',
  email: 'admissions@islamabadschools.edu.pk',
  address: 'Plot 14, Education Enclave, Sector F-8, Islamabad',
};

export const PUBLIC_CLASSES: ClassInfo[] = [
  { id: 'c1', name: 'Grade 1 - A', grade_level: 1, section: 'A', monthly_fee: 8500, teacher_name: 'Ms. Ayesha Khan' },
  { id: 'c2', name: 'Grade 2 - A', grade_level: 2, section: 'A', monthly_fee: 9000, teacher_name: 'Ms. Sana Tariq' },
  { id: 'c3', name: 'Grade 5 - A', grade_level: 5, section: 'A', monthly_fee: 10500, teacher_name: 'Mr. Bilal Ahmed' },
  { id: 'c4', name: 'Grade 8 - A', grade_level: 8, section: 'A', monthly_fee: 12500, teacher_name: 'Mrs. Nadia Farooq' },
  { id: 'c5', name: 'Grade 9 - Computer Science', grade_level: 9, section: 'Computer', monthly_fee: 13500, teacher_name: 'Mr. Tariq Mahmood' },
  { id: 'c6', name: 'Grade 9 - Biology', grade_level: 9, section: 'Biology', monthly_fee: 13500, teacher_name: 'Ms. Hina Javed' },
  { id: 'c7', name: 'Grade 10 - Science', grade_level: 10, section: 'Science', monthly_fee: 14500, teacher_name: 'Mr. Usman Raza' },
  { id: 'c8', name: 'Grade 11 - Pre-Engineering / ICS', grade_level: 11, section: 'HSSC-I', monthly_fee: 16500, teacher_name: 'Prof. Kamran Siddiqui' },
  { id: 'c9', name: 'Grade 12 - Pre-Engineering / ICS', grade_level: 12, section: 'HSSC-II', monthly_fee: 17500, teacher_name: 'Prof. Zahid Mehmood' },
];

export const PUBLIC_EVENTS: SchoolEvent[] = [
  {
    id: 'e1',
    title: 'Admissions Open for Academic Year 2026–2027',
    description: 'Registration forms and assessment dates are now live for Grades 1 through 10.',
    event_date: '2026-12-01',
    category: 'notice',
  },
  {
    id: 'e2',
    title: 'Annual Science & Robotics Exhibition',
    description: 'Students from Grades 5–10 will showcase working prototypes in the main auditorium.',
    event_date: '2026-12-12',
    category: 'event',
  },
  {
    id: 'e3',
    title: 'Winter Break Begins',
    description: 'School will remain closed for winter vacations from Dec 24 to Jan 4.',
    event_date: '2026-12-24',
    category: 'holiday',
  },
];

export const DEMO_STUDENTS: Student[] = [
  { id: 's1', roll_number: '101', full_name: 'Zainab Ali', class_id: 'c1', class_name: 'Grade 1 - A', parent_name: 'Tariq Ali', parent_whatsapp: '923001112233', is_active: true },
  { id: 's2', roll_number: '102', full_name: 'Hamza Raza', class_id: 'c1', class_name: 'Grade 1 - A', parent_name: 'Imran Raza', parent_whatsapp: '923002223344', is_active: true },
  { id: 's3', roll_number: '103', full_name: 'Fatima Noor', class_id: 'c1', class_name: 'Grade 1 - A', parent_name: 'Sajid Noor', parent_whatsapp: '923003334455', is_active: true },
  { id: 's4', roll_number: '104', full_name: 'Omar Farooq', class_id: 'c1', class_name: 'Grade 1 - A', parent_name: 'Kamran Farooq', parent_whatsapp: '923004445566', is_active: true },
];

export const DEMO_FEES: FeeRecord[] = [
  {
    id: 'f1',
    student_id: 's1',
    student_name: 'Zainab Ali',
    roll_number: '101',
    class_name: 'Grade 1 - A',
    parent_whatsapp: '923001112233',
    billing_month: '2026-11-01',
    amount_due: 8500,
    amount_paid: 8500,
    status: 'paid',
    due_date: '2026-11-10',
    receipt_number: 'REC-2026-1001',
  },
  {
    id: 'f2',
    student_id: 's2',
    student_name: 'Hamza Raza',
    roll_number: '102',
    class_name: 'Grade 1 - A',
    parent_whatsapp: '923002223344',
    billing_month: '2026-11-01',
    amount_due: 8500,
    amount_paid: 0,
    status: 'unpaid',
    due_date: '2026-11-10',
  },
  {
    id: 'f3',
    student_id: 's3',
    student_name: 'Fatima Noor',
    roll_number: '103',
    class_name: 'Grade 1 - A',
    parent_whatsapp: '923003334455',
    billing_month: '2026-11-01',
    amount_due: 8500,
    amount_paid: 4000,
    status: 'partial',
    due_date: '2026-11-10',
    receipt_number: 'REC-2026-1002',
  },
];
