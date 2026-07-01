'use client';


/*
 * Copyright 2026 Clancig FullstackWeb
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Hook para detectar pulsaciones largas (long press).
 * Ideal para disparar menús contextuales en dispositivos móviles.
 */
export function useLongPress(
  callback: (e: any) => void,
  { threshold = 500, onCancel = () => {} } = {}
) {
  const [isPressing, setIsPressing] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isMovedRef = useRef(false);

  const start = useCallback(
    (event: any) => {
      // Prevenir que se dispare si ya está en curso (ej: multitouch)
      if (timerRef.current) return;

      setIsPressing(true);
      isMovedRef.current = false;

      timerRef.current = setTimeout(() => {
        if (!isMovedRef.current) {
          callback(event);
        }
        timerRef.current = null;
        setIsPressing(false);
      }, threshold);
    },
    [callback, threshold]
  );

  const stop = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsPressing(false);
  }, []);

  const handleMove = useCallback(() => {
    // Si el usuario mueve el dedo significativamente durante la presión, cancelamos
    isMovedRef.current = true;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
      onCancel();
    }
    setIsPressing(false);
  }, [onCancel]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return {
    onMouseDown: start,
    onMouseUp: stop,
    onMouseLeave: stop,
    onTouchStart: start,
    onTouchEnd: stop,
    onTouchMove: handleMove,
    isPressing,
  };
}
