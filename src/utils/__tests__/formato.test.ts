import { formatFecha, formatKm, formatMonto } from '../formato';
import { parseNumero } from '../numero';

describe('formato', () => {
  it('muestra montos y kilometraje con separadores', () => {
    expect(formatMonto('1234.5')).toBe('$1.234,50');
    expect(formatMonto('-5')).toBe('-$5,00');
    expect(formatMonto('1234567')).toBe('$1.234.567,00');
    expect(formatKm('85000.00')).toBe('85.000 km');
  });

  it('muestra fechas cercanas con palabras', () => {
    const hoy = new Date(2026, 0, 1, 23, 0);
    expect(formatFecha('2026-01-01', hoy)).toBe('Hoy');
    expect(formatFecha('2025-12-31', hoy)).toBe('Ayer');
    expect(formatFecha('2025-12-30', hoy)).toBe('30 dic 2025');
  });

  it('no confunde miles con decimales', () => {
    expect(parseNumero('1.500')).toBeNull();
    expect(parseNumero('1,500')).toBeNull();
    expect(parseNumero('1500,5')).toBe(1500.5);
  });
});
