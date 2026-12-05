import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  GraduationCap,
  Link2,
  Menu,
  Moon,
  PanelLeftOpen,
  SlidersHorizontal,
  Sun
} from 'lucide-react';
import { COURSES, getCourseBySlug } from './data/courses';
import { useAppRoute } from './hooks/useAppRoute';
import { useCourseProgress } from './hooks/useCourseProgress';
import { useTheme } from './hooks/useTheme';
import type { CourseData } from './types/course';
import { HomeCatalogView } from './components/home/HomeCatalogView';
import { Sidebar } from './components/layout/Sidebar';
import { ChapterView } from './components/chapter/ChapterView';
import { SimulatorLabView } from './components/simulators/SimulatorLabView';
import { UasMockupView } from './components/uas/UasMockupView';

interface CourseShellProps {
  course: CourseData;
  view: 'chapter' | 'lab' | 'uas';
  chapterId?: string;
  hash?: string;
  dark: boolean;
  onToggleTheme: () => void;
  onNavigate: (to: string, opts?: { replace?: boolean }) => void;
}

const CourseShell: React.FC<CourseShellProps> = ({
  course,
  view,
  chapterId,
  hash,
  dark,
  onToggleTheme,
  onNavigate
}) => {
  const { progress, toggleUnderstood, saveEssayDraft, saveAttempt, resetProgress } = useCourseProgress(course.id);

  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [copiedCurrent, setCopiedCurrent] = useState<boolean>(false);

  const totalSections = useMemo(
    () => course.chapters.reduce((acc, ch) => acc + ch.sections.length, 0),
    [course.chapters]
  );

  const matchedChapterIndex = chapterId
    ? course.chapters.findIndex((c) => c.id === chapterId)
    : -1;
  const activeChapterIndex = matchedChapterIndex >= 0 ? matchedChapterIndex : 0;
  const activeChapter = course.chapters[activeChapterIndex];
  const prevChapter = activeChapterIndex > 0 ? course.chapters[activeChapterIndex - 1] : undefined;
  const nextChapter =
    activeChapterIndex < course.chapters.length - 1 ? course.chapters[activeChapterIndex + 1] : undefined;

  // Dynamic document title per route
  useEffect(() => {
    if (view === 'uas') {
      document.title = `Latihan & Simulasi UAS — ${course.code} ${course.name}`;
    } else if (view === 'lab') {
      document.title = `Lab Simulator — ${course.code} ${course.name}`;
    } else {
      document.title = `Bab ${activeChapter.number}: ${activeChapter.shortTitle} — Catatan ${course.code}`;
    }
  }, [view, activeChapter, course]);

  // Smooth scroll to section hash on chapter view
  useEffect(() => {
    if (view !== 'chapter' || !hash) return;
    const timer = setTimeout(() => {
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [view, activeChapter.id, hash]);

  const handleSelectChapter = (targetChapterId: string) => {
    onNavigate(`/${course.slug}/catatan/${targetChapterId}`);
  };

  const handleOpenLab = (targetChapterId?: string) => {
    const ch = targetChapterId ?? activeChapter.id;
    onNavigate(`/${course.slug}/simulator/${ch}`);
  };

  const handleOpenUas = () => {
    onNavigate(`/${course.slug}/latihan`);
  };

  const handleJumpToSection = (targetChapterId: string, sectionId: string) => {
    onNavigate(`/${course.slug}/catatan/${targetChapterId}#${sectionId}`);
  };

  const handleCopyActiveLink = () => {
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setCopiedCurrent(true);
      setTimeout(() => setCopiedCurrent(false), 1600);
    });
  };

  return (
    <div
      data-course-theme={course.accentTheme ?? 'teal'}
      className="flex min-h-screen bg-paper text-ink dark:bg-canvas-dark dark:text-ink-dark"
    >
      {/* Sidebar */}
      {desktopSidebarOpen && (
        <Sidebar
          course={course}
          activeView={view}
          activeChapterId={activeChapter.id}
          understoodSections={progress.understoodSections}
          totalSections={totalSections}
          dark={dark}
          mobileOpen={mobileMenuOpen}
          onGoHome={() => onNavigate('/')}
          onSelectChapter={handleSelectChapter}
          onSelectLab={() => handleOpenLab(activeChapter.id)}
          onSelectUas={handleOpenUas}
          onToggleTheme={onToggleTheme}
          onResetProgress={resetProgress}
          onCollapseDesktop={() => setDesktopSidebarOpen(false)}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile drawer when desktop sidebar collapsed */}
      {!desktopSidebarOpen && mobileMenuOpen && (
        <Sidebar
          course={course}
          activeView={view}
          activeChapterId={activeChapter.id}
          understoodSections={progress.understoodSections}
          totalSections={totalSections}
          dark={dark}
          mobileOpen={mobileMenuOpen}
          onGoHome={() => onNavigate('/')}
          onSelectChapter={handleSelectChapter}
          onSelectLab={() => handleOpenLab(activeChapter.id)}
          onSelectUas={handleOpenUas}
          onToggleTheme={onToggleTheme}
          onResetProgress={resetProgress}
          onCollapseDesktop={() => setDesktopSidebarOpen(false)}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-border-light bg-paper/95 px-3 py-2.5 backdrop-blur-xs sm:px-4 dark:border-border-dark dark:bg-canvas-dark/95">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka daftar bab"
              className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border-light bg-surface p-1.5 text-ink lg:hidden dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark"
            >
              <Menu className="h-4 w-4" />
            </button>

            {!desktopSidebarOpen && (
              <button
                type="button"
                onClick={() => setDesktopSidebarOpen(true)}
                aria-label="Tampilkan sidebar"
                className="hidden shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border-light bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-paper-subtle lg:inline-flex dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
              >
                <PanelLeftOpen className="h-4 w-4 text-brand-700 dark:text-brand-400" />
                <span>Daftar Bab</span>
              </button>
            )}

            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-ink dark:text-ink-dark">
                {course.code} · {course.name}
              </div>
              <div className="hidden truncate font-mono text-[10.5px] text-ink-muted sm:block dark:text-ink-dark-muted">
                {course.semesterInfo}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleCopyActiveLink}
              title="Salin link halaman ini"
              aria-label="Salin link halaman ini"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-light bg-surface px-2 py-1.5 text-xs font-medium text-ink transition-colors duration-150 hover:bg-paper-subtle sm:px-2.5 dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
            >
              {copiedCurrent ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="hidden md:inline">Disalin</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5 text-brand-700 dark:text-brand-400" />
                  <span className="hidden md:inline">Salin Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (view === 'lab') {
                  handleSelectChapter(activeChapter.id);
                } else {
                  handleOpenLab(activeChapter.id);
                }
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors duration-150 sm:px-2.5 ${
                view === 'lab'
                  ? 'border-brand-600 bg-accent text-white dark:border-brand-400 dark:bg-brand-400 dark:text-zinc-950'
                  : 'border-border-light bg-surface text-ink hover:bg-paper-subtle dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{view === 'lab' ? 'Materi Bab' : 'Lab Simulator'}</span>
              <span className="sm:hidden">Lab</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (view === 'uas') {
                  handleSelectChapter(activeChapter.id);
                } else {
                  handleOpenUas();
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-300 bg-brand-50 px-2 py-1.5 text-xs font-semibold text-brand-900 transition-colors duration-150 hover:bg-brand-100 sm:px-2.5 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-200 dark:hover:bg-brand-900/60"
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{view === 'uas' ? 'Kembali ke Materi' : 'Mockup UAS'}</span>
              <span className="sm:hidden">{view === 'uas' ? 'Materi' : 'UAS'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Ganti mode terang/gelap"
              className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-border-light bg-surface p-1.5 text-ink hover:bg-paper-subtle dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
            >
              {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-brand-700" />}
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1">
          {view === 'chapter' && (
            <ChapterView
              chapter={activeChapter}
              prevChapter={prevChapter}
              nextChapter={nextChapter}
              courseCodeBadge={course.codeBlockDefaultBadge}
              understoodSections={progress.understoodSections}
              onToggleUnderstood={toggleUnderstood}
              onSelectChapter={handleSelectChapter}
              onOpenUas={handleOpenUas}
            />
          )}

          {view === 'lab' && (
            <SimulatorLabView
              course={course}
              selectedChapterId={activeChapter.id}
              onSelectChapterId={(id) => onNavigate(`/${course.slug}/simulator/${id}`)}
              onOpenChapter={handleSelectChapter}
            />
          )}

          {view === 'uas' && (
            <UasMockupView
              course={course}
              essayDrafts={progress.essayDrafts}
              lastAttempt={progress.lastAttempt}
              onSaveEssayDraft={saveEssayDraft}
              onSaveAttempt={saveAttempt}
              onJumpToSection={handleJumpToSection}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  const { route, navigate } = useAppRoute();
  const { dark, toggleTheme } = useTheme();
  const course = route.page === 'course' ? getCourseBySlug(route.courseSlug) : undefined;

  useEffect(() => {
    if (route.page === 'home') {
      document.title = 'Katalog Catatan & Latihan Informatika';
    } else if (!course) {
      document.title = 'Mata Kuliah Tidak Ditemukan';
    }
  }, [route.page, course]);

  if (route.page === 'home') {
    return (
      <HomeCatalogView
        courses={COURSES}
        dark={dark}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />
    );
  }

  if (!course) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper p-4 text-ink dark:bg-canvas-dark dark:text-ink-dark">
        <div className="w-full max-w-md space-y-4 rounded-2xl border border-border-light bg-surface p-6 text-center shadow-xs dark:border-border-dark dark:bg-surface-dark">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ink dark:text-ink-dark">
            Mata Kuliah Tidak Ditemukan
          </h1>
          <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">
            Kode URL <code className="rounded bg-paper-subtle px-1.5 py-0.5 font-mono text-xs dark:bg-surface-dark-subtle">/{route.courseSlug}</code> belum terdaftar di katalog mata kuliah saat ini.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-accent-bright dark:bg-teal-500 dark:text-zinc-950"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Katalog Mata Kuliah</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <CourseShell
      course={course}
      view={route.view}
      chapterId={route.chapterId}
      hash={route.hash}
      dark={dark}
      onToggleTheme={toggleTheme}
      onNavigate={navigate}
    />
  );
};

export default App;
