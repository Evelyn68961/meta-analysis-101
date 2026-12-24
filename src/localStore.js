// Everything a learner does is saved in their own browser (localStorage).
// There is no account and no server: clearing the browser, or using another
// device, starts from empty.

const PROGRESS_KEY = "ma101_progress";
const NOTE_PREFIX = "course_notes::guest::"; // same key signed-out visitors already had
const NOTE_OPEN_PREFIX = "course_notes_open::";
const WORKSHOP_PREFIX = "workshop:anon:"; // same key signed-out visitors already had
const PROJECT_KEYS = ["ma_project_midterm", "ma_project_final"];

const WIN_RESULTS = ["collected", "hatched", "rescued", "saved", "unlocked", "escaped"];

export const ALL_DINOS = [0, 1, 2, 3, 4, 5, 6];

export function readJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // storage full or blocked
  }
}

// ── Game progress: one best result per course + dinosaur ──

export function getProgress() {
  const all = readJSON(PROGRESS_KEY, {});
  return all && typeof all === "object" ? Object.values(all) : [];
}

export function saveProgress(row) {
  const stored = readJSON(PROGRESS_KEY, {});
  const all = stored && typeof stored === "object" ? stored : {};
  const key = `${row.course}:${row.dino_index}`;
  const old = all[key];
  const rank = (r) => (WIN_RESULTS.includes(r.result) ? 1000 : 0) + (r.score || 0);
  if (old && rank(old) > rank(row)) return; // a loss or a lower score never replaces a better one
  all[key] = { ...row, completed_at: new Date().toISOString() };
  writeJSON(PROGRESS_KEY, all);
}

// ── Course notes ──

export const getNote = (courseId) => readJSON(NOTE_PREFIX + courseId);
export const saveNote = (courseId, content) =>
  writeJSON(NOTE_PREFIX + courseId, { content, updated_at: new Date().toISOString() });

export function getAllNotes() {
  return [0, 1, 2, 3, 4, 5]
    .map((id) => ({ course_id: id, ...(getNote(id) || {}) }))
    .filter((n) => n.content && n.content.trim());
}

// ── Workshop projects (planning + analysis) ──
// Older versions used sessionStorage, so fall back to it once.
export function getProject(key) {
  const saved = readJSON(key);
  if (saved) return saved;
  try {
    return JSON.parse(sessionStorage.getItem(key));
  } catch {
    return null;
  }
}

// ── Workshop panel fields ──

export const workshopKey = (workshop, field) => `${WORKSHOP_PREFIX}${workshop}:${field}`;

function removeByPrefix(prefixes) {
  try {
    Object.keys(localStorage)
      .filter((k) => prefixes.some((p) => k.startsWith(p)))
      .forEach((k) => localStorage.removeItem(k));
  } catch {}
}

export const resetWorkshop = (workshop) => removeByPrefix([`${WORKSHOP_PREFIX}${workshop}:`]);

// Wipes all of the learner's work on this browser (the language choice stays).
// Also removes copies and the login token left by older versions that had sign-in.
export function clearAllRecords() {
  removeByPrefix([PROGRESS_KEY, "course_notes::", NOTE_OPEN_PREFIX, "workshop:", "sb-", ...PROJECT_KEYS]);
  try {
    PROJECT_KEYS.forEach((k) => sessionStorage.removeItem(k));
  } catch {}
}
