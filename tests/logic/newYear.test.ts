import { newYearGreeting } from '../../src/logic/newYear';

describe('Новогоднее приветствие', () => {
  it('в декабре поздравляет с наступающим годом', () => {
    expect(newYearGreeting(new Date(2026, 11, 18, 12).getTime())).toBe('С наступающим 2027 годом!');
  });

  it('в январе поздравляет с Новым годом', () => {
    expect(newYearGreeting(new Date(2027, 0, 2, 12).getTime())).toBe('С Новым 2027 годом!');
  });

  it('вне зимних праздников оставляет нейтральную подпись', () => {
    expect(newYearGreeting(new Date(2027, 5, 1, 12).getTime())).toBe('Новогоднее настроение');
  });
});
