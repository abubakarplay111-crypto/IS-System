-- ============================================================================
-- School Management System & Public Portal - PostgreSQL Schema (Supabase)
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. User Roles Enum
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('super_admin', 'clerk', 'teacher');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 2. Profiles / Staff Users (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'teacher',
  phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Classes
CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE, -- e.g., "Grade 1 - A", "Grade 10 - Science"
  grade_level INTEGER NOT NULL,
  section TEXT NOT NULL DEFAULT 'A',
  teacher_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  monthly_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  academic_year TEXT NOT NULL DEFAULT '2026-2027',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Students
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  roll_number TEXT NOT NULL,
  full_name TEXT NOT NULL,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE RESTRICT,
  parent_name TEXT NOT NULL,
  -- Strict E.164 format without '+' (e.g., 923001234567) for Meta WhatsApp Cloud API
  parent_whatsapp TEXT NOT NULL CHECK (parent_whatsapp ~ '^[1-9][0-9]{7,14}$'),
  admission_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(class_id, roll_number)
);

-- 5. Daily Attendance
DO $$ BEGIN
  CREATE TYPE attendance_status AS ENUM ('present', 'absent', 'late', 'leave');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  status attendance_status NOT NULL,
  remarks TEXT,
  marked_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(student_id, date)
);

-- 6. Fees & Dues
DO $$ BEGIN
  CREATE TYPE fee_status AS ENUM ('paid', 'unpaid', 'partial');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS public.fees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  billing_month DATE NOT NULL, -- First day of the billing month, e.g. 2026-11-01
  amount_due NUMERIC(10, 2) NOT NULL,
  amount_paid NUMERIC(10, 2) NOT NULL DEFAULT 0,
  status fee_status NOT NULL DEFAULT 'unpaid',
  due_date DATE NOT NULL,
  paid_at TIMESTAMPTZ,
  receipt_number TEXT UNIQUE,
  updated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(student_id, billing_month)
);

-- 7. Homework & Exam Schedules (Teacher Sub-Admin)
CREATE TABLE IF NOT EXISTS public.class_updates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('homework', 'exam', 'remark')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  due_date DATE,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Public Portal: Events & Notice Board
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  event_date DATE NOT NULL,
  category TEXT NOT NULL DEFAULT 'event' CHECK (category IN ('event', 'notice', 'holiday')),
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Public Portal: Admission Inquiries
CREATE TABLE IF NOT EXISTS public.admission_inquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_name TEXT NOT NULL,
  parent_name TEXT NOT NULL,
  parent_phone TEXT NOT NULL,
  target_grade TEXT NOT NULL,
  previous_school TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. School Settings (Admissions Open/Closed, etc.)
CREATE TABLE IF NOT EXISTS public.school_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Activity Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. WhatsApp Notification Logs
CREATE TABLE IF NOT EXISTS public.whatsapp_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipient_phone TEXT NOT NULL,
  template_name TEXT NOT NULL,
  student_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
  status TEXT NOT NULL CHECK (status IN ('sent', 'failed', 'queued')),
  provider_message_id TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admission_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's role
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS user_role AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Public read access for events, classes (fee table), and school_settings
CREATE POLICY "Public can view published events" ON public.events
  FOR SELECT USING (is_published = true);

CREATE POLICY "Public can view classes fee structure" ON public.classes
  FOR SELECT USING (true);

CREATE POLICY "Public can view school settings" ON public.school_settings
  FOR SELECT USING (true);

CREATE POLICY "Public can submit admission inquiries" ON public.admission_inquiries
  FOR INSERT WITH CHECK (true);

-- Super Admin full access on all tables
CREATE POLICY "Super Admin full access on users" ON public.users
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "Super Admin full access on classes" ON public.classes
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "Super Admin full access on students" ON public.students
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "Super Admin full access on attendance" ON public.attendance
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "Super Admin full access on fees" ON public.fees
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "Super Admin full access on class_updates" ON public.class_updates
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "Super Admin full access on events" ON public.events
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "Super Admin full access on admission_inquiries" ON public.admission_inquiries
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "Super Admin full access on school_settings" ON public.school_settings
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "Super Admin read audit_logs" ON public.audit_logs
  FOR SELECT USING (public.current_user_role() = 'super_admin');

CREATE POLICY "Super Admin read whatsapp_logs" ON public.whatsapp_logs
  FOR SELECT USING (public.current_user_role() = 'super_admin');

-- Clerk policies: Read students, full CRUD on fees
CREATE POLICY "Clerk can read students" ON public.students
  FOR SELECT USING (public.current_user_role() = 'clerk');

CREATE POLICY "Clerk can manage fees" ON public.fees
  FOR ALL USING (public.current_user_role() = 'clerk');

-- Teacher policies: Read students in assigned classes, manage attendance & updates for assigned classes
CREATE POLICY "Teacher can read assigned students" ON public.students
  FOR SELECT USING (
    public.current_user_role() = 'teacher' AND
    class_id IN (SELECT id FROM public.classes WHERE teacher_id = auth.uid())
  );

CREATE POLICY "Teacher can manage assigned attendance" ON public.attendance
  FOR ALL USING (
    public.current_user_role() = 'teacher' AND
    class_id IN (SELECT id FROM public.classes WHERE teacher_id = auth.uid())
  );

CREATE POLICY "Teacher can manage assigned class_updates" ON public.class_updates
  FOR ALL USING (
    public.current_user_role() = 'teacher' AND
    class_id IN (SELECT id FROM public.classes WHERE teacher_id = auth.uid())
  );
