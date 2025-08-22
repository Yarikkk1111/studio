
'use client';

import type { Inspection } from './types';

const STORAGE_KEY = 'carplusaudit_inspections';

// Function to get all inspections from localStorage
export const getInspections = (): Inspection[] => {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const storedData = window.localStorage.getItem(STORAGE_KEY);
    if (storedData) {
      return JSON.parse(storedData) as Inspection[];
    } else {
      // If no data, initialize with empty array
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
      return [];
    }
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
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(newInspections));
  } catch (error) {
    console.error('Error saving to localStorage', error);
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
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(newInspections));
  } catch (error) {
    console.error('Error deleting from localStorage', error);
  }
};
