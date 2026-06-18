'use client';

import { useState, useEffect, useCallback } from 'react';
import { loadProgress, saveProgress } from './supabase';

const STORAGE_KEYS = [
  'associate_questions',
  'associate_stats',
  'associate_wrong',
  'professional_questions',
  'professional_stats',
  'professional_wrong',
  'practical_completed',
  'associate_topic_progress',
  'professional_topic_progress',
  'practical_topic_progress'
];

export function useProgress() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState(null);

  useEffect(() => {
    async function loadFromSupabase() {
      const cloudData = await loadProgress();

      if (cloudData) {
        STORAGE_KEYS.forEach(key => {
          if (cloudData[key] !== undefined) {
            localStorage.setItem(key, JSON.stringify(cloudData[key]));
          }
        });
        setLastSynced(new Date());
      }

      setIsLoaded(true);
    }

    loadFromSupabase();
  }, []);

  const syncToCloud = useCallback(async () => {
    if (isSyncing) return;

    setIsSyncing(true);

    const progressData = {};
    STORAGE_KEYS.forEach(key => {
      const value = localStorage.getItem(key);
      if (value) {
        try {
          progressData[key] = JSON.parse(value);
        } catch {
          progressData[key] = value;
        }
      }
    });

    const success = await saveProgress(progressData);

    if (success) {
      setLastSynced(new Date());
    }

    setIsSyncing(false);
    return success;
  }, [isSyncing]);

  return { isLoaded, isSyncing, lastSynced, syncToCloud };
}

export function useAutoSync() {
  const { syncToCloud } = useProgress();

  const triggerSync = useCallback(() => {
    setTimeout(() => {
      syncToCloud();
    }, 1000);
  }, [syncToCloud]);

  return triggerSync;
}
