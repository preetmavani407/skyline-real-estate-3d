"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { Toaster, toast } from "sonner";
import { DICTIONARIES, type Dictionary } from "@/lib/i18n";
import type { BookingRecord, Language } from "@/types/database";

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Dictionary;
  wishlistIds: number[];
  toggleWishlist: (apartmentId: number) => void;
  isWishlisted: (apartmentId: number) => boolean;
  savedProjectSlugs: string[];
  toggleProjectSave: (slug: string) => void;
  compareIds: number[];
  toggleCompare: (apartmentId: number) => void;
  clearCompare: () => void;
  recentlyViewedIds: number[];
  markViewed: (apartmentId: number) => void;
  recentSearches: string[];
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  localBookings: BookingRecord[];
  addLocalBooking: (booking: BookingRecord) => void;
  updateLocalBooking: (ref: string, patch: Partial<BookingRecord>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  lang: "skyline_lang_v1",
  wishlist: "skyline_wishlist_v1",
  projects: "skyline_saved_projects_v1",
  compare: "skyline_compare_v1",
  recent: "skyline_recent_v1",
  searches: "skyline_searches_v1",
  bookings: "skyline_bookings_v1",
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, refetchOnWindowFocus: false },
        },
      })
  );

  const [language, setLanguageState] = useState<Language>("en");
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [savedProjectSlugs, setSavedProjectSlugs] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<number[]>([1, 2, 4]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<number[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [localBookings, setLocalBookings] = useState<BookingRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setLanguageState(readStorage<Language>(STORAGE_KEYS.lang, "en"));
      setWishlistIds(readStorage<number[]>(STORAGE_KEYS.wishlist, [1, 4]));
      setSavedProjectSlugs(
        readStorage<string[]>(STORAGE_KEYS.projects, ["skyline-residency"])
      );
      setCompareIds(readStorage<number[]>(STORAGE_KEYS.compare, [1, 2, 4]));
      setRecentlyViewedIds(readStorage<number[]>(STORAGE_KEYS.recent, []));
      setRecentSearches(readStorage<string[]>(STORAGE_KEYS.searches, []));
      setLocalBookings(readStorage<BookingRecord[]>(STORAGE_KEYS.bookings, []));
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(language));
    document.documentElement.lang = language;
  }, [language, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
  }, [wishlistIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      STORAGE_KEYS.projects,
      JSON.stringify(savedProjectSlugs)
    );
  }, [savedProjectSlugs, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(compareIds));
  }, [compareIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      STORAGE_KEYS.recent,
      JSON.stringify(recentlyViewedIds)
    );
  }, [recentlyViewedIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      STORAGE_KEYS.searches,
      JSON.stringify(recentSearches)
    );
  }, [recentSearches, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      STORAGE_KEYS.bookings,
      JSON.stringify(localBookings)
    );
  }, [localBookings, hydrated]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    toast.success(
      lang === "gu"
        ? "ભાષા ગુજરાતીમાં બદલાઈ"
        : lang === "hi"
          ? "भाषा हिन्दी में बदल गई"
          : "Language switched to English"
    );
  }, []);

  const toggleWishlist = useCallback((apartmentId: number) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(apartmentId);
      toast.success(exists ? "Removed from Wishlist" : "Saved to Wishlist");
      return exists ? prev.filter((id) => id !== apartmentId) : [...prev, apartmentId];
    });
  }, []);

  const isWishlisted = useCallback(
    (apartmentId: number) => wishlistIds.includes(apartmentId),
    [wishlistIds]
  );

  const toggleProjectSave = useCallback((slug: string) => {
    setSavedProjectSlugs((prev) => {
      const exists = prev.includes(slug);
      toast.success(exists ? "Removed saved project" : "Project saved to dashboard");
      return exists ? prev.filter((s) => s !== slug) : [...prev, slug];
    });
  }, []);

  const toggleCompare = useCallback((apartmentId: number) => {
    setCompareIds((prev) => {
      if (prev.includes(apartmentId)) {
        return prev.filter((id) => id !== apartmentId);
      }
      if (prev.length >= 4) {
        toast.warning("Compare up to 4 residences side-by-side");
        return prev;
      }
      toast.success("Added to comparison tray");
      return [...prev, apartmentId];
    });
  }, []);

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const markViewed = useCallback((apartmentId: number) => {
    setRecentlyViewedIds((prev) =>
      [apartmentId, ...prev.filter((id) => id !== apartmentId)].slice(0, 8)
    );
  }, []);

  const addRecentSearch = useCallback((query: string) => {
    const clean = query.trim();
    if (clean.length < 2) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((s) => s.toLowerCase() !== clean.toLowerCase())].slice(0, 6)
    );
  }, []);

  const clearRecentSearches = useCallback(() => setRecentSearches([]), []);

  const addLocalBooking = useCallback((booking: BookingRecord) => {
    setLocalBookings((prev) => [booking, ...prev]);
  }, []);

  const updateLocalBooking = useCallback(
    (ref: string, patch: Partial<BookingRecord>) => {
      setLocalBookings((prev) =>
        prev.map((b) => (b.booking_ref === ref ? { ...b, ...patch } : b))
      );
    },
    []
  );

  const value = useMemo<AppContextValue>(
    () => ({
      language,
      setLanguage,
      t: DICTIONARIES[language],
      wishlistIds,
      toggleWishlist,
      isWishlisted,
      savedProjectSlugs,
      toggleProjectSave,
      compareIds,
      toggleCompare,
      clearCompare,
      recentlyViewedIds,
      markViewed,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
      localBookings,
      addLocalBooking,
      updateLocalBooking,
    }),
    [
      language,
      setLanguage,
      wishlistIds,
      toggleWishlist,
      isWishlisted,
      savedProjectSlugs,
      toggleProjectSave,
      compareIds,
      toggleCompare,
      clearCompare,
      recentlyViewedIds,
      markViewed,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
      localBookings,
      addLocalBooking,
      updateLocalBooking,
    ]
  );

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <AppContext.Provider value={value}>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "#0B1324",
                color: "#FFFFFF",
                border: "1px solid rgba(201,169,110,0.35)",
              },
            }}
          />
        </AppContext.Provider>
      </MotionConfig>
    </QueryClientProvider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProviders");
  return ctx;
}
