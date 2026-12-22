import { fechasDe } from '../resumen';

jest.mock('../api', () => ({ __esModule: true, default: {} }));

describe('fechasDe', () => {
  it('no limita las fechas en "todo"', () => {
    expect(fechasDe('todo')).toEqual({});
  });

  it('cubre el mes completo, también en febrero y diciembre', () => {
    expect(fechasDe('mes', new Date(2028, 1, 10))).toEqual({ desde: '2028-02-01', hasta: '2028-02-29' });
    expect(fechasDe('mes', new Date(2026, 11, 31))).toEqual({ desde: '2026-12-01', hasta: '2026-12-31' });
  });

  it('cubre el año completo', () => {
    expect(fechasDe('anio', new Date(2026, 5, 1))).toEqual({ desde: '2026-01-01', hasta: '2026-12-31' });
  });
});
