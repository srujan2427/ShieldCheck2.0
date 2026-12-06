/**
 * Local Storage Utility Functions
 * ================================
 * Manages scan history in browser LocalStorage.
 * (Impure I/O layer: the pure logic lives in historyUtils.js)
 * 
 * SECURITY: Never stores actual passwords or sensitive credentials.
 * Only stores scan metadata, scores, and results.
 */

import { sanitizeChecksForStorage } from './passwordUtils.js';
import { computeStatistics } from './historyUtils.js';

const STORAGE_KEY = 'shieldcheck_scan_history';
const MAX_HISTORY = 100;
const MAX_SUBJECT_LENGTH = 300;

/**
 * Generate a unique ID for each scan entry
 */
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
};

/**
 * Get all scans from LocalStorage
 */
const getAllScans = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    const parsed = data ? JSON.parse(data) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Error reading scan history:', e);
    return [];
  }
};

/**
 * Save scans array to LocalStorage
 */
const saveAllScans = (scans) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scans));
  } catch (e) {
    console.error('Error saving scan history:', e);
  }
};

/**
 * Save a new scan to history
 * IMPORTANT: Password scans must NEVER store the actual password
 */
export const saveScan = (scan) => {
  const scans = getAllScans();
  
  const entry = {
    id: generateId(),
    type: scan.type, // 'password' or 'url'
    date: new Date().toISOString(),
    score: scan.score,
    result: scan.result, // strength label or risk level
    details: scan.details || {},
    // For password scans: store metadata only, NEVER the password
    // For URL scans: store the URL since it's the subject of analysis
    subject: scan.type === 'url' ? String(scan.subject || '').slice(0, MAX_SUBJECT_LENGTH) : '••••••••',
    // Password checks are sanitised so no fragment of the password is persisted
    checks: scan.type === 'password'
      ? sanitizeChecksForStorage(scan.checks || [])
      : (scan.checks || []),
    recommendations: scan.recommendations || [],
    entropy: scan.entropy || null,
    crackTime: scan.crackTime || null,
    triggeredRules: scan.triggeredRules || [],
    // Compact record of every rule evaluated (id, name, weight, outcome)
    evaluatedRules: (scan.evaluatedRules || []).map(({ id, name, weight, triggered }) => ({ id, name, weight, triggered }))
  };

  scans.unshift(entry); // Add to beginning (most recent first)
  
  // Keep only the most recent scans
  if (scans.length > MAX_HISTORY) {
    scans.splice(MAX_HISTORY);
  }

  saveAllScans(scans);
  return entry;
};

/**
 * Get scans, optionally filtered by type
 */
export const getScans = (filterType = null) => {
  const scans = getAllScans();
  if (!filterType || filterType === 'all') return scans;
  return scans.filter(scan => scan.type === filterType);
};

/**
 * Delete a single scan by ID
 */
export const deleteScan = (id) => {
  const scans = getAllScans();
  const filtered = scans.filter(scan => scan.id !== id);
  saveAllScans(filtered);
  return filtered;
};

/**
 * Clear all scan history
 */
export const clearAllScans = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (e) {
    console.error('Error clearing scan history:', e);
    return false;
  }
};

/**
 * Get a single scan by ID (or null)
 */
export const getScanById = (id) => getAllScans().find(scan => scan.id === id) || null;

/**
 * Get statistics computed from actual scan data
 * (delegates to the pure `computeStatistics` function)
 */
export const getStatistics = () => computeStatistics(getAllScans());
