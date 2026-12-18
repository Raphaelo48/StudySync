/** Праздничное приветствие по текущей дате: декабрь — наступающий год, январь — текущий. */
export function newYearGreeting(now: number = Date.now()): string {
  const d = new Date(now);
  const month = d.getMonth();
  const year = d.getFullYear();
  if (month === 11) return `С наступающим ${year + 1} годом!`;
  if (month === 0) return `С Новым ${year} годом!`;
  return 'Новогоднее настроение';
}
