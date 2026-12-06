import { useCallback, useEffect, useState } from 'react';
import { getScans, saveScan, deleteScan, clearAllScans } from '../utils/storageUtils.js';

/**
 * React hook wrapping the LocalStorage history so components re-render
 * whenever scans are added or removed (also across browser tabs).
 */
const useScanHistory = () => {
  const [scans, setScans] = useState(() => getScans());

  const refresh = useCallback(() => setScans(getScans()), []);

  useEffect(() => {
    const onStorage = (e) => { if (e.key === null || e.key === 'shieldcheck_scan_history') refresh(); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [refresh]);

  const addScan = useCallback((scan) => {
    const entry = saveScan(scan);
    refresh();
    return entry;
  }, [refresh]);

  const removeScan = useCallback((id) => { deleteScan(id); refresh(); }, [refresh]);
  const clearScans = useCallback(() => { clearAllScans(); refresh(); }, [refresh]);

  return { scans, addScan, removeScan, clearScans, refresh };
};

export default useScanHistory;
