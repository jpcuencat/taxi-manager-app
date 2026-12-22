// src/utils/factura.ts
import * as ImagePicker from 'expo-image-picker';

export interface Factura {
  nombre: string;
  dataUri: string;
}

/** Abre la galería y devuelve la imagen en Base64, o null si se cancela. */
export const elegirFactura = async (): Promise<Factura | null> => {
  const resultado = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.7,
    base64: true,
  });
  const imagen = resultado.canceled ? null : resultado.assets[0];
  if (!imagen?.base64) return null;
  const tipo = imagen.mimeType || 'image/jpeg';
  return {
    nombre: imagen.fileName || `factura_${Date.now()}.${tipo.split('/')[1]}`,
    dataUri: `data:${tipo};base64,${imagen.base64}`,
  };
};
