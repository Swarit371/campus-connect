import { useTheme } from "@/components/ThemeContext";
import { DELIVERY_FIELD_MAX, DeliveryDetails } from "@/src/canteen/orders";
import React from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

const FIELDS = [
  { key: "userName", label: "Name", keyboard: "default" },
  { key: "Hostel", label: "Hostel and room", keyboard: "default" },
  { key: "PhoneNo", label: "Phone number", keyboard: "phone-pad" },
] as const;

interface Props {
  value: DeliveryDetails;
  onChange: (value: DeliveryDetails) => void;
}

export function DeliveryDetailsForm({ value, onChange }: Props) {
  const { theme } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.inputBackground }]}>
      <Text style={[styles.title, { color: theme.primaryText }]}>
        Deliver to
      </Text>
      {FIELDS.map(({ key, label, keyboard }) => (
        <View key={key}>
          <Text style={[styles.label, { color: theme.secondaryText }]}>
            {label}
          </Text>
          <TextInput
            style={[
              styles.input,
              { color: theme.primaryText, borderColor: theme.inputBorder },
            ]}
            accessibilityLabel={label}
            value={value[key]}
            onChangeText={(text) => onChange({ ...value, [key]: text })}
            keyboardType={keyboard}
            maxLength={DELIVERY_FIELD_MAX}
          />
        </View>
      ))}
      <Text style={[styles.note, { color: theme.secondaryText }]}>
        Shared with the shop so they can deliver your order.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16, marginTop: 8, gap: 10 },
  title: { fontSize: 16, fontWeight: "700" },
  label: { fontSize: 13, marginBottom: 4 },
  input: { borderWidth: 1, borderRadius: 10, padding: 10, fontSize: 15 },
  note: { fontSize: 12 },
});
