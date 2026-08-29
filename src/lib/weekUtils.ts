// Week is Saturday → Friday
import { dateStr } from "./db";

export function getWeekStart(date: Date): Date {
  const d = new Date(date);
  // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  const day = d.getDay();
  // Days since last Saturday
  const diff = (day + 1) % 7; // Sat=0, Sun=1, Mon=2, ...Fri=6
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getWeekEnd(weekStart: Date): Date {
  const d = new Date(weekStart);
  d.setDate(d.getDate() + 6);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function getWeekDates(weekStart: Date): string[] {
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    dates.push(dateStr(d));
  }
  return dates;
}

export function getCurrentWeekRange(): { start: string; end: string } {
  const today = new Date();
  const weekStart = getWeekStart(today);
  const weekEnd = getWeekEnd(weekStart);
  return {
    start: dateStr(weekStart),
    end: dateStr(weekEnd),
  };
}

export function getPreviousWeekRange(): { start: string; end: string } {
  const today = new Date();
  const thisWeekStart = getWeekStart(today);
  const prevWeekEnd = new Date(thisWeekStart);
  prevWeekEnd.setDate(prevWeekEnd.getDate() - 1);
  const prevWeekStart = getWeekStart(prevWeekEnd);
  return {
    start: dateStr(prevWeekStart),
    end: dateStr(prevWeekEnd),
  };
}
