// src/screens/Admin/AdminAhorrosScreen.tsx
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { CustomCard, FilaTarjeta, Listado } from '../../components';
import { useCarga } from '../../hooks/useCarga';
import { PropsPantalla } from '../../navigation';
import { obtenerFondos } from '../../services/ahorro';
import { colores, letra } from '../../theme';
import { formatMonto } from '../../utils/formato';

const AdminAhorrosScreen: React.FC<PropsPantalla<'AdminAhorros'>> = ({ navigation }) => (
  <Listado
    listado={useCarga(obtenerFondos)}
    idDe={(f) => f.encargado}
    vacio={{ icono: 'wallet-outline', titulo: 'Aún no hay ahorros', ayuda: 'Aparecerán cuando un encargado registre un ingreso de tipo Ahorro.' }}
    renderItem={(f) => (
      <CustomCard
        onPress={() => navigation.navigate('Ahorro', { encargado: f.encargado, nombre: f.nombre })}
        etiqueta={`Ahorro de ${f.nombre}: ${formatMonto(f.acumulado)}`}
      >
        <FilaTarjeta
          icono="wallet-outline"
          titulo={f.nombre}
          subtitulo={Number(f.sin_revisar) > 0 ? `${formatMonto(f.sin_revisar)} sin revisar` : undefined}
          derecha={<Text style={styles.monto}>{formatMonto(f.acumulado)}</Text>}
          flecha
        />
      </CustomCard>
    )}
  />
);

const styles = StyleSheet.create({
  monto: { fontSize: letra.subtitulo, fontWeight: '800', color: colores.texto, fontVariant: ['tabular-nums'] },
});

export default AdminAhorrosScreen;
