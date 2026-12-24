import { useState, useEffect, useRef, useCallback } from "react";
import { readJSON, writeJSON, workshopKey } from "./localStore";

const DEBOUNCE_MS = 500;

/**
 * useState whose value is saved in the browser and restored after a reload.
 *   const [value, setValue, { status }] = useWorkshopField("final", "advOutput", null);
 * status: "idle" | "saving" | "saved" | "error" (storage full or blocked)
 */
export function useWorkshopField(workshop, field, defaultValue) {
  const key = workshopKey(workshop, field);
  const [value, setValue] = useState(() => readJSON(key, defaultValue));
  const [status, setStatus] = useState("idle");
  const latest = useRef({ key, value });
  const timer = useRef(null);
  latest.current = { key, value };

  const flush = useCallback(() => {
    if (!timer.current) return;
    clearTimeout(timer.current);
    timer.current = null;
    return writeJSON(latest.current.key, latest.current.value);
  }, []);

  const setAndSave = useCallback((next) => {
    setValue(next);
    setStatus("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(flush() ? "saved" : "error"), DEBOUNCE_MS);
  }, [flush]);

  // Save anything still pending when the page closes or the panel unmounts.
  useEffect(() => {
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [flush]);

  return [value, setAndSave, { status }];
}
