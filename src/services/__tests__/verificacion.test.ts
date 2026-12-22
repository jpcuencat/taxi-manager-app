import api from '../api';
import { aprobarRegistro, obtenerRegistros, rechazarRegistro } from '../verificacion';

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

    const registros = await obtenerRegistros('gastos', 'pendiente');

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
    expect(await obtenerRegistros('mantenimientos')).toMatchObject([{
      tipo: 'mantenimientos',
      id: 7, titulo: 'Aceite', placa: 'ABC123', monto: '45.00', fecha: '2025-06-30',
      encargado: 'Sin encargado', detalle: null, facturaUrl: null, version: 'v1',
    }]);
  });

  it('distingue guardia, ahorro y subsidio', async () => {
    const ingreso = { taxi_placa: 'ABC123', monto: '5.00', fecha_pago: '2026-12-01', cooperativa_nombre: null };
    mockedApi.get.mockResolvedValueOnce({ data: { next: null, results: [
      { ...ingreso, id_ingreso_guardia: 1, tipo: 'guardia' },
      { ...ingreso, id_ingreso_guardia: 2, tipo: 'ahorro' },
      { ...ingreso, id_ingreso_guardia: 3, tipo: 'subsidio', cooperativa_nombre: 'El Dorado' },
    ] } });
    expect((await obtenerRegistros('ingresos-guardia')).map((r) => [r.titulo, r.detalle])).toEqual([
      ['Ingreso de guardia', null], ['Ahorro', null], ['Subsidio de la cooperativa', 'El Dorado'],
    ]);
  });

  it('aprueba y rechaza indicando la versión revisada', async () => {
    await aprobarRegistro({ tipo: 'ingresos-guardia', id: 3, version: 'v1' });
    expect(mockedApi.post).toHaveBeenCalledWith('ingresos-guardia/3/aprobar/', { fecha_ultima_actualizacion: 'v1' });
    await rechazarRegistro({ tipo: 'gastos', id: 3, version: 'v1' }, 'Falta factura');
    expect(mockedApi.post).toHaveBeenCalledWith('gastos/3/rechazar/', {
      comentarios: 'Falta factura', fecha_ultima_actualizacion: 'v1',
    });
  });
});
