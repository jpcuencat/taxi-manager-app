// src/components/Formulario.tsx
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, TouchableOpacity, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';

export const Campo: React.FC<TextInputProps & { etiqueta: string }> = ({ etiqueta, style, ...props }) => (
  <>
    <Text style={styles.etiqueta}>{etiqueta}</Text>
    <TextInput
      style={[styles.input, props.multiline && styles.multilinea, style]}
      placeholderTextColor="#999"
      accessibilityLabel={etiqueta}
      {...props}
    />
  </>
);

type Valor = string | number;

interface SelectorProps<T extends Valor> {
  etiqueta: string;
  valor: T;
  opciones: { valor: T; texto: string }[];
  onCambio: (valor: T) => void;
}

export const Selector = <T extends Valor>({ etiqueta, valor, opciones, onCambio }: SelectorProps<T>) => (
  <>
    <Text style={styles.etiqueta}>{etiqueta}</Text>
    <View style={styles.selector}>
      <Picker
        selectedValue={valor}
        // En web el Picker siempre devuelve texto: se busca la opción original
        onValueChange={(v) => {
          const opcion = opciones.find((o) => String(o.valor) === String(v));
          if (opcion) onCambio(opcion.valor);
        }}
        style={styles.picker}
      >
        {opciones.map((o) => <Picker.Item key={String(o.valor)} label={o.texto} value={o.valor} />)}
      </Picker>
    </View>
  </>
);

export const CampoFecha: React.FC<{ etiqueta: string; valor: Date; onCambio: (fecha: Date) => void }> = ({
  etiqueta, valor, onCambio,
}) => {
  const [abierto, setAbierto] = useState<boolean>(false);
  return (
    <>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <TouchableOpacity style={[styles.input, styles.fecha]} onPress={() => setAbierto(true)}>
        <Text style={styles.fechaTexto}>{valor.toLocaleDateString()}</Text>
        <Ionicons name="calendar" size={20} color="#555" />
      </TouchableOpacity>
      {abierto && (
        <DateTimePicker
          value={valor}
          mode="date"
          display="default"
          maximumDate={new Date()}
          onChange={(_evento: unknown, fecha?: Date) => {
            setAbierto(false);
            if (fecha) onCambio(fecha);
          }}
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  etiqueta: { fontSize: 16, fontWeight: 'bold', color: '#555', marginBottom: 8 },
  input: {
    width: '100%', padding: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    marginBottom: 20, backgroundColor: '#fff', fontSize: 16, color: '#333',
  },
  multilinea: { minHeight: 80, textAlignVertical: 'top' },
  selector: {
    borderColor: '#ddd', borderWidth: 1, borderRadius: 8, marginBottom: 20,
    overflow: 'hidden', backgroundColor: '#fff',
  },
  picker: { height: 50, width: '100%' },
  fecha: { flexDirection: 'row', justifyContent: 'space-between' },
  fechaTexto: { fontSize: 16, color: '#333' },
});
