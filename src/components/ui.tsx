import Ionicons from '@expo/vector-icons/Ionicons';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useId, type ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HEADING_FONT, MAX_WIDTH, useColors, WIDE_WIDTH } from '@/theme';

type ScreenProps = { children: ReactNode; hasHeader?: boolean; wide?: boolean };

/** Page with safe margins, scroll and room for the keyboard. */
export function Screen({ children, hasHeader = false, wide = false }: ScreenProps) {
  const colors = useColors();
  const headerHeight = useHeaderHeight();
  return (
    <SafeAreaView
      edges={hasHeader ? ['left', 'right', 'bottom'] : ['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={hasHeader ? headerHeight : 0}
        style={styles.fill}>
        <ScrollView
          contentContainerStyle={[styles.page, wide && { maxWidth: WIDE_WIDTH }]}
          keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Buttons or chips side by side. They move to the next line when they do not fit. */
export function Row({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

export function Heading({ children, size = 30 }: { children: ReactNode; size?: number }) {
  const colors = useColors();
  return (
    <Text
      accessibilityRole="header"
      style={{ color: colors.text, fontFamily: HEADING_FONT, fontSize: size, lineHeight: size * 1.2 }}>
      {children}
    </Text>
  );
}

export function Body({ muted, small, style, ...props }: TextProps & { muted?: boolean; small?: boolean }) {
  const colors = useColors();
  return (
    <Text
      style={[
        small ? styles.small : styles.body,
        { color: muted ? colors.muted : colors.text },
        style,
      ]}
      {...props}
    />
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'plain' | 'danger';
  disabled?: boolean;
  busy?: boolean;
};

export function Button({ label, onPress, kind = 'primary', disabled = false, busy = false }: ButtonProps) {
  const colors = useColors();
  const isPrimary = kind === 'primary';
  const color = isPrimary ? colors.onAccent : kind === 'danger' ? colors.danger : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isPrimary
          ? { backgroundColor: colors.accent, borderColor: colors.accent }
          : { borderColor: kind === 'danger' ? colors.danger : colors.line },
        (disabled || pressed) && styles.dimmed,
      ]}>
      {busy && <ActivityIndicator color={color} size="small" />}
      <Text style={[styles.buttonLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}

type FieldProps = TextInputProps & { label: string; hint?: string };

export function Field({ label, hint, multiline, style, ...props }: FieldProps) {
  const colors = useColors();
  const id = useId();
  return (
    <View style={styles.field}>
      <Text nativeID={id} style={[styles.label, { color: colors.text }]}>
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityLabelledBy={id}
        multiline={multiline}
        placeholderTextColor={colors.muted}
        style={[
          styles.input,
          multiline && styles.multiline,
          { backgroundColor: colors.surface, borderColor: colors.line, color: colors.text },
          style,
        ]}
        {...props}
      />
      {hint && (
        <Body muted small>
          {hint}
        </Body>
      )}
    </View>
  );
}

type ChipProps = { label: string; selected: boolean; onPress: () => void };

export function Chip({ label, selected, onPress }: ChipProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected
          ? { backgroundColor: colors.accent, borderColor: colors.accent }
          : { borderColor: colors.line },
        pressed && styles.dimmed,
      ]}>
      <Text style={[styles.chipLabel, { color: selected ? colors.onAccent : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

type CheckboxProps = { label: string; checked: boolean; onChange: (checked: boolean) => void };

export function Checkbox({ label, checked, onChange }: CheckboxProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      aria-checked={checked}
      onPress={() => onChange(!checked)}
      style={styles.checkbox}>
      <Ionicons
        name={checked ? 'checkbox' : 'square-outline'}
        color={checked ? colors.accent : colors.muted}
        size={26}
      />
      <Body style={styles.fill}>{label}</Body>
    </Pressable>
  );
}

export function Card({ children }: { children: ReactNode }) {
  const colors = useColors();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      {children}
    </View>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  const colors = useColors();
  return (
    <Text accessibilityLiveRegion="polite" role="alert" style={[styles.body, { color: colors.danger }]}>
      {children}
    </Text>
  );
}

type ConfirmProps = {
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** On-page confirmation: React Native alerts do not work on web. */
export function Confirm({ message, confirmLabel, cancelLabel, busy, onConfirm, onCancel }: ConfirmProps) {
  return (
    <Card>
      <Body>{message}</Body>
      <Row>
        <Button kind="danger" label={confirmLabel} busy={busy} onPress={onConfirm} />
        <Button kind="plain" label={cancelLabel} disabled={busy} onPress={onCancel} />
      </Row>
    </Card>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: {
    alignSelf: 'center',
    gap: 20,
    maxWidth: MAX_WIDTH,
    padding: 20,
    paddingBottom: 40,
    width: '100%',
  },
  body: { fontSize: 16, lineHeight: 24 },
  small: { fontSize: 14, lineHeight: 20 },
  button: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 18,
  },
  buttonLabel: { fontSize: 16, fontWeight: '600' },
  dimmed: { opacity: 0.55 },
  field: { gap: 6 },
  label: { fontSize: 15, fontWeight: '600' },
  input: { borderRadius: 10, borderWidth: 1, fontSize: 16, minHeight: 48, paddingHorizontal: 14, paddingVertical: 12 },
  multiline: { lineHeight: 24, minHeight: 140, textAlignVertical: 'top' },
  chip: { borderRadius: 22, borderWidth: 1, justifyContent: 'center', minHeight: 44, paddingHorizontal: 16 },
  chipLabel: { fontSize: 15 },
  checkbox: { alignItems: 'center', flexDirection: 'row', gap: 10, minHeight: 48 },
  card: { borderRadius: 12, borderWidth: 1, gap: 12, padding: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
