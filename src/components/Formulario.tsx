// src/components/Formulario.tsx
import React, { useState } from 'react';
import {
  FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, letra, radio, sinContornoWeb } from '../theme';
import { formatLocalDate, parseLocalDate } from '../utils/date';
import { formatFecha } from '../utils/formato';
import { Factura, elegirFactura } from '../utils/factura';
import { useToast } from '../contexts/ToastContext';
import CustomButton from './CustomButton';
import { Hoja } from './Hoja';
import { Fondo } from './Pantalla';

interface FormularioProps {
  children: React.ReactNode;
  boton: string;
  onGuardar: () => void;
  guardando: boolean;
  motivoRechazo?: string | null;
}

/** Formulario desplazable con el botón principal siempre visible abajo. */
export const Formulario: React.FC<FormularioProps> = ({ children, boton, onGuardar, guardando, motivoRechazo }) => {
  const { bottom } = useSafeAreaInsets();
  return (
    <Fondo>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <ScrollView style={styles.flex} contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
          {!!motivoRechazo && (
            <View style={styles.rechazo}>
              <Ionicons name="alert-circle" size={24} color={colores.error} />
              <View style={styles.flex}>
                <Text style={styles.rechazoTitulo}>Por qué se rechazó</Text>
                <Text style={styles.rechazoTexto}>{motivoRechazo}</Text>
              </View>
            </View>
          )}
          {children}
        </ScrollView>
        <View style={[styles.pie, { paddingBottom: bottom + espacio.m }]}>
          <CustomButton title={boton} onPress={onGuardar} loading={guardando} icon="checkmark" />
        </View>
      </KeyboardAvoidingView>
    </Fondo>
  );
};

/** Texto del error, o un objeto nuevo en cada intento de guardar (así se vuelve a mostrar) */
type ErrorCampo = string | { texto: string };

/** Oculta el error en cuanto cambia el valor que lo causó. */
const useErrorVigente = (error: ErrorCampo | undefined, valor: unknown): string | undefined => {
  const [visto, setVisto] = useState({ error, valor });
  if (visto.error !== error) setVisto({ error, valor });
  if (!error || (visto.error === error && visto.valor !== valor)) return undefined;
  return typeof error === 'string' ? error : error.texto;
};

const MensajeError: React.FC<{ error?: string }> = ({ error }) => (
  error ? (
    <View style={styles.error} accessibilityLiveRegion="polite">
      <Ionicons name="alert-circle" size={16} color={colores.error} />
      <Text style={styles.errorTexto}>{error}</Text>
    </View>
  ) : null
);

interface CampoProps extends TextInputProps {
  etiqueta: string;
  error?: ErrorCampo;
  ayuda?: string;
  /** Símbolo a la izquierda, por ejemplo $ */
  prefijo?: string;
  /** Texto grande para el dato principal del formulario */
  destacado?: boolean;
}

export const Campo: React.FC<CampoProps> = ({
  etiqueta, error: errorCampo, ayuda, prefijo, destacado, secureTextEntry, multiline, ...props
}) => {
  const error = useErrorVigente(errorCampo, props.value);
  const [enfocado, setEnfocado] = useState<boolean>(false);
  const [oculto, setOculto] = useState<boolean>(true);
  return (
    <View style={styles.campo}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <View style={[styles.caja, enfocado && styles.cajaEnfocada, !!error && styles.cajaError]}>
        {!!prefijo && <Text style={[styles.prefijo, destacado && styles.destacado]}>{prefijo}</Text>}
        <TextInput
          {...props}
          multiline={multiline}
          secureTextEntry={secureTextEntry && oculto}
          style={[styles.input, multiline && styles.multilinea, destacado && styles.destacado]}
          placeholderTextColor={colores.textoSuave}
          accessibilityLabel={etiqueta}
          onFocus={() => setEnfocado(true)}
          onBlur={() => setEnfocado(false)}
        />
        {secureTextEntry && (
          <Pressable
            onPress={() => setOculto(!oculto)}
            style={styles.ojo}
            accessibilityRole="button"
            accessibilityLabel={oculto ? 'Mostrar contraseña' : 'Ocultar contraseña'}
          >
            <Ionicons name={oculto ? 'eye-outline' : 'eye-off-outline'} size={22} color={colores.textoSuave} />
          </Pressable>
        )}
      </View>
      {!!ayuda && !error && <Text style={styles.ayuda}>{ayuda}</Text>}
      <MensajeError error={error} />
    </View>
  );
};

type Valor = string | number | null;

interface SelectorProps<T extends Valor> {
  etiqueta: string;
  valor: T;
  opciones: { valor: T; texto: string }[];
  onCambio: (valor: T) => void;
  error?: ErrorCampo;
  ayuda?: string;
  placeholder?: string;
}

