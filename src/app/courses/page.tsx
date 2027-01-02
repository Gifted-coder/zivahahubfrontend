'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlignLeft,
  Award,
  Bold,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Copy,
  FileText,
  GraduationCap,
  Heading,
  Italic,
  Link2,
  List,
  ListOrdered,
  Play,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { API_BASE, apiFetch, formatMoney, getAuthToken, resolveAssetUrl } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface LessonDef {
  id: string;
  title: string;
  videoUrl: string;
  text: string;
  duration: string;
  fileName?: string;
  fileUrl?: string;
  freePreview: boolean;
}

interface ModuleDef {
  id: string;
  title: string;
  lessons: LessonDef[];
}

interface CourseProduct {
  id: string;
  title: string;
  slug: string;
  format: string;
  priceNgn: number;
  salesCount: number;
  status: string;
  description: string;
  metadata?: Record<string, any> | null;
}

const NGN_RATE: Record<string, number> = { NGN: 1, USD: 1550, GHS: 105, KES: 12 };

function newLesson(title = 'Untitled lesson'): LessonDef {
  return {
    id: `lsn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    title,
    videoUrl: '',
    text: '',
    duration: '5 min',
    freePreview: false,
  };
}

export default function CoursesStudioPage() {
  const { currency, notify } = useApp();
  const [courses, setCourses] = useState<CourseProduct[]>([]);
  const [storeHandle, setStoreHandle] = useState('');
  const [loading, setLoading] = useState(true);

  // Builder state
  const [mode, setMode] = useState<'home' | 'builder'>('home');
  const [step, setStep] = useState<'about' | 'lessons' | 'price'>('about');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [courseName, setCourseName] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);

  const [modules, setModules] = useState<ModuleDef[]>([]);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [showCompletionPanel, setShowCompletionPanel] = useState(false);
  const [enableCertificate, setEnableCertificate] = useState(true);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const [accessMode, setAccessMode] = useState<'paid' | 'free' | 'draft'>('paid');
  const [priceAmount, setPriceAmount] = useState('15000');
  const [priceCurrency, setPriceCurrency] = useState('NGN');
  const [publishing, setPublishing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [prodRes, setRes] = await Promise.all([
        apiFetch<{ items: CourseProduct[] }>('/products'),
        apiFetch<{ storeSlug?: string }>('/workspace/settings').catch(() => ({ storeSlug: '' })),
      ]);
      const onlyCourses = (prodRes.items || []).filter(
        (p) => p.format === 'Courses' || p.format === 'Hosted Course',
      );
      setCourses(onlyCourses);
      setStoreHandle((setRes.storeSlug || '').split('/').pop() || '');
    } catch {
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startNewCourse = () => {
    setEditingId(null);
    setCourseName('');
    setShortDesc('');
    setCoverUrl(null);
    setModules([]);
    setActiveLessonId(null);
    setShowCompletionPanel(false);
    setEnableCertificate(true);
    setAccessMode('paid');
    setPriceAmount('15000');
    setPriceCurrency('NGN');
    setStep('about');
    setMode('builder');
  };

  const openCourseEditor = (c: CourseProduct) => {
    const meta = (c.metadata || {}) as Record<string, any>;
    const savedModules: ModuleDef[] = Array.isArray(meta.modules)
      ? meta.modules
      : Array.isArray(meta.lessons)
      ? [{ id: 'mod_1', title: 'Module 1', lessons: meta.lessons }]
      : [];
    setEditingId(c.id);
    setCourseName(c.title);
    setShortDesc(c.description || '');
    setCoverUrl(meta.coverUrl || null);
    setModules(savedModules);
    setActiveLessonId(savedModules[0]?.lessons?.[0]?.id || null);
    setShowCompletionPanel(false);
    setEnableCertificate(meta.enableCertificate !== false);
    setAccessMode(c.status === 'draft' ? 'draft' : c.priceNgn <= 0 ? 'free' : 'paid');
    setPriceAmount(String(c.priceNgn || 0));
    setPriceCurrency(meta.listingCurrency || 'NGN');
    setStep('about');
    setMode('builder');
  };

  const uploadFile = async (file: File, kind: 'cover' | 'file') => {
    const fd = new FormData();
    fd.append('file', file);
    const token = getAuthToken();
    const res = await fetch(`${API_BASE}/products/upload?kind=${kind}`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: fd,
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.message || 'Upload failed');
    return json;
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const json = await uploadFile(file, 'cover');
      setCoverUrl(json.coverUrl || null);
      notify('Course cover uploaded');
    } catch {
      notify('Cover upload failed');
    } finally {
      setUploadingCover(false);
    }
  };

  const startFirstWrittenLesson = () => {
    const first = newLesson('Untitled lesson');
    setModules([{ id: 'mod_1', title: 'Module 1', lessons: [first] }]);
    setActiveLessonId(first.id);
    setShowCompletionPanel(false);
  };

  const handleBulkVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingMedia(true);
    try {
      const createdLessons: LessonDef[] = [];
      for (const file of files) {
        const uploaded = await uploadFile(file, 'file');
        const cleanTitle = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
        createdLessons.push({
          ...newLesson(cleanTitle || 'Video lesson'),
          videoUrl: uploaded.bunnyPath || uploaded.storedName || '',
          fileName: uploaded.fileName,
        });
      }
      setModules((prev) => {
        if (prev.length === 0) {
          return [{ id: 'mod_1', title: 'Module 1', lessons: createdLessons }];
        }
        return prev.map((m, idx) =>
          idx === 0 ? { ...m, lessons: [...m.lessons, ...createdLessons] } : m,
        );
      });
      if (createdLessons[0]) {
        setActiveLessonId(createdLessons[0].id);
        setShowCompletionPanel(false);
      }
      notify(`Added ${createdLessons.length} video lesson(s)!`);
    } catch {
      notify('Video upload failed (max 50MB per file — or paste a YouTube/Vimeo/Loom link)');
    } finally {
      setUploadingMedia(false);
    }
  };

  const activeLesson = modules
    .flatMap((m) => m.lessons)
    .find((l) => l.id === activeLessonId) || null;

  const updateActiveLesson = (patch: Partial<LessonDef>) => {
    if (!activeLessonId) return;
    setModules((prev) =>
      prev.map((m) => ({
        ...m,
        lessons: m.lessons.map((l) => (l.id === activeLessonId ? { ...l, ...patch } : l)),
      })),
    );
  };

  const addLessonToModule = (moduleId: string) => {
    const l = newLesson('Untitled lesson');
    setModules((prev) =>
      prev.map((m) => (m.id === moduleId ? { ...m, lessons: [...m.lessons, l] } : m)),
    );
    setActiveLessonId(l.id);
    setShowCompletionPanel(false);
  };

  const addNewModule = () => {
    const idx = modules.length + 1;
    const l = newLesson('Untitled lesson');
    setModules((prev) => [...prev, { id: `mod_${Date.now()}`, title: `Module ${idx}`, lessons: [l] }]);
    setActiveLessonId(l.id);
    setShowCompletionPanel(false);
  };

  const handlePublish = async () => {
    const finalTitle = courseName.trim() || 'Untitled course';
    const priceNgn =
      accessMode === 'paid'
        ? Math.round((Number(priceAmount) || 0) * (NGN_RATE[priceCurrency] || 1))
        : 0;

    const flatLessons = modules.flatMap((m) =>
      m.lessons.map((l) => ({
        id: l.id,
        title: l.title,
        duration: l.duration || '5 min',
        summary: l.text || `${m.title} — ${l.title}`,
        videoUrl: l.videoUrl,
        freePreview: l.freePreview,
      })),
    );

    setPublishing(true);
    try {
      const payload = {
        title: finalTitle,
        format: 'Courses',
        category: 'Courses',
        group: 'Courses',
        priceNgn,
        deliveryType: 'Hosted Course',
        description: shortDesc.trim() || `${flatLessons.length} structured lessons included.`,
        status: accessMode === 'draft' ? 'draft' : 'active',
        metadata: {
          listingCurrency: priceCurrency,
          ...(accessMode === 'free' ? { isFree: true } : {}),
          ...(coverUrl ? { coverUrl } : {}),
          enableCertificate,
          modules,
          lessons: flatLessons,
          videoUrl: flatLessons.find((l) => l.videoUrl)?.videoUrl || null,
        },
      };

      if (editingId) {
        await apiFetch(`/products/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        notify(`Saved "${finalTitle}"!`);
      } else {
        await apiFetch('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify(`Published "${finalTitle}" to your ZivanaHub storefront!`);
      }
      await load();
      setMode('home');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not publish course');
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    await apiFetch(`/products/${id}`, { method: 'DELETE' });
    notify('Course deleted');
    load();
  };

  /* ==================== 3-STEP COURSE BUILDER ==================== */
  if (mode === 'builder') {
    return (
      <div className="space-y-6 w-full">
        {/* Top Navigation Bar matching screenshots 2-5 */}
        <div className="rounded-2xl bg-white border border-[#E7E4DA] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMode('home')}
              className="p-1.5 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold text-[#16191D]">
              {courseName.trim() || 'Create course'}
            </span>
          </div>

          {/* Center 3-Step Switcher: About | Lessons | Price */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F3EE] text-xs font-semibold">
            {(
              [
                { id: 'about', label: 'About' },
                { id: 'lessons', label: 'Lessons' },
                { id: 'price', label: 'Price' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                  step === s.id
                    ? 'bg-white text-[#16191D] shadow-2xs'
                    : 'text-[#64686F] hover:text-[#16191D]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={publishing}
            onClick={handlePublish}
            className="px-5 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {publishing ? 'Publishing...' : 'Publish'}
          </button>
        </div>

        {/* STEP 1: ABOUT */}
        {step === 'about' && (
          <div className="max-w-xl mx-auto py-6 space-y-5">
            <h2 className="text-xl font-extrabold text-[#16191D]">About the course</h2>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Course name
              </label>
              <input
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="e.g. Bread at Home"
                autoFocus
                className="w-full h-11 px-4 rounded-xl bg-white border border-[#001F3F] text-sm text-[#16191D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Short description <span className="font-normal text-[#8C9098]">(optional)</span>
              </label>
              <textarea
                rows={4}
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                placeholder="What people will be able to do by the end"
                className="w-full p-3.5 rounded-xl bg-white border border-[#E7E4DA] text-sm text-[#16191D] focus:outline-none focus:border-[#001F3F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Cover <span className="font-normal text-[#8C9098]">(optional)</span>
              </label>
              <label className="flex items-center gap-3.5 p-4 rounded-xl bg-white border border-dashed border-[#D4D0C4] hover:border-[#001F3F] cursor-pointer transition">
                {coverUrl ? (
                  <img
                    src={resolveAssetUrl(coverUrl) || ''}
                    alt="Cover"
                    className="h-14 w-24 rounded-lg object-cover shrink-0"
                  />
                ) : (
                  <span className="h-10 w-10 rounded-full bg-[#F4F3EE] text-[#4B4F56] flex items-center justify-center shrink-0">
                    <Upload className="h-4 w-4" />
                  </span>
                )}
                <div>
                  <p className="text-xs font-semibold text-[#16191D]">
                    {uploadingCover ? 'Uploading cover...' : coverUrl ? 'Change cover' : 'Add a cover'}
                  </p>
                  <p className="text-[11px] text-[#64686F]">A wide picture works best</p>
                </div>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleCoverUpload}
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={() => setStep('lessons')}
              className="px-4 py-2.5 rounded-xl bg-white border border-[#E7E4DA] hover:border-[#001F3F] text-xs font-semibold text-[#16191D] cursor-pointer"
            >
              Add your first lesson
            </button>
          </div>
        )}

        {/* STEP 2: LESSONS */}
        {step === 'lessons' &&
          (modules.length === 0 ? (
            /* Empty Lessons Upload Box (Screenshot 3) */
            <div className="max-w-xl mx-auto py-8 space-y-5">
              <h2 className="text-xl font-extrabold text-[#16191D]">Add your lessons</h2>

              <label className="block rounded-2xl bg-white border border-dashed border-[#D4D0C4] hover:border-[#001F3F] py-16 px-6 text-center space-y-2.5 cursor-pointer transition">
                <span className="mx-auto h-11 w-11 rounded-full bg-[#F4F3EE] text-[#4B4F56] flex items-center justify-center">
                  <Upload className="h-5 w-5" />
                </span>
                <p className="text-sm font-bold text-[#16191D]">
                  {uploadingMedia ? 'Uploading videos...' : 'Upload your videos'}
                </p>
                <p className="text-xs text-[#64686F]">
                  One or several. Each becomes a lesson, and you can change the order next.
                </p>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  multiple
                  onChange={handleBulkVideoUpload}
                  className="hidden"
                />
              </label>

              <div className="flex items-center gap-3 text-xs text-[#64686F]">
                <span>No video yet?</span>
                <button
                  type="button"
                  onClick={startFirstWrittenLesson}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E7E4DA] hover:border-[#001F3F] font-semibold text-[#16191D] cursor-pointer"
                >
                  <AlignLeft className="h-3.5 w-3.5" />
                  Write a lesson
                </button>
              </div>
            </div>
          ) : (
            /* Full Module & Lesson Editor (Screenshot 4) */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Module Tree */}
              <div className="lg:col-span-3 rounded-2xl bg-white border border-[#E7E4DA] p-4 space-y-4">
                {modules.map((mod) => (
                  <div key={mod.id} className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#16191D]">
                      <ChevronDown className="h-3.5 w-3.5 text-[#64686F]" />
                      <input
                        value={mod.title}
                        onChange={(e) =>
                          setModules((prev) =>
                            prev.map((m) => (m.id === mod.id ? { ...m, title: e.target.value } : m)),
                          )
                        }
                        className="bg-transparent focus:outline-none flex-1"
                      />
                    </div>
                    <div className="space-y-1 pl-2">
                      {mod.lessons.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => {
                            setActiveLessonId(l.id);
                            setShowCompletionPanel(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 cursor-pointer transition ${
                            !showCompletionPanel && activeLessonId === l.id
                              ? 'bg-[#F2F0EA] text-[#16191D] font-semibold'
                              : 'text-[#64686F] hover:bg-[#FAF9F6]'
                          }`}
                        >
                          <AlignLeft className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{l.title || 'Untitled lesson'}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => addLessonToModule(mod.id)}
                        className="w-full text-left px-3 py-1.5 text-xs font-semibold text-[#64686F] hover:text-[#16191D] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add lesson
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addNewModule}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E7E4DA] hover:bg-[#FAF9F6] text-xs font-semibold text-[#16191D] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add module
                </button>

                <div className="pt-3 border-t border-[#F0EDE5]">
                  <button
                    type="button"
                    onClick={() => setShowCompletionPanel(true)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer ${
                      showCompletionPanel
                        ? 'bg-[#EDF2F8] text-[#001F3F]'
                        : 'text-[#4B4F56] hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <Award className="h-4 w-4" />
                    When someone finishes
                  </button>
                </div>
              </div>

              {/* Right Lesson / Completion Editor */}
              <div className="lg:col-span-9 rounded-2xl bg-white border border-[#E7E4DA] p-6">
                {showCompletionPanel ? (
                  <div className="max-w-lg space-y-4">
                    <h3 className="text-lg font-bold text-[#16191D]">When someone finishes</h3>
                    <p className="text-xs text-[#64686F]">
                      Automatically reward students who complete all lessons in your course.
                    </p>
                    <div className="rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] p-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-bold text-[#16191D]">
                          Automated PDF Certificate &amp; Quiz
                        </p>
                        <p className="text-xs text-[#64686F] mt-0.5">
                          Students unlock a printable ZivanaHub certificate in their course player.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={enableCertificate}
                        onChange={(e) => setEnableCertificate(e.target.checked)}
                        className="accent-[#001F3F] h-4 w-4 cursor-pointer"
                      />
                    </div>
                  </div>
                ) : activeLesson ? (
                  <div className="max-w-2xl space-y-5">
                    <h3 className="text-lg font-bold text-[#16191D]">Lesson</h3>

                    <div>
                      <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                        Title
                      </label>
                      <input
                        value={activeLesson.title}
                        onChange={(e) => updateActiveLesson({ title: e.target.value })}
                        placeholder="e.g. Start with one problem"
                        className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#001F3F] text-sm text-[#16191D] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-2.5">
                      <label className="block text-xs font-semibold text-[#16191D]">
                        Video <span className="font-normal text-[#8C9098]">(optional)</span>
                      </label>
                      <label className="flex items-center gap-3 p-4 rounded-xl bg-[#FAF9F6] border border-dashed border-[#D4D0C4] hover:border-[#001F3F] cursor-pointer">
                        <Upload className="h-4 w-4 text-[#64686F]" />
                        <div>
                          <p className="text-xs font-semibold text-[#16191D]">
                            {uploadingMedia ? 'Uploading...' : 'Upload a video'}
                          </p>
                          <p className="text-[11px] text-[#64686F]">MP4 or WebM</p>
                        </div>
                        <input
                          type="file"
                          accept="video/mp4,video/webm"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setUploadingMedia(true);
                            try {
                              const up = await uploadFile(file, 'file');
                              updateActiveLesson({
                                videoUrl: up.bunnyPath || up.storedName || '',
                                fileName: up.fileName,
                              });
                              notify('Lesson video uploaded');
                            } catch {
                              notify('Video upload failed');
                            } finally {
                              setUploadingMedia(false);
                            }
                          }}
                          className="hidden"
                        />
                      </label>

                      <div className="relative">
                        <Link2 className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          value={activeLesson.videoUrl}
                          onChange={(e) => updateActiveLesson({ videoUrl: e.target.value })}
                          placeholder="Or paste a YouTube, Vimeo or Loom link"
                          className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-white border border-[#E7E4DA] text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#16191D]">
                        Text <span className="font-normal text-[#8C9098]">(optional)</span>
                      </label>
                      <div className="rounded-xl border border-[#E7E4DA] overflow-hidden">
                        <div className="px-3 py-2 bg-[#FAF9F6] border-b border-[#F0EDE5] flex items-center gap-1.5 text-[#4B4F56]">
                          <button
                            type="button"
                            onClick={() => updateActiveLesson({ text: `${activeLesson.text}\n## Heading\n` })}
                            className="p-1.5 rounded hover:bg-[#ECE9E0] cursor-pointer"
                          >
                            <Heading className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateActiveLesson({ text: `${activeLesson.text}**bold**` })}
                            className="p-1.5 rounded hover:bg-[#ECE9E0] cursor-pointer"
                          >
                            <Bold className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateActiveLesson({ text: `${activeLesson.text}*italic*` })}
                            className="p-1.5 rounded hover:bg-[#ECE9E0] cursor-pointer"
                          >
                            <Italic className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateActiveLesson({ text: `${activeLesson.text}\n- ` })}
                            className="p-1.5 rounded hover:bg-[#ECE9E0] cursor-pointer"
                          >
                            <List className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateActiveLesson({ text: `${activeLesson.text}\n1. ` })}
                            className="p-1.5 rounded hover:bg-[#ECE9E0] cursor-pointer"
                          >
                            <ListOrdered className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={5}
                          value={activeLesson.text}
                          onChange={(e) => updateActiveLesson({ text: e.target.value })}
                          placeholder="Notes, steps or the whole lesson in writing"
                          className="w-full p-3.5 text-sm focus:outline-none resize-y"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-[#16191D]">
                        Files to download <span className="font-normal text-[#8C9098]">(optional)</span>
                      </label>
                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E7E4DA] hover:bg-[#FAF9F6] text-xs font-semibold text-[#16191D] cursor-pointer">
                          <Plus className="h-3.5 w-3.5" />
                          Add a file
                          <input
                            type="file"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setUploadingMedia(true);
                              try {
                                const up = await uploadFile(file, 'file');
                                updateActiveLesson({
                                  fileName: up.fileName,
                                  fileUrl: up.bunnyPath || up.storedName || '',
                                });
                                notify(`Attached "${up.fileName}"`);
                              } catch {
                                notify('File upload failed');
                              } finally {
                                setUploadingMedia(false);
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                        {activeLesson.fileName && (
                          <span className="inline-flex items-center gap-1.5 text-xs text-[#147A52] font-semibold">
                            <FileText className="h-3.5 w-3.5" />
                            {activeLesson.fileName}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#F0EDE5] flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold text-[#16191D]">Free preview</p>
                        <p className="text-[11px] text-[#64686F]">
                          Anyone can open this lesson before they buy
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={activeLesson.freePreview}
                        onChange={(e) => updateActiveLesson({ freePreview: e.target.checked })}
                        className="accent-[#001F3F] h-4 w-4 cursor-pointer"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          const parentMod = modules.find((m) =>
                            m.lessons.some((l) => l.id === activeLesson.id),
                          );
                          if (parentMod) addLessonToModule(parentMod.id);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E7E4DA] hover:bg-[#FAF9F6] text-xs font-semibold text-[#16191D] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add lesson below
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ))}

        {/* STEP 3: PRICE (Screenshot 5) */}
        {step === 'price' && (
          <div className="max-w-lg mx-auto py-8 space-y-6">
            <h2 className="text-xl font-extrabold text-[#16191D]">Who gets this course?</h2>

            <div className="space-y-4">
              {/* Paid */}
              <div className="rounded-2xl bg-white border border-[#E7E4DA] p-4 space-y-3">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="accessMode"
                    checked={accessMode === 'paid'}
                    onChange={() => setAccessMode('paid')}
                    className="mt-1 accent-[#001F3F]"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#16191D]">People who buy it</p>
                    <p className="text-xs text-[#64686F]">
                      It goes on your storefront with its own page
                    </p>
                  </div>
                </label>

                {accessMode === 'paid' && (
                  <div className="pl-7 flex items-center rounded-xl border border-[#001F3F] overflow-hidden max-w-xs bg-white">
                    <input
                      type="number"
                      min={0}
                      value={priceAmount}
                      onChange={(e) => setPriceAmount(e.target.value)}
                      className="flex-1 h-10 px-3.5 font-mono text-sm focus:outline-none"
                    />
                    <select
                      value={priceCurrency}
                      onChange={(e) => setPriceCurrency(e.target.value)}
                      className="h-10 px-3 bg-[#FAF9F6] border-l border-[#E7E4DA] text-xs font-bold"
                    >
                      <option value="NGN">NGN (₦)</option>
                      <option value="USD">USD ($)</option>
                      <option value="GHS">GHS (₵)</option>
                      <option value="KES">KES (KSh)</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Free */}
              <label className="flex items-start gap-3 rounded-2xl bg-white border border-[#E7E4DA] p-4 cursor-pointer">
                <input
                  type="radio"
                  name="accessMode"
                  checked={accessMode === 'free'}
                  onChange={() => setAccessMode('free')}
                  className="mt-1 accent-[#001F3F]"
                />
                <div>
                  <p className="text-sm font-bold text-[#16191D]">Anyone, for free</p>
                  <p className="text-xs text-[#64686F]">They leave their email to start</p>
                </div>
              </label>

              {/* Draft */}
              <label className="flex items-start gap-3 rounded-2xl bg-white border border-[#E7E4DA] p-4 cursor-pointer">
                <input
                  type="radio"
                  name="accessMode"
                  checked={accessMode === 'draft'}
                  onChange={() => setAccessMode('draft')}
                  className="mt-1 accent-[#001F3F]"
                />
                <div>
                  <p className="text-sm font-bold text-[#16191D]">Nobody yet</p>
                  <p className="text-xs text-[#64686F]">Publish it now and choose later</p>
                </div>
              </label>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ==================== COURSES HOME / EMPTY STATE ==================== */
  return (
    <div className="space-y-6 w-full max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Courses
          </h1>
          <p className="text-[13.5px] text-[#475569] mt-1">
            Build structured video &amp; text courses with progress tracking, quizzes, and certificates.
          </p>
        </div>
        {courses.length > 0 && (
          <button
            type="button"
            onClick={startNewCourse}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create course
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-[#64686F]">Loading courses...</div>
      ) : courses.length === 0 ? (
        /* Hero Empty State matching Screenshot 1 */
        <div className="rounded-3xl bg-white border border-[#E7E4DA] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-[#16191D]">Teach what you know</h2>
              <p className="text-sm text-[#64686F] leading-relaxed">
                Upload one lesson and start selling today. Sell it on its own or include it in your
                community.
              </p>
            </div>
            <ul className="space-y-2.5 text-xs font-medium text-[#374151]">
              {[
                'Publish with one lesson, add the rest later',
                'Video hosting and live classes',
                'Module & lesson course builder',
                'Student progress and certificates',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#0D9488] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={startNewCourse}
              className="px-5 py-2.5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer"
            >
              Create course
            </button>
          </div>

          {/* Visual Course Preview Card */}
          <div className="rounded-2xl bg-[#F4F1EA] border border-[#E7E4DA] p-6 space-y-4">
            <div className="aspect-[16/10] rounded-2xl bg-gradient-to-br from-[#001F3F] to-[#0D9488] p-5 flex flex-col justify-between text-white relative">
              <span className="self-start px-2.5 py-1 rounded-full bg-white/15 text-[10px] font-bold">
                Module 1 · Lesson 2
              </span>
              <div className="mx-auto h-12 w-12 rounded-full bg-white text-[#001F3F] flex items-center justify-center shadow-md">
                <Play className="h-5 w-5 fill-current ml-0.5" />
              </div>
              <div>
                <p className="text-xs font-bold">Find the good light</p>
                <p className="text-[10px] text-white/75">2:14 of 6:05</p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E7E4DA] p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-semibold text-[#16191D]">
                  <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />
                  Know your camera
                </span>
                <span className="text-[#8C9098]">5 min</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-bold text-[#001F3F]">
                  <span className="h-4 w-4 rounded-full border-4 border-[#0D9488]" />
                  Find the good light
                </span>
                <span className="text-[#8C9098]">6 min</span>
              </div>
              <div className="flex items-center justify-between text-[#64686F]">
                <span className="inline-flex items-center gap-2">
                  <Circle className="h-4 w-4 text-[#CBD5E1]" />
                  Keep it steady
                </span>
                <span className="text-[#8C9098]">4 min</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((c) => {
            const meta = (c.metadata || {}) as Record<string, any>;
            const cover = resolveAssetUrl(meta.coverUrl);
            const lessonCount = Array.isArray(meta.lessons) ? meta.lessons.length : 0;
            const shareUrl = storeHandle
              ? `https://zivanahub.com/${storeHandle}/${c.slug}`
              : '';
            return (
              <div
                key={c.id}
                className="rounded-2xl bg-white border border-[#E7E4DA] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/9] bg-[#0B1628] flex items-center justify-center overflow-hidden">
                    {cover ? (
                      <img src={cover} alt={c.title} className="h-full w-full object-cover" />
                    ) : (
                      <GraduationCap className="h-8 w-8 text-white/75" />
                    )}
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#16191D] truncate">{c.title}</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EDF2F8] text-[#001F3F] capitalize">
                        {c.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#64686F]">
                      {lessonCount} lesson{lessonCount === 1 ? '' : 's'} · {c.salesCount} student
                      {c.salesCount === 1 ? '' : 's'}
                    </p>
                    <p className="text-xs font-mono font-bold text-[#001F3F] pt-1">
                      {c.priceNgn <= 0 ? 'Free' : formatMoney(c.priceNgn, currency)}
                    </p>
                  </div>
                </div>
                <div className="px-4 pb-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openCourseEditor(c)}
                    className="flex-1 h-9 rounded-xl bg-[#001F3F] text-white text-xs font-semibold cursor-pointer"
                  >
                    Edit course
                  </button>
                  {shareUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(shareUrl);
                        notify('Course link copied!');
                      }}
                      className="h-9 px-3 rounded-xl border border-[#E7E4DA] hover:bg-[#FAF9F6] text-[#16191D] cursor-pointer"
                      title="Copy course link"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteCourse(c.id)}
                    className="h-9 px-2.5 rounded-xl text-[#B91C1C] hover:bg-[#FCE8E6] cursor-pointer"
                    title="Delete course"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
