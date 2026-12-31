'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Award,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  Lock,
  PlayCircle,
  Printer,
  X,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface CourseLesson {
  id: string;
  title: string;
  duration: string;
  summary: string;
  unlocked?: boolean;
  unlocksAt?: string | null;
}

interface CourseData {
  reference: string;
  studentName: string;
  studentEmail: string;
  enrolledAt: string;
  courseTitle: string;
  courseDescription: string;
  studioName: string;
  instructorName: string;
  storeHandle: string;
  downloadUrl: string;
  fileName: string | null;
  videoUrl: string | null;
  dripIntervalDays?: number;
  lessons: CourseLesson[];
}

export default function CoursePlayerPage() {
  const params = useParams<{ reference: string }>();
  const reference = params?.reference || '';

  const [course, setCourse] = useState<CourseData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string>('');
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [showCertificate, setShowCertificate] = useState(false);

  useEffect(() => {
    if (!reference) return;
    apiFetch<CourseData>(`/storefront/course/${encodeURIComponent(reference)}`)
      .then((res) => {
        setCourse(res);
        if (res.lessons[0]) setActiveLessonId(res.lessons[0].id);
        const saved = window.localStorage.getItem(`zivana_progress_${reference}`);
        if (saved) setCompletedIds(JSON.parse(saved));
      })
      .catch(() => setError('Course enrollment not found for this reference.'));
  }, [reference]);

  const toggleLesson = (id: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      window.localStorage.setItem(`zivana_progress_${reference}`, JSON.stringify(next));
      return next;
    });
  };

  if (error) {
    return (
      <div className="min-h-screen bg-[#070B14] text-white flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-4">
          <h1 className="text-xl font-bold">Course Access Not Found</h1>
          <p className="text-xs text-slate-400">{error}</p>
          <Link
            href="/marketplace"
            className="inline-block px-5 py-2.5 rounded-full bg-white text-[#001F3F] text-xs font-bold"
          >
            Browse ZivanaHub Marketplace
          </Link>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[#070B14] text-slate-300 flex items-center justify-center text-xs">
        Loading your ZivanaHub Course Player...
      </div>
    );
  }

  const activeLesson =
    course.lessons.find((l) => l.id === activeLessonId) || course.lessons[0];
  const progress = course.lessons.length
    ? Math.round((completedIds.length / course.lessons.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-[#070B14] text-white flex flex-col">
      {/* Top Player Bar */}
      <header className="h-16 px-5 sm:px-8 border-b border-white/10 bg-[#0B1222] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="h-8 w-8 rounded-xl bg-[#001F3F] border border-white/15 font-extrabold text-xs flex items-center justify-center shrink-0">
            Z
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold truncate">{course.courseTitle}</p>
            <p className="text-[11px] text-slate-400 truncate">
              {course.studioName} · Enrolled as {course.studentName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2 text-xs">
            <div className="w-28 h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2A9D8F] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="font-mono font-bold text-[#7AE5D8]">{progress}%</span>
          </div>

          <button
            onClick={() => setShowCertificate(true)}
            disabled={progress < 100}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D97736] hover:bg-[#B85F24] disabled:opacity-40 text-white text-xs font-bold transition cursor-pointer"
          >
            <Award className="h-3.5 w-3.5" />
            {progress === 100 ? 'Claim E-Certificate' : 'Complete to Unlock Certificate'}
          </button>
        </div>
      </header>

      {/* Main Split: Video Stage + Curriculum Sidebar */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        <main className="lg:col-span-8 p-6 sm:p-8 space-y-6">
          {/* Video / Lesson Stage */}
          <div className="rounded-3xl bg-gradient-to-br from-[#001F3F] via-[#0A2544] to-[#0F172A] border border-white/10 aspect-video flex flex-col items-center justify-center p-8 text-center relative overflow-hidden shadow-2xl">
            <PlayCircle className="h-16 w-16 text-[#F4A261] mb-4" />
            <p className="text-xs font-mono uppercase tracking-widest text-[#7AE5D8]">
              Now Playing · {activeLesson?.duration}
            </p>
            <h1 className="mt-2 text-xl sm:text-2xl font-extrabold max-w-lg">
              {activeLesson?.title}
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-md">
              {activeLesson?.summary}
            </p>
            {course.videoUrl && (
              <a
                href={course.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#001F3F] text-xs font-bold"
              >
                Open Hosted Video / Resource <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          {/* Lesson Controls + Companion File Download */}
          <div className="rounded-2xl bg-[#0F172A] border border-white/10 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold">{activeLesson?.title}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Mark each lesson complete to unlock your verified ZivanaHub E-Certificate.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <a
                href={course.downloadUrl}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5" />
                {course.fileName || 'Download Companion Files'}
              </a>
              {activeLesson && (
                <button
                  onClick={() => toggleLesson(activeLesson.id)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#2A9D8F] hover:bg-[#21867A] text-white text-xs font-bold cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {completedIds.includes(activeLesson.id) ? 'Completed' : 'Mark Complete'}
                </button>
              )}
            </div>
          </div>
        </main>

        {/* Curriculum Sidebar */}
        <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0B1222] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Course Curriculum</h2>
            <span className="text-xs font-mono text-slate-400">
              {completedIds.length}/{course.lessons.length} done
            </span>
          </div>

          <div className="space-y-2">
            {course.lessons.map((lesson) => {
              const isCurrent = lesson.id === activeLesson?.id;
              const isDone = completedIds.includes(lesson.id);
              const isLocked = lesson.unlocked === false;
              return (
                <div
                  key={lesson.id}
                  onClick={() => {
                    if (!isLocked) setActiveLessonId(lesson.id);
                  }}
                  className={`p-3.5 rounded-2xl border flex items-start justify-between gap-3 transition ${
                    isLocked
                      ? 'bg-white/[0.02] border-white/5 opacity-60 cursor-not-allowed'
                      : isCurrent
                      ? 'bg-[#001F3F] border-[#7AE5D8]/40 cursor-pointer'
                      : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06] cursor-pointer'
                  }`}
                >
                  {isLocked ? (
                    <Lock className="h-4 w-4 text-[#F4A261] mt-0.5 shrink-0" />
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLesson(lesson.id);
                      }}
                      className="mt-0.5 shrink-0 cursor-pointer"
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 text-[#7AE5D8]" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-500" />
                      )}
                    </button>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold leading-snug">{lesson.title}</p>
                    <p className="text-[11px] font-mono text-slate-400 mt-1">
                      {isLocked && lesson.unlocksAt
                        ? `Drip · Unlocks ${lesson.unlocksAt}`
                        : lesson.duration}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Printable Verified E-Certificate Modal */}
      {showCertificate && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-[28px] bg-[#FAF8F3] text-[#001F3F] p-8 sm:p-12 border-8 border-[#001F3F] relative shadow-2xl text-center space-y-5">
            <button
              onClick={() => setShowCertificate(false)}
              className="print:hidden absolute top-4 right-4 h-9 w-9 rounded-full bg-[#001F3F]/10 hover:bg-[#001F3F]/20 flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <Award className="h-12 w-12 text-[#D97736] mx-auto" />
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D97736]">
              Certificate of Completion
            </p>
            <p className="text-xs text-[#64686F]">This certifies that</p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">{course.studentName}</h2>
            <p className="text-xs text-[#64686F]">has successfully completed</p>
            <h3 className="text-xl font-bold text-[#001F3F]">{course.courseTitle}</h3>

            <div className="pt-6 border-t border-[#E2DFD5] flex items-center justify-between text-xs text-[#4B4F56]">
              <div className="text-left">
                <p className="font-bold text-[#001F3F]">{course.instructorName}</p>
                <p>{course.studioName}</p>
              </div>
              <div className="text-right font-mono">
                <p className="font-bold text-[#001F3F]">Ref: {course.reference}</p>
                <p>Issued via ZivanaHub</p>
              </div>
            </div>

            <div className="pt-4 print:hidden">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#001F3F] text-white text-xs font-bold cursor-pointer"
              >
                <Printer className="h-4 w-4" /> Print / Save as PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
