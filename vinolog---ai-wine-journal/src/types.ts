/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum WineCategory {
  RED = 'red',
  WHITE = 'white',
  SPARKLING = 'sparkling',
  ROSE = 'rose',
  DESSERT = 'dessert'
}

export interface Wine {
  id: string;
  name: string;
  grapes: string;
  origin: string;
  region: string;
  year?: string;
  description: string;
  stickerUrl: string;
  category: WineCategory;
}

export interface WineLog {
  id: string;
  userId: string;
  wineId: string;
  date: string; // ISO string date
  photoUrl: string;
  stickerUrl: string;
  notes?: string;
  repeatCount: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
}

export interface AnalysisResult {
  name: string;
  grapes: string;
  origin: string;
  region: string;
  year: string;
  category: WineCategory;
  description: string;
}
