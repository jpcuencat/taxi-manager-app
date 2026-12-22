import { parseNumero } from '../numero';

describe('parseNumero', () => {
  it('acepta coma o punto decimal', () => {
    expect(parseNumero(' 45,50 ')).toBe(45.5);
    expect(parseNumero('0')).toBe(0);
  });

  it('rechaza texto que no es un número', () => {
    ['', '12abc', '1.000,50', '-'].forEach((t) => expect(parseNumero(t)).toBeNull());
  });
});
