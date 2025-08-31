
'use client';

import type { Inspection } from './types';
import LZString from 'lz-string';

const STORAGE_KEY = 'carplusaudit_inspections';

// Function to get all inspections from localStorage
export const getInspections = (): Inspection[] => {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const compressedData = window.localStorage.getItem(STORAGE_KEY);
    if (compressedData) {
      const decompressedData = LZString.decompressFromUTF16(compressedData);
      if (decompressedData) {
        return JSON.parse(decompressedData) as Inspection[];
      }
    }
    // If no data or decompression fails, initialize with empty array
    window.localStorage.setItem(STORAGE_KEY, LZString.compressToUTF16(JSON.stringify([])));
    return [];
  } catch (error) {
    console.error('Error reading from localStorage', error);
    return [];
  }
};

// Function to get a single inspection by its ID
export const getInspectionById = (id: string): Inspection | undefined => {
  const inspections = getInspections();
  return inspections.find(inspection => inspection.id === id);
};

// Function to save a new inspection
export const saveInspection = (inspection: Inspection): void => {
  if (typeof window === 'undefined') {
    return;
  }
  const inspections = getInspections();
  const newInspections = [...inspections, inspection];
  try {
    const compressedData = LZString.compressToUTF16(JSON.stringify(newInspections));
    window.localStorage.setItem(STORAGE_KEY, compressedData);
  } catch (error) {
    console.error('Error saving to localStorage', error);
    if (error instanceof Error && error.name === 'QuotaExceededError') {
        alert('Не удалось сохранить отчет: недостаточно места в хранилище браузера. Попробуйте удалить старые отчеты.');
    }
  }
};

// Function to delete an inspection by its ID
export const deleteInspection = (id: string): void => {
  if (typeof window === 'undefined') {
    return;
  }
  const inspections = getInspections();
  const newInspections = inspections.filter(inspection => inspection.id !== id);
  try {
    const compressedData = LZString.compressToUTF16(JSON.stringify(newInspections));
    window.localStorage.setItem(STORAGE_KEY, compressedData);
  } catch (error) {
    console.error('Error deleting from localStorage', error);
  }
};
