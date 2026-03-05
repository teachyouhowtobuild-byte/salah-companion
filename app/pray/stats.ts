export type PracticeStats = {
  totalSessions: number;
  lastPracticedISO?: string;
  streakPreview: number;
};

let practiceStats: PracticeStats = {
  totalSessions: 0,
  lastPracticedISO: undefined,
  streakPreview: 0,
};

function toDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getDayDiff(previousISO: string, currentISO: string): number {
  const prev = new Date(`${previousISO}T00:00:00.000Z`).getTime();
  const current = new Date(`${currentISO}T00:00:00.000Z`).getTime();

  if (Number.isNaN(prev) || Number.isNaN(current)) {
    return Number.POSITIVE_INFINITY;
  }

  return Math.round((current - prev) / (1000 * 60 * 60 * 24));
}

export function getStats(): PracticeStats {
  return { ...practiceStats };
}

export function recordSessionComplete(): PracticeStats {
  const todayISO = toDateOnly(new Date());
  const previousISO = practiceStats.lastPracticedISO;

  let nextStreak = 1;

  if (previousISO) {
    const dayDiff = getDayDiff(previousISO, todayISO);

    if (dayDiff === 0) {
      nextStreak = Math.max(practiceStats.streakPreview, 1);
    } else if (dayDiff === 1) {
      nextStreak = Math.max(practiceStats.streakPreview, 1) + 1;
    }
  }

  practiceStats = {
    totalSessions: practiceStats.totalSessions + 1,
    lastPracticedISO: todayISO,
    streakPreview: nextStreak,
  };

  return { ...practiceStats };
}
