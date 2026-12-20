import { useEffect, useRef } from "react";

export const useClickAway = <T extends HTMLElement>(callback: () => void) => {
  const ref = useRef<T | null>(null);
  const callbackRef = useRef(callback);

  // Keep callback ref up to date without re-registering listener
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        callbackRef.current();
      }
    };

    document.addEventListener("mousedown", handleClick);

    return () => {
      document.removeEventListener("mousedown", handleClick);
    };
  }, []); // Only register once

  return ref;
};
