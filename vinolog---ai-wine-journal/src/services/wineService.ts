/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Wine, WineLog } from '../types';

const STORAGE_KEYS = {
  WINES: 'vinolog_wines',
  LOGS: 'vinolog_logs'
};

// Helper to get from local storage
function getStorageData<T>(key: string): T[] {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

// Helper to save to local storage
function saveStorageData<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
}

export async function findOrCreateWine(wineData: Partial<Wine>): Promise<string> {
  const wines = getStorageData<Wine>(STORAGE_KEYS.WINES);
  
  // Check if wine exists by name (simplified deduplication)
  const existingIndex = wines.findIndex(w => w.name === wineData.name);
  if (existingIndex !== -1) {
    return wines[existingIndex].id;
  }

  // Create new wine entry
  const newWine: Wine = {
    ...wineData,
    id: Math.random().toString(36).substring(2, 9),
  } as Wine;

  wines.push(newWine);
  saveStorageData(STORAGE_KEYS.WINES, wines);
  return newWine.id;
}

export async function addLog(userId: string, wineId: string, photoUrl: string, stickerUrl: string): Promise<string> {
  const logs = getStorageData<WineLog>(STORAGE_KEYS.LOGS);
  
  // Count previous instances of this wine (ignoring userId for local storage)
  const repeatCount = logs.filter(l => l.wineId === wineId).length + 1;

  const newLog: WineLog = {
    id: Math.random().toString(36).substring(2, 9),
    userId: 'guest',
    wineId,
    date: new Date().toISOString(),
    photoUrl,
    stickerUrl,
    repeatCount
  };

  logs.push(newLog);
  saveStorageData(STORAGE_KEYS.LOGS, logs);
  return newLog.id;
}

export async function getUserLogs(_userId: string): Promise<WineLog[]> {
  const logs = getStorageData<WineLog>(STORAGE_KEYS.LOGS);
  // Sort by date desc
  return logs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getWine(wineId: string): Promise<Wine | null> {
  const wines = getStorageData<Wine>(STORAGE_KEYS.WINES);
  return wines.find(w => w.id === wineId) || null;
}
