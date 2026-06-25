import { useState, useEffect, useCallback } from 'react';
import type { ProjectSettings } from '../types';
import { loadSettings, saveSettings } from '../utils/storage';

export function useSettings() {
  const [settings, setSettings] = useState<ProjectSettings>({
    title: 'Our Family Memories',
    outroText: 'Made with love',
    titleFontSize: 64,
    outroFontSize: 48,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings().then((loaded) => {
      setSettings(loaded);
      setLoading(false);
    });
  }, []);

  const updateSettings = useCallback(async (updates: Partial<ProjectSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };
      saveSettings(next);
      return next;
    });
  }, []);

  return { settings, loading, updateSettings };
}
