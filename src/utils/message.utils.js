
/**
 * Utility functions for ShieldCheck's Scam Message Detector.
 * These helpers analyse message text locally.
 * They do not send or store the original message.
 */

// Convert message text into a consistent format for analysis.
export function normalizeMessage(message = "") {
  return String(message)
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// Extract URLs from a message without opening or visiting them.
export function extractUrls(message = "") {
  const urlRegex =
    /(?:https?:\/\/|www\.)[^\s<>"']+/gi;

  const matches = String(message).match(urlRegex) || [];

  return [...new Set(
    matches.map((url) => url.replace(/[),.!?;]+$/, ""))
  )];
}

// Count the words in a message.
export function countWords(message = "") {
  const text = String(message).trim();

  if (!text) return 0;

  return text.split(/\s+/).length;
}

// Calculate the message length.
export function getMessageLength(message = "") {
  return String(message).length;
}

// Remove duplicate values from an array.
export function getUniqueValues(values = []) {
  return [...new Set(values)];
}

// Keep a numerical score within the 0–100 range.
export function clampScore(score) {
  const number = Number(score);

  if (!Number.isFinite(number)) return 0;

  return Math.min(100, Math.max(0, Math.round(number)));
}

// Convert a numerical risk score into a risk category.
export function getRiskLevel(score) {
  const safeScore = clampScore(score);

  if (safeScore >= 70) return "High";
  if (safeScore >= 35) return "Medium";

  return "Low";
}

// Return a short explanation based on the risk level.
export function getRiskDescription(level) {
  switch (String(level).toLowerCase()) {
    case "high":
      return "Multiple strong warning signs were detected. Avoid interacting with the message or its links.";

    case "medium":
      return "Some suspicious indicators were detected. Verify the sender through an official channel.";

    default:
      return "Few suspicious indicators were detected. Still verify unexpected requests before acting.";
  }
}

// Create a safe summary of a message for display.
export function getMessageSummary(message = "", maxLength = 120) {
  const text = String(message).replace(/\s+/g, " ").trim();

  if (text.length <= maxLength) return text;

  return `${text.slice(0, maxLength).trim()}...`;
}

// Generate basic message statistics.
export function getMessageStats(message = "") {
  return {
    characterCount: getMessageLength(message),
    wordCount: countWords(message),
    urlCount: extractUrls(message).length,
    urls: extractUrls(message),
  };
}
