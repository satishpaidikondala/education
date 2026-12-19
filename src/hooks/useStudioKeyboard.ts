'use client';

import { useEffect, useRef } from 'react';

interface UseStudioKeyboardOptions {
  enabled?: boolean;
  onClose: () => void;
}

/**
 * Binds Escape to close full-viewport studio overlays without interrupting
 * active multi-line editing inside CodeMirror or textarea inputs.
 */
export function useStudioKeyboard({ enabled = true, onClose }: UseStudioKeyboardOptions) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('.cm-editor') || target?.tagName === 'TEXTAREA') {
        return;
      }
      onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}
