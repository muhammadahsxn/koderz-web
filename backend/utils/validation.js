// Each helper below gives back a clean value, or throws a 400 error with a clear message
const HttpError = require("./httpError");

// A positive whole number id from the address, like /lessons/12
function parseId(value, label = "id") {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, `Invalid ${label}.`);
  return id;
}

// Required text with length limits. trim() removes spaces at the start and end
function requireText(value, label, { min = 1, max = 1000 } = {}) {
  if (typeof value !== "string") throw new HttpError(400, `${label} is required.`);
  const text = value.trim();
  if (text.length < min) throw new HttpError(400, `${label} must be at least ${min} characters.`);
  if (text.length > max) throw new HttpError(400, `${label} must be at most ${max} characters.`);
  return text;
}

// Optional text: gives back "" if nothing was sent
function optionalText(value, label, { max = 1000 } = {}) {
  if (value === undefined || value === null || value === "") return "";
  return requireText(value, label, { min: 0, max });
}

// Optional code: NOT trimmed, because spaces and new lines matter in code
function optionalCode(value, label, { max = 20000 } = {}) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new HttpError(400, `${label} must be text.`);
  const code = value.replace(/\r\n/g, "\n"); // Windows line endings -> normal ones
  if (code.length > max) throw new HttpError(400, `${label} must be at most ${max} characters.`);
  return code;
}

// A whole number between min and max. Empty values become NaN ("not a number"), so they fail
function parseWhole(value, label, min, max) {
  const number = value === "" || value === null ? NaN : Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw new HttpError(400, `${label} must be a whole number between ${min} and ${max}.`);
  }
  return number;
}

// One value from a fixed list
function parseChoice(value, label, choices) {
  if (!choices.includes(value)) throw new HttpError(400, `${label} must be one of: ${choices.join(", ")}.`);
  return value;
}

// Must be A, B, C or D (small letters are turned into capitals first)
function parseOption(value, label = "Answer") {
  const option = String(value || "").trim().toUpperCase();
  if (!["A", "B", "C", "D"].includes(option)) throw new HttpError(400, `${label} must be A, B, C or D.`);
  return option;
}

// Share all the helpers
module.exports = { parseId, parseWhole, parseChoice, parseOption, requireText, optionalText, optionalCode };
