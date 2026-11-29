import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './useAuth';

/**
 * Clipboard copy hook with automatic clipboard clearing after configured seconds
 * for sensitive credentials.
 */
export function useClipboard() {
  const { appConfig } = useAuth();
  const [copiedId, setCopiedId] = useState(null);
  const clearTimerRef = useRef(null);
  const badgeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      if (badgeTimerRef.current) clearTimeout(badgeTimerRef.current);
    };
  }, []);

  const copyToClipboard = useCallback(
    async (text, { id = 'default', sensitive = false, label = 'Value' } = {}) => {
      if (!text) {
        toast.error(`No ${label.toLowerCase()} to copy.`);
        return false;
      }

      try {
        await navigator.clipboard.writeText(text);
        setCopiedId(id);

        if (badgeTimerRef.current) clearTimeout(badgeTimerRef.current);
        badgeTimerRef.current = setTimeout(() => setCopiedId(null), 2000);

        const clearSeconds = appConfig?.clipboardClearSeconds ?? 30;
        if (sensitive && clearSeconds > 0) {
          toast.success(`${label} copied. Clipboard clears in ${clearSeconds}s.`, { duration: 3000 });
          if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
          clearTimerRef.current = setTimeout(async () => {
            try {
              const current = await navigator.clipboard.readText().catch(() => null);
              if (current === null || current === text) {
                await navigator.clipboard.writeText('');
              }
            } catch {
              // Ignore clipboard permission errors during background wipe
            }
          }, clearSeconds * 1000);
        } else {
          toast.success(`${label} copied to clipboard.`);
        }
        return true;
      } catch {
        toast.error('Clipboard access denied by browser.');
        return false;
      }
    },
    [appConfig]
  );

  return { copyToClipboard, copiedId };
}
