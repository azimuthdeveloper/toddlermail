const DAY = 86_400_000;

function startOfDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Apple Mail style: time today, "Yesterday", weekday this week, otherwise a short date. */
export function listDate(t: number): string {
  const today = startOfDay(Date.now());
  if (t >= today) return new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  if (t >= today - DAY) return 'Yesterday';
  if (t >= today - 6 * DAY) return new Date(t).toLocaleDateString(undefined, { weekday: 'long' });
  return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'numeric', year: '2-digit' });
}

export function fullDate(t: number): string {
  return new Date(t).toLocaleString(undefined, { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function timeOfDay(minutes: number): string {
  const d = new Date();
  d.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/** First line of the body that isn't the greeting, flattened for the list preview. */
export function preview(body: string): string {
  const parts = body.split('\n\n');
  return (parts.length > 2 ? parts.slice(1, -1).join(' ') : body).replace(/\s+/g, ' ').trim();
}