/** Lista de opciones en una hoja inferior, igual en Android, iOS y web. */
export const Selector = <T extends Valor>({
  etiqueta, valor, opciones, onCambio, error: errorCampo, ayuda, placeholder = 'Elige una opción',
}: SelectorProps<T>) => {
  const error = useErrorVigente(errorCampo, valor);
  const [abierto, setAbierto] = useState<boolean>(false);
  const [busqueda, setBusqueda] = useState<string>('');
  const actual = opciones.find((o) => o.valor === valor);
  const visibles = opciones.filter((o) => o.texto.toLowerCase().includes(busqueda.trim().toLowerCase()));
  const cerrar = () => { setAbierto(false); setBusqueda(''); };

  return (
    <View style={styles.campo}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <Pressable
        onPress={() => setAbierto(true)}
        accessibilityRole="button"
        accessibilityLabel={`${etiqueta}: ${actual?.texto ?? placeholder}`}
        style={({ pressed }) => [styles.caja, styles.selector, !!error && styles.cajaError, pressed && styles.presionado]}
      >
        <Text style={[styles.selectorTexto, !actual && styles.sinValor]}>{actual?.texto ?? placeholder}</Text>
        <Ionicons name="chevron-down" size={20} color={colores.textoSuave} />
      </Pressable>
      {!!ayuda && !error && <Text style={styles.ayuda}>{ayuda}</Text>}
      <MensajeError error={error} />
      <Hoja visible={abierto} titulo={etiqueta} onCerrar={cerrar}>
        {opciones.length > 8 && (
          <TextInput
            style={[styles.caja, styles.input, styles.buscar]}
            value={busqueda}
            onChangeText={setBusqueda}
            placeholder="Buscar"
            placeholderTextColor={colores.textoSuave}
            accessibilityLabel={`Buscar ${etiqueta}`}
          />
        )}
        <FlatList
          data={visibles}
          keyExtractor={(o) => String(o.valor)}
          keyboardShouldPersistTaps="handled"
          style={styles.opciones}
          ListEmptyComponent={<Text style={styles.ayuda}>Sin resultados.</Text>}
          renderItem={({ item }) => {
            const elegida = item.valor === valor;
            return (
              <Pressable
                onPress={() => { onCambio(item.valor); cerrar(); }}
                accessibilityRole="radio"
                accessibilityState={{ checked: elegida }}
                style={({ pressed }) => [styles.opcion, elegida && styles.opcionElegida, pressed && styles.presionado]}
              >
                <Text style={[styles.selectorTexto, elegida && styles.negrita]}>{item.texto}</Text>
                {elegida && <Ionicons name="checkmark" size={22} color={colores.tinta} />}
              </Pressable>
            );
          }}
        />
      </Hoja>
    </View>
  );
};

interface CampoFechaProps {
  etiqueta: string;
  valor: Date;
  onCambio: (fecha: Date) => void;
  error?: ErrorCampo;
}

