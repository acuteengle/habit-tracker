export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

// Local date key (avoids UTC shifting)
export function toDateKey(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = pad2(d.getMonth() + 1);
  const dd = pad2(d.getDate());
  return `${yyyy}-${mm}-${dd}`;
}

export function formatNiceDate(d: Date): string {
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function getLastNDays(n: number, endDate: Date = new Date()): {
  dateKey: string;
  label: string;
  date: Date;
}[] {
  const out: { dateKey: string; label: string; date: Date }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(endDate);
    d.setDate(endDate.getDate() - i);
    out.push({
      dateKey: toDateKey(d),
      label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      date: d,
    });
  }
  return out;
}

