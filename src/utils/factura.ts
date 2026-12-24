// src/utils/factura.ts
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export interface Factura {
  nombre: string;
  dataUri: string;
}

const LADO_MAXIMO = 1800;

/** En la web el selector ignora `quality`: aquí se reduce la foto y se pasa a JPEG (el iPhone usa HEIC). */
const comprimirEnWeb = (uri: string): Promise<string> => new Promise((resolve, reject) => {
  const foto = new window.Image();
  foto.onerror = () => reject(new Error('Foto ilegible'));
  foto.onload = () => {
    const escala = Math.min(1, LADO_MAXIMO / Math.max(foto.naturalWidth, foto.naturalHeight));
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.round(foto.naturalWidth * escala);
    lienzo.height = Math.round(foto.naturalHeight * escala);
    const contexto = lienzo.getContext('2d');
    if (!contexto) return reject(new Error('Sin lienzo'));
    contexto.fillStyle = '#fff'; // JPEG no tiene transparencia
    contexto.fillRect(0, 0, lienzo.width, lienzo.height);
    contexto.drawImage(foto, 0, 0, lienzo.width, lienzo.height);
    resolve(lienzo.toDataURL('image/jpeg', 0.75));
  };
  foto.src = uri;
});

/** Abre la galería y devuelve la imagen en Base64, o null si se cancela. */
export const elegirFactura = async (): Promise<Factura | null> => {
  const resultado = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.7,
    base64: Platform.OS !== 'web',
  });
  const imagen = resultado.canceled ? null : resultado.assets[0];
  if (!imagen) return null;
  if (Platform.OS === 'web') {
    return { nombre: `factura_${Date.now()}.jpeg`, dataUri: await comprimirEnWeb(imagen.uri) };
  }
  if (!imagen.base64) return null;
  const tipo = imagen.mimeType || 'image/jpeg';
  return {
    nombre: imagen.fileName || `factura_${Date.now()}.${tipo.split('/')[1]}`,
    dataUri: `data:${tipo};base64,${imagen.base64}`,
  };
};
