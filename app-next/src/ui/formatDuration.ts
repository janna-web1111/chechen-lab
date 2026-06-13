export function formatDuration(totalSeconds: number) {
  const safeSeconds = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  if (minutes === 0) return `${seconds} сек.`;

  return `${minutes} мин. ${seconds.toString().padStart(2, "0")} сек.`;
}
