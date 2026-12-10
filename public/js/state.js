const STORAGE_KEY = "sidechat-story:secret-winter-garden:v1";
const VIEW_KEY = "sidechat-story:secret-winter-garden:view";
const fairyIds = ["baker", "decorator", "wrapper"];
const symbols = ["rose", "holly", "snowflake"];
const dressIds = ["rose", "snow", "forest"];
const MAX_NAME_GRAPHEMES = 30;
const MAX_NAME_CODE_POINTS = 512;
const MAX_NAME_CODE_UNITS = 1024;
const nameSizeMessage = "お名前に含まれる文字のデータ量が多すぎます。短くして入力してください。";
const nameControlMessage = "お名前に使用できない不可視文字や制御文字が含まれています。取り除いて入力してください。";
const nameSegmenter = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : null;
// Unicode RGI tag sequences: black flag + tag "gb" + "eng", "sct", or "wls" + cancel tag.
const regionFlags = /\u{1F3F4}\u{E0067}\u{E0062}(?:\u{E0065}\u{E006E}\u{E0067}|\u{E0073}\u{E0063}\u{E0074}|\u{E0077}\u{E006C}\u{E0073})\u{E007F}/gu;
const nameControls = /[\p{Cc}\p{Bidi_Control}\p{Zl}\p{Zp}\u{E0000}-\u{E007F}]|(?![\u034F\u200C\u200D\p{Variation_Selector}])\p{Default_Ignorable_Code_Point}/u;
const visibleNameCharacter = /[^\p{White_Space}\p{Default_Ignorable_Code_Point}\p{Cf}\p{M}\u2800]/u;

function nameControlError(value) {
  if (value.length > MAX_NAME_CODE_UNITS) return nameSizeMessage;

  let codePoints = 0;
  for (const character of value) {
    codePoints += 1;
    if (codePoints > MAX_NAME_CODE_POINTS) return nameSizeMessage;
  }

  // Exclude complete regional flags from inspection without changing the name.
  return nameControls.test(value.replace(regionFlags, "")) ? nameControlMessage : "";
}

export function namePasteError(value, start, end, pasted) {
  if (value.length - (end - start) + pasted.length > MAX_NAME_CODE_UNITS) return nameSizeMessage;
  return nameControlError(value.slice(0, start) + pasted + value.slice(end));
}

export function nameError(value) {
  const controlError = nameControlError(value);
  if (controlError) return controlError;

  const name = value.trim();
  if (!name) return "お名前を入力してください。";

  let length = 0;
  for (const character of nameSegmenter?.segment(name) ?? name) {
    length += 1;
    if (length > MAX_NAME_GRAPHEMES) return "お名前は30文字以内で入力してください。";
  }
  return visibleNameCharacter.test(name) ? "" : nameControlMessage;
}

export function initialState() {
  return {
    currentScene: 1,
    userName: "",
    partnerName: "",
    openedDoors: 0,
    fairyHints: [],
    wardrobeInput: [],
    wardrobeResult: null,
    selectedDress: null,
    dressConfirmed: false,
  };
}

function isValid(state) {
  if (!state || typeof state !== "object") return false;

  const {
    currentScene, userName, partnerName, openedDoors, fairyHints,
    wardrobeInput, wardrobeResult, selectedDress, dressConfirmed,
  } = state;

  if (!Number.isInteger(currentScene) || currentScene < 1 || currentScene > 7) return false;
  const names = [userName, partnerName];
  if (names.some((name) => typeof name !== "string")) return false;
  if (currentScene === 1 ? names.some(Boolean) : names.some((name) => nameError(name) || name !== name.trim())) {
    return false;
  }
  if (!Number.isInteger(openedDoors) || openedDoors < 0 || openedDoors > 3) return false;
  if ((currentScene === 1 && openedDoors !== 0) || (currentScene >= 3 && openedDoors !== 3)) return false;
  if (!Array.isArray(fairyHints) || !fairyHints.every((id) => fairyIds.includes(id))) return false;
  if (new Set(fairyHints).size !== fairyHints.length || (currentScene < 3 && fairyHints.length > 0)) return false;
  if (!Array.isArray(wardrobeInput) || wardrobeInput.length > 3 || !wardrobeInput.every((id) => symbols.includes(id))) return false;
  if (![null, "incorrect", "correct"].includes(wardrobeResult)) return false;
  if (wardrobeResult !== null && wardrobeInput.length !== 3) return false;
  if (wardrobeResult === "correct" && new Set(wardrobeInput).size !== 3) return false;
  if ((currentScene < 3 && wardrobeInput.length > 0) || (currentScene >= 5 && wardrobeResult !== "correct")) return false;
  if (selectedDress !== null && (!dressIds.includes(selectedDress) || currentScene < 5)) return false;
  if (typeof dressConfirmed !== "boolean" || (dressConfirmed && selectedDress === null)) return false;
  return currentScene < 6 || dressConfirmed;
}

export function loadState() {
  let raw;
  try {
    raw = sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return { state: initialState(), message: "進行を保存できない環境です。このタブを再読み込みすると最初に戻ります。" };
  }
  if (raw === null) return { state: initialState(), message: "" };

  try {
    const state = JSON.parse(raw);
    if (isValid(state)) return { state, message: "" };
  } catch {
    // The fresh invitation remains playable if the saved value is unreadable.
  }
  return { state: initialState(), message: "保存された進行を復元できなかったため、最初の場面から始めます。" };
}

export function saveState(state) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadView() {
  try {
    return sessionStorage.getItem(VIEW_KEY);
  } catch {
    return null;
  }
}

export function saveView(view) {
  sessionStorage.setItem(VIEW_KEY, view);
}

export function clearState() {
  sessionStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(VIEW_KEY);
}
