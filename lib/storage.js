// lib/storage.js
const STORAGE_KEY = 'form_kha_cases';

export function loadCases() {
  if (typeof window === 'undefined') return { cases: [], currentCase: null };
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : { cases: [], currentCase: null };
  } catch (error) {
    console.error('Error loading cases:', error);
    return { cases: [], currentCase: null };
  }
}

export function saveCases(state) {
  if (typeof window === 'undefined') return;
  
  try {
    // Don't save full base64 images to localStorage - too large
    const toSave = {
      ...state,
      cases: state.cases.map(c => ({
        ...c,
        pages: c.pages.map(p => ({
          ...p,
          base64: p.thumbnail || p.base64?.substring(0, 1000) // Keep small thumbnails only
        }))
      }))
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (error) {
    console.error('Error saving cases:', error);
  }
}

export function clearStorage() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}