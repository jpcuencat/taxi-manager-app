import api from '../api';
import { obtenerFondo, obtenerMovimientos } from '../ahorro';

jest.mock('../api', () => ({ __esModule: true, default: { get: jest.fn() } }));
const mockedApi = api as jest.Mocked<typeof api>;

describe('ahorro', () => {
  beforeEach(() => jest.clearAllMocks());

  it('mezcla ahorros y retiros por fecha', async () => {
    mockedApi.get.mockImplementation(async (ruta: string) => ({ data: { next: null, results: ruta === 'retiros-ahorro/'
      ? [{ id: 9, fecha: '2026-12-10', monto: '5.00' }]
      : [
        { id_ingreso_guardia: 1, tipo: 'ahorro', fecha_pago: '2026-12-12' },
        { id_ingreso_guardia: 2, tipo: 'ahorro', fecha_pago: '2026-12-01' },
      ] } }));
    expect((await obtenerMovimientos(4)).map((m) => [m.clase, m.fecha])).toEqual([
      ['ahorro', '2026-12-12'], ['retiro', '2026-12-10'], ['ahorro', '2026-12-01'],
    ]);
    expect(mockedApi.get).toHaveBeenCalledWith('ingresos-guardia/', { params: { tipo: 'ahorro', encargado: 4, page: 1 } });
  });

  it('sin ahorros, el fondo está en cero', async () => {
    mockedApi.get.mockResolvedValue({ data: [{ encargado: 1, acumulado: '8.00' }] });
    expect((await obtenerFondo(2)).acumulado).toBe('0');
    expect((await obtenerFondo(1)).acumulado).toBe('8.00');
  });
});
