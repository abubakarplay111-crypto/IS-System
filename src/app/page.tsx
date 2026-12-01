'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  CreditCard,
  GraduationCap,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { AdmissionForm } from '@/components/AdmissionForm';
import {
  AnimatedCounter,
  FadeInUp,
  HoverCard,
  ScrollReveal,
} from '@/components/MotionPrimitives';
import { PUBLIC_CLASSES, PUBLIC_EVENTS, SCHOOL_INFO } from '@/lib/mock-data';

type FeeTab = 'all' | 'primary' | 'matric' | 'college';

const FEE_TABS: { id: FeeTab; label: string }[] = [
  { id: 'all', label: 'All Grades (1–12)' },
  { id: 'primary', label: 'Primary (1–5)' },
  { id: 'matric', label: 'Middle & Matric (8–10)' },
  { id: 'college', label: 'College (11–12)' },
];

export default function PublicPortalPage() {
  const [scrolled, setScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState<FeeTab>('all');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const filteredClasses = PUBLIC_CLASSES.filter((c) => {
    if (activeTab === 'primary') return c.grade_level <= 5;
    if (activeTab === 'matric') return c.grade_level >= 8 && c.grade_level <= 10;
    if (activeTab === 'college') return c.grade_level >= 11;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sticky Glass Navbar */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-md'
            : 'border-b border-white/10 bg-[#05070E]/90 text-white backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                scrolled
                  ? 'border-slate-200 bg-slate-900 text-white'
                  : 'border-white/15 bg-white/10 text-emerald-400'
              }`}
            >
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight sm:text-base">
                {SCHOOL_INFO.name}
              </p>
              <p
                className={`hidden text-[11px] sm:block ${
                  scrolled ? 'text-slate-500' : 'text-slate-400'
                }`}
              >
                {SCHOOL_INFO.tagline}
              </p>
            </div>
          </div>

          <nav
            className={`hidden items-center gap-6 text-sm font-medium md:flex ${
              scrolled ? 'text-slate-600' : 'text-slate-300'
            }`}
          >
            <a href="#admissions" className="transition hover:text-emerald-500">
              Admissions
            </a>
            <a href="#fees" className="transition hover:text-emerald-500">
              Fee Structure
            </a>
            <a href="#events" className="transition hover:text-emerald-500">
              Events &amp; Notices
            </a>
            <a href="#contact" className="transition hover:text-emerald-500">
              Contact
            </a>
          </nav>

          <motion.div whileTap={{ scale: 0.97 }}>
            <Link
              href="/login"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                scrolled
                  ? 'bg-slate-900 text-white hover:bg-slate-800'
                  : 'border border-white/15 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Staff Portal
            </Link>
          </motion.div>
        </div>
      </header>

      {/* Flagship Obsidian Hero */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#05070E] text-white">
        {/* Dot Grid & Radial Spotlight */}
        <div className="bg-dot-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -top-32 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-[120px]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
          {/* Left Column */}
          <div className="space-y-6 lg:col-span-7">
            <FadeInUp delay={0.05}>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                Admissions {SCHOOL_INFO.admissionsOpen ? 'Open' : 'Closed'} •{' '}
                {SCHOOL_INFO.academicYear}
              </span>
            </FadeInUp>

            <FadeInUp delay={0.12}>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Smart Campus for{' '}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                  Modern Learning
                </span>
              </h1>
            </FadeInUp>

            <FadeInUp delay={0.2}>
              <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {SCHOOL_INFO.mission}
              </p>
            </FadeInUp>

            <FadeInUp delay={0.28}>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <motion.a
                  whileTap={{ scale: 0.97 }}
                  href="#admissions"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
                >
                  Apply for Admission
                  <ArrowRight className="h-4 w-4" />
                </motion.a>
                <motion.a
                  whileTap={{ scale: 0.97 }}
                  href="#fees"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 backdrop-blur-sm transition hover:bg-white/10"
                >
                  View Fee Structure
                </motion.a>
              </div>
            </FadeInUp>
          </div>

          {/* Right Column: Floating Live Campus Preview Card Stack */}
          <div className="relative lg:col-span-5">
            <FadeInUp delay={0.22}>
              <div className="space-y-3.5">
                {/* Live Attendance Pill */}
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="ml-auto flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 backdrop-blur-md"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span>96.4% Present Today • Grades 1–12</span>
                </motion.div>

                {/* WhatsApp Alert Preview Card */}
                <motion.div
                  whileHover={{ y: -3 }}
                  className="rounded-2xl border border-white/10 bg-[#0B1120]/90 p-4 shadow-2xl backdrop-blur-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                        <MessageSquare className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white">WhatsApp Cloud API</p>
                        <p className="text-[11px] text-slate-400">Instant Parent Alert</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      Delivered
                    </span>
                  </div>
                  <p className="mt-3 rounded-xl border border-white/5 bg-white/5 p-3 text-xs leading-relaxed text-slate-300">
                    “Attendance Alert: <strong className="text-white">Ahmed Ali</strong> (Grade 9 -
                    Computer) was marked <span className="text-rose-400">Absent</span> today at
                    8:15 AM.”
                  </p>
                </motion.div>

                {/* Monthly Fee Status Mini-Card */}
                <motion.div
                  whileHover={{ y: -3 }}
                  className="rounded-2xl border border-white/10 bg-[#0B1120]/90 p-4 shadow-2xl backdrop-blur-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400">
                        <CreditCard className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white">Monthly Fee Status</p>
                        <p className="text-[11px] text-slate-400">November 2026 Cycle</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Paid
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Collection Progress</span>
                      <span className="font-semibold text-white">92%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" />
                    </div>
                  </div>
                </motion.div>
              </div>
            </FadeInUp>
          </div>
        </div>
      </section>

      {/* Bento Grid Stats */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ScrollReveal delay={0.05}>
              <HoverCard className="group rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 transition hover:border-emerald-500/40 hover:bg-white hover:shadow-md">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-500">
                  Academic Scope
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  Grades 1–<AnimatedCounter target={12} />
                </p>
              </HoverCard>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <HoverCard className="group rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 transition hover:border-cyan-500/40 hover:bg-white hover:shadow-md">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600">
                  <Sparkles className="h-5 w-5" />
                </div>
                <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-500">
                  Grade 9 Streams
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  Computer / Bio
                </p>
              </HoverCard>
            </ScrollReveal>

            <ScrollReveal delay={0.15}>
              <HoverCard className="group rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 transition hover:border-emerald-500/40 hover:bg-white hover:shadow-md">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                  <Bell className="h-5 w-5" />
                </div>
                <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-500">
                  Daily Attendance
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-emerald-700">
                  <AnimatedCounter target={96.4} decimals={1} suffix="%" />
                </p>
              </HoverCard>
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
              <HoverCard className="group rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 transition hover:border-indigo-500/40 hover:bg-white hover:shadow-md">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
                  <Users className="h-5 w-5" />
                </div>
                <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-500">
                  Parent Connect
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  100% Automated
                </p>
              </HoverCard>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-20 px-4 py-14 sm:px-6">
        {/* Admissions Hub */}
        <ScrollReveal>
          <section id="admissions" className="grid gap-8 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                <BookOpen className="h-4 w-4" />
                Admissions Hub
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Online Admission Inquiry
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                We welcome applications for Grades 1–12. Submit your inquiry online and our
                admissions team will schedule an assessment and campus tour.
              </p>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-900">Eligibility Criteria</h3>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-600">
                  <li>• Grade 1: Minimum age 6 years by March 31.</li>
                  <li>• Grades 2–12: Previous school/college report card &amp; entry assessment.</li>
                  <li>• Grade 9: Choice of Computer Science or Biology stream.</li>
                  <li>• Verified parent WhatsApp number required for attendance &amp; fee alerts.</li>
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
              <AdmissionForm admissionsOpen={SCHOOL_INFO.admissionsOpen} />
            </div>
          </section>
        </ScrollReveal>

        {/* Transparent Fee Structure with Animated Tabs */}
        <ScrollReveal>
          <section id="fees" className="space-y-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Transparent Fee Structure
                </h2>
                <p className="text-sm text-slate-600">
                  Monthly tuition fees by grade for Academic Year {SCHOOL_INFO.academicYear}.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
                {FEE_TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="fee-tab-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-lg bg-slate-900"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="max-h-[420px] overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 text-xs font-semibold uppercase tracking-wider text-slate-600 backdrop-blur">
                    <tr>
                      <th className="px-5 py-3.5">Class / Grade</th>
                      <th className="px-5 py-3.5">Section / Stream</th>
                      <th className="px-5 py-3.5">Class Teacher</th>
                      <th className="px-5 py-3.5 text-right">Monthly Tuition (PKR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredClasses.map((cls, idx) => (
                      <tr
                        key={cls.id}
                        className={`transition hover:bg-emerald-50/40 ${
                          idx % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'
                        }`}
                      >
                        <td className="px-5 py-3.5 font-semibold text-slate-900">{cls.name}</td>
                        <td className="px-5 py-3.5 text-slate-600">{cls.section}</td>
                        <td className="px-5 py-3.5 text-slate-600">{cls.teacher_name}</td>
                        <td className="px-5 py-3.5 text-right font-bold text-slate-900">
                          Rs. {cls.monthly_fee.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* Events & Notice Board */}
        <ScrollReveal>
          <section id="events" className="space-y-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
              <Calendar className="h-4 w-4" />
              Events &amp; Notice Board
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Upcoming Events &amp; Announcements
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              {PUBLIC_EVENTS.map((ev) => (
                <HoverCard
                  key={ev.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-500/40 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          ev.category === 'notice'
                            ? 'bg-amber-100 text-amber-800'
                            : ev.category === 'holiday'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {ev.category}
                      </span>
                      <span className="text-xs font-medium text-slate-500">{ev.event_date}</span>
                    </div>
                    <h3 className="mt-3 font-semibold text-slate-900">{ev.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {ev.description}
                    </p>
                  </div>
                </HoverCard>
              ))}
            </div>
          </section>
        </ScrollReveal>
      </main>

      {/* Footer / Contact */}
      <footer id="contact" className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-slate-600 sm:grid-cols-3 sm:px-6">
          <div>
            <p className="font-bold text-slate-900">{SCHOOL_INFO.name}</p>
            <p className="mt-1 text-xs text-slate-500">{SCHOOL_INFO.tagline}</p>
          </div>
          <div className="space-y-1.5 text-xs">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-slate-400" />
              {SCHOOL_INFO.address}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-slate-400" />
              {SCHOOL_INFO.phone}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-slate-400" />
              {SCHOOL_INFO.email}
            </p>
          </div>
          <div className="flex items-end sm:justify-end">
            <p className="text-xs text-slate-400">
              © 2026 {SCHOOL_INFO.name}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
