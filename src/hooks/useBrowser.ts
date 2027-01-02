import React from "react";

export function useTimeout() {
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = React.useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const schedule = React.useCallback(
    (callback: () => void, delayMs: number) => {
      clear();
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        callback();
      }, delayMs);
    },
    [clear]
  );

  React.useEffect(() => clear, [clear]);

  return { schedule, clear };
}

export function useWindowKeyDown(handler: (event: KeyboardEvent) => void) {
  const handlerRef = React.useRef(handler);

  React.useEffect(() => {
    handlerRef.current = handler;
  });

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      handlerRef.current(event);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
