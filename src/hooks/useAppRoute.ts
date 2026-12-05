import { useCallback, useEffect, useState } from 'react';

export type AppRoute =
  | { page: 'home' }
  | {
      page: 'course';
      courseSlug: string;
      view: 'chapter' | 'lab' | 'uas';
      chapterId?: string;
      hash?: string;
    };

export function parseLocation(pathname: string, hash: string): AppRoute {
  const segments = pathname
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length === 0) {
    return { page: 'home' };
  }

  const courseSlug = decodeURIComponent(segments[0]).toLowerCase();
  const section = segments[1]?.toLowerCase();
  const third = segments[2] ? decodeURIComponent(segments[2]) : undefined;
  const cleanHash = hash.replace(/^#/, '') || undefined;

  if (section === 'latihan' || section === 'uas') {
    return {
      page: 'course',
      courseSlug,
      view: 'uas',
      hash: cleanHash
    };
  }

  if (section === 'simulator' || section === 'lab') {
    return {
      page: 'course',
      courseSlug,
      view: 'lab',
      chapterId: third,
      hash: cleanHash
    };
  }

  // Default & 'catatan' route
  return {
    page: 'course',
    courseSlug,
    view: 'chapter',
    chapterId: section === 'catatan' ? third : undefined,
    hash: cleanHash
  };
}

export function useAppRoute() {
  const [loc, setLoc] = useState<{ pathname: string; hash: string }>(() => ({
    pathname: typeof window !== 'undefined' ? window.location.pathname : '/',
    hash: typeof window !== 'undefined' ? window.location.hash : ''
  }));

  useEffect(() => {
    const handlePopState = () => {
      setLoc({
        pathname: window.location.pathname,
        hash: window.location.hash
      });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    const normalized = to.startsWith('/') ? to : `/${to}`;
    const [pathPart, hashPart] = normalized.split('#');
    const finalUrl = hashPart ? `${pathPart}#${hashPart}` : pathPart || '/';

    if (opts?.replace) {
      window.history.replaceState(null, '', finalUrl);
    } else {
      window.history.pushState(null, '', finalUrl);
    }

    setLoc({
      pathname: window.location.pathname,
      hash: window.location.hash
    });

    if (!hashPart) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const route = parseLocation(loc.pathname, loc.hash);

  return {
    route,
    pathname: loc.pathname,
    navigate
  };
}
