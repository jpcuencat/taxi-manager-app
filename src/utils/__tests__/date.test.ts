import { formatLocalDate, parseLocalDate } from '../date';

describe('formatLocalDate', () => {
  it('conserva el día local a última hora de la noche', () => {
    expect(formatLocalDate(new Date(2025, 5, 30, 23, 30))).toBe('2025-06-30');
  });

  it('parseLocalDate conserva el día', () => {
    expect(formatLocalDate(parseLocalDate('2025-06-30'))).toBe('2025-06-30');
  });

  it('rellena mes y día con ceros', () => {
    expect(formatLocalDate(new Date(2025, 0, 5, 0, 0))).toBe('2025-01-05');
  });
});
