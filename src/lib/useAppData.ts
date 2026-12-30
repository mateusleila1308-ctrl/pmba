"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { User } from "@supabase/supabase-js";
import { AppData, DayRecord, DEFAULT_APP_DATA, ErrorEntry } from "@/types";
import { addDays } from "./schedule";
import { isSupabaseConfigured, supabase } from "./supabase";

const STORAGE_KEY = "pm-ba-estudos-v1";

export type SyncStatus = "offline" | "idle" | "syncing" | "saved" | "error";

export function useAppData() {
  const [data, setData] = useState<AppData>(DEFAULT_APP_DATA);
  const [loaded, setLoaded] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    isSupabaseConfigured ? "idle" : "offline"
  );
  const skipNextRemoteSave = useRef(false);
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load initial data from localStorage only when Supabase is not configured
  useEffect(() => {
    if (isSupabaseConfigured) {
      setLoaded(true);
      return;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AppData>;
        setData({
          days: parsed.days ?? {},
          weeks: parsed.weeks ?? {},
          errors: Array.isArray(parsed.errors) ? parsed.errors : [],
        });
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setLoaded(true);
    }
  }, []);

  // Listen to Supabase auth changes
  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data: sessionData }) => {
      setUser(sessionData.session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      setAuthLoading(false);
      if (!nextUser) {
        skipNextRemoteSave.current = true;
        setData(DEFAULT_APP_DATA);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Load remote data when user logs in (strictly isolated per user_id)
  useEffect(() => {
    if (!supabase || !user || !loaded) return;

    let cancelled = false;
    setSyncStatus("syncing");
    const userStorageKey = `${STORAGE_KEY}-${user.id}`;

    (async () => {
      try {
        const { data: row, error } = await supabase
          .from("user_study_data")
          .select("data")
          .eq("user_id", user.id)
          .maybeSingle();

        if (error) throw error;

        if (!cancelled && row?.data) {
          const remote = row.data as Partial<AppData>;
          const normalized: AppData = {
            days: remote.days ?? {},
            weeks: remote.weeks ?? {},
            errors: Array.isArray(remote.errors) ? remote.errors : [],
          };
          skipNextRemoteSave.current = true;
          setData(normalized);
          try {
            localStorage.setItem(userStorageKey, JSON.stringify(normalized));
          } catch {
            // ignore storage quota errors
          }
        } else if (!cancelled) {
          // First login for this user: start clean and create empty cloud row
          skipNextRemoteSave.current = true;
          setData(DEFAULT_APP_DATA);
          await supabase.from("user_study_data").upsert({
            user_id: user.id,
            data: DEFAULT_APP_DATA,
            updated_at: new Date().toISOString(),
          });
        }
        if (!cancelled) setSyncStatus("saved");
      } catch {
        if (!cancelled) setSyncStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, loaded]);

  // Persist locally (scoped per user) and debounce sync to Supabase
  useEffect(() => {
    if (!loaded) return;
    if (isSupabaseConfigured && !user) return;

    const storageKey = user ? `${STORAGE_KEY}-${user.id}` : STORAGE_KEY;
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      // ignore storage quota errors
    }

    if (!supabase || !user) return;
    if (skipNextRemoteSave.current) {
      skipNextRemoteSave.current = false;
      return;
    }

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSyncStatus("syncing");
    saveTimerRef.current = setTimeout(async () => {
      try {
        const { error } = await supabase!.from("user_study_data").upsert({
          user_id: user.id,
          data,
          updated_at: new Date().toISOString(),
        });
        setSyncStatus(error ? "error" : "saved");
      } catch {
        setSyncStatus("error");
      }
    }, 600);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [data, loaded, user]);

  const getDayRecord = useCallback(
    (isoDate: string): DayRecord => {
      return (
        data.days[isoDate] ?? {
          completedTaskIds: [],
          tiredMode: false,
          tiredTaskDone: false,
        }
      );
    },
    [data.days]
  );

  const toggleTask = useCallback((isoDate: string, taskId: string) => {
    setData((prev) => {
      const current = prev.days[isoDate] ?? {
        completedTaskIds: [],
        tiredMode: false,
        tiredTaskDone: false,
      };
      const exists = current.completedTaskIds.includes(taskId);
      const completedTaskIds = exists
        ? current.completedTaskIds.filter((id) => id !== taskId)
        : [...current.completedTaskIds, taskId];
      return {
        ...prev,
        days: {
          ...prev.days,
          [isoDate]: { ...current, completedTaskIds },
        },
      };
    });
  }, []);

  const toggleTiredMode = useCallback((isoDate: string) => {
    setData((prev) => {
      const current = prev.days[isoDate] ?? {
        completedTaskIds: [],
        tiredMode: false,
        tiredTaskDone: false,
      };
      return {
        ...prev,
        days: {
          ...prev.days,
          [isoDate]: { ...current, tiredMode: !current.tiredMode },
        },
      };
    });
  }, []);

  const toggleTiredTask = useCallback((isoDate: string) => {
    setData((prev) => {
      const current = prev.days[isoDate] ?? {
        completedTaskIds: [],
        tiredMode: true,
        tiredTaskDone: false,
      };
      return {
        ...prev,
        days: {
          ...prev.days,
          [isoDate]: { ...current, tiredTaskDone: !current.tiredTaskDone },
        },
      };
    });
  }, []);

  const toggleWeekCompleted = useCallback((week: number) => {
    setData((prev) => {
      const current = prev.weeks[week] ?? { completed: false, accuracy: null };
      return {
        ...prev,
        weeks: {
          ...prev.weeks,
          [week]: { ...current, completed: !current.completed },
        },
      };
    });
  }, []);

  const setWeekAccuracy = useCallback((week: number, accuracy: number | null) => {
    setData((prev) => {
      const current = prev.weeks[week] ?? { completed: false, accuracy: null };
      return {
        ...prev,
        weeks: {
          ...prev.weeks,
          [week]: { ...current, accuracy },
        },
      };
    });
  }, []);

  const addError = useCallback(
    (entry: { subject: string; topic: string; description: string; date: string }) => {
      const newEntry: ErrorEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        subject: entry.subject,
        topic: entry.topic.trim(),
        description: entry.description.trim(),
        date: entry.date,
        reviewD1Date: addDays(entry.date, 1),
        reviewD7Date: addDays(entry.date, 7),
        reviewD1Done: false,
        reviewD7Done: false,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        errors: [newEntry, ...prev.errors],
      }));
    },
    []
  );

  const markErrorReview = useCallback((id: string, type: "d1" | "d7", done: boolean) => {
    setData((prev) => ({
      ...prev,
      errors: prev.errors.map((err) => {
        if (err.id !== id) return err;
        return type === "d1"
          ? { ...err, reviewD1Done: done }
          : { ...err, reviewD7Done: done };
      }),
    }));
  }, []);

  const deleteError = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      errors: prev.errors.filter((err) => err.id !== id),
    }));
  }, []);

  const importData = useCallback((incoming: AppData) => {
    setData({
      days: incoming.days ?? {},
      weeks: incoming.weeks ?? {},
      errors: Array.isArray(incoming.errors) ? incoming.errors : [],
    });
  }, []);

  const calculateStreak = useCallback(
    (referenceIsoDate: string): number => {
      let streak = 0;
      let cursor = referenceIsoDate;

      for (let i = 0; i < 120; i++) {
        const rec = data.days[cursor];
        const studied =
          rec &&
          ((rec.tiredMode && rec.tiredTaskDone) || rec.completedTaskIds.length > 0);
        if (studied) {
          streak++;
          cursor = addDays(cursor, -1);
        } else {
          break;
        }
      }
      return streak;
    },
    [data.days]
  );

  return {
    data,
    loaded,
    user,
    authLoading,
    syncStatus,
    getDayRecord,
    toggleTask,
    toggleTiredMode,
    toggleTiredTask,
    toggleWeekCompleted,
    setWeekAccuracy,
    addError,
    markErrorReview,
    deleteError,
    importData,
    calculateStreak,
  };
}