/** Hoy y Ayer a un toque; el calendario solo para otras fechas. */
export const CampoFecha: React.FC<CampoFechaProps> = ({ etiqueta, valor, onCambio, error: errorCampo }) => {
  const error = useErrorVigente(errorCampo, valor);
  const [abierto, setAbierto] = useState<boolean>(false);
  const hoy = new Date();
  const ayer = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 1);
  const texto = formatFecha(formatLocalDate(valor));
  const esOtra = texto !== 'Hoy' && texto !== 'Ayer';

  const boton = (titulo: string, activo: boolean, onPress: () => void) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${etiqueta}: ${titulo}`}
      accessibilityState={{ selected: activo }}
      style={({ pressed }) => [styles.fecha, activo && styles.fechaActiva, pressed && styles.presionado]}
    >
      <Text style={[styles.fechaTexto, activo && styles.fechaTextoActivo]}>{titulo}</Text>
    </Pressable>
  );

  return (
    <View style={styles.campo}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <View style={styles.fechas}>
        {boton('Hoy', texto === 'Hoy', () => { setAbierto(false); onCambio(hoy); })}
        {boton('Ayer', texto === 'Ayer', () => { setAbierto(false); onCambio(ayer); })}
        {boton(esOtra ? texto : 'Otra fecha', esOtra, () => setAbierto(true))}
      </View>
      {abierto && (Platform.OS === 'web' ? (
        React.createElement('input', {
          type: 'date',
          'aria-label': `${etiqueta}: calendario`,
          defaultValue: formatLocalDate(valor),
          max: formatLocalDate(hoy),
          onChange: (e: { target: { value: string } }) => {
            if (e.target.value) onCambio(parseLocalDate(e.target.value));
          },
          style: { marginTop: 8, padding: 12, fontSize: 16, borderRadius: 14, border: `1px solid ${colores.borde}` },
        })
      ) : (
        <DateTimePicker
          value={valor}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          maximumDate={hoy}
          onChange={(evento, fecha) => {
            setAbierto(false);
            if (evento.type === 'set' && fecha) onCambio(fecha);
          }}
        />
      ))}
      <MensajeError error={error} />
    </View>
  );
};

interface CampoFacturaProps {
  valor: Factura | null;
  onCambio: (factura: Factura | null) => void;
  /** El registro que se corrige ya tenía una factura */
  tieneAnterior: boolean;
  error?: ErrorCampo;
}

export const CampoFactura: React.FC<CampoFacturaProps> = ({ valor, onCambio, tieneAnterior, error: errorCampo }) => {
  const error = useErrorVigente(errorCampo, valor);
  const { showToast } = useToast();
  const elegir = async () => {
    try {
      const factura = await elegirFactura();
      if (factura) onCambio(factura);
    } catch {
      showToast('No se pudo usar esa foto. Prueba con otra.', 'error');
    }
  };
  return (
    <View style={styles.campo}>
      <Text style={styles.etiqueta}>Foto de la factura (opcional)</Text>
      <Pressable
        onPress={elegir}
        accessibilityRole="button"
        style={({ pressed }) => [styles.factura, !!valor && styles.facturaLista, pressed && styles.presionado]}
      >
        <Ionicons name={valor ? 'checkmark-circle' : 'image-outline'} size={26} color={valor ? colores.exito : colores.tinta} />
        <Text style={styles.facturaTexto}>
          {valor ? 'Foto lista. Toca para cambiarla' : tieneAnterior ? 'Ya tiene foto. Toca para cambiarla' : 'Elegir foto'}
        </Text>
      </Pressable>
      <MensajeError error={error} />
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  contenido: { padding: espacio.l, paddingBottom: espacio.xl },
  pie: {
    paddingHorizontal: espacio.l, paddingTop: espacio.m, backgroundColor: colores.superficie,
    borderTopWidth: 1, borderTopColor: colores.borde,
  },
  rechazo: {
    flexDirection: 'row', gap: espacio.m, padding: espacio.l, marginBottom: espacio.xl,
    borderRadius: radio.m, backgroundColor: colores.errorSuave,
  },
  rechazoTitulo: { fontSize: letra.cuerpo, fontWeight: '700', color: colores.error },
  rechazoTexto: { fontSize: letra.cuerpo, color: colores.texto, marginTop: 2 },
  campo: { marginBottom: espacio.xl },
  etiqueta: { fontSize: letra.cuerpo, fontWeight: '700', color: colores.texto, marginBottom: espacio.s },
  caja: {
    flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colores.borde,
    borderRadius: radio.m, backgroundColor: colores.superficie, paddingHorizontal: espacio.l, minHeight: 52,
  },
  cajaEnfocada: { borderColor: colores.tinta },
  cajaError: { borderColor: colores.error },
  input: { flex: 1, minWidth: 0, ...sinContornoWeb, minHeight: 50, fontSize: letra.cuerpo, color: colores.texto },
  multilinea: { minHeight: 96, paddingVertical: espacio.m, textAlignVertical: 'top' },
  prefijo: { color: colores.textoSuave, marginRight: espacio.s, fontSize: letra.cuerpo },
  destacado: { fontSize: letra.portada, fontWeight: '700' },
  ojo: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: -espacio.s },
  ayuda: { fontSize: 14, color: colores.textoSuave, marginTop: 6 },
  error: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  errorTexto: { flex: 1, fontSize: 14, color: colores.error, fontWeight: '600' },
  selector: { justifyContent: 'space-between', paddingVertical: espacio.s },
  selectorTexto: { flex: 1, fontSize: letra.cuerpo, color: colores.texto },
  sinValor: { color: colores.textoSuave },
  negrita: { fontWeight: '700' },
  presionado: { opacity: 0.7 },
  buscar: { flex: 0, width: '100%', marginBottom: espacio.s },
  opciones: { flexGrow: 0 },
  opcion: {
    flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: espacio.m,
    paddingVertical: espacio.s, borderRadius: radio.s,
  },
  opcionElegida: { backgroundColor: colores.primarioSuave },
  fechas: { flexDirection: 'row', gap: espacio.s },
  fecha: {
    flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radio.m,
    borderWidth: 1.5, borderColor: colores.borde, backgroundColor: colores.superficie,
  },
  fechaActiva: { backgroundColor: colores.tinta, borderColor: colores.tinta },
  fechaTexto: { fontSize: 15, fontWeight: '600', color: colores.texto },
  fechaTextoActivo: { color: '#fff' },
  factura: {
    flexDirection: 'row', alignItems: 'center', gap: espacio.m, minHeight: 64, paddingHorizontal: espacio.l,
    borderRadius: radio.m, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colores.textoSuave,
    backgroundColor: colores.superficie,
  },
  facturaLista: { borderStyle: 'solid', borderColor: colores.exito, backgroundColor: colores.exitoSuave },
  facturaTexto: { flex: 1, fontSize: letra.cuerpo, fontWeight: '600', color: colores.texto },
});
