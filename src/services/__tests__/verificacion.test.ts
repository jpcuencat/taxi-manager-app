import api from '../api';
import { RegistroPendiente, aprobarRegistro, obtenerPendientes, rechazarRegistro } from '../verificacion';

jest.mock('../api', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() } }));
const mockedApi = api as jest.Mocked<typeof api>;

describe('verificacion', () => {
  beforeEach(() => jest.clearAllMocks());

  it('pide solo pendientes y recorre todas las páginas', async () => {
    const gasto = {
      concepto_nombre: 'Gasolina', id_taxi_placa: 'ABC123', monto: '10.00',
      fecha_gasto: '2025-06-30', encargado_nombre: 'Ana', descripcion: '', url_factura_adjunta: null,
    };
    mockedApi.get
      .mockResolvedValueOnce({ data: { next: 'x', results: [{ ...gasto, id_gasto: 1 }] } })
      .mockResolvedValueOnce({ data: { next: null, results: [{ ...gasto, id_gasto: 2 }] } });

    const registros = await obtenerPendientes('gastos');

    expect(registros.map((r) => r.id)).toEqual([1, 2]);
    expect(registros[0]).toMatchObject({ titulo: 'Gasolina', placa: 'ABC123', detalle: null });
    expect(mockedApi.get).toHaveBeenLastCalledWith('gastos/', {
      params: { estado_verificacion: 'pendiente', page: 2 },
    });
  });

  it('usa los campos propios de los mantenimientos', async () => {
    mockedApi.get.mockResolvedValueOnce({ data: { next: null, results: [{
      id_mantenimiento: 7, tipo_mantenimiento_nombre: 'Aceite', taxi_placa: 'ABC123',
      costo_servicio: '45.00', fecha_servicio: '2025-06-30', encargado_nombre: null,
      fecha_ultima_actualizacion: 'v1',
    }] } });
    expect(await obtenerPendientes('mantenimientos')).toEqual([{
      id: 7, titulo: 'Aceite', placa: 'ABC123', monto: '45.00', fecha: '2025-06-30',
      encargado: 'Sin encargado', detalle: null, facturaUrl: null, version: 'v1',
    }]);
  });

  it('aprueba y rechaza indicando la versión revisada', async () => {
    const registro = { id: 3, version: 'v1' } as RegistroPendiente;
    await aprobarRegistro('ingresos-guardia', registro);
    expect(mockedApi.post).toHaveBeenCalledWith('ingresos-guardia/3/aprobar/', { fecha_ultima_actualizacion: 'v1' });
    await rechazarRegistro('gastos', registro, 'Falta factura');
    expect(mockedApi.post).toHaveBeenCalledWith('gastos/3/rechazar/', {
      comentarios: 'Falta factura', fecha_ultima_actualizacion: 'v1',
    });
  });
});
