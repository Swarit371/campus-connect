import { useTheme } from "@/components/ThemeContext";
import type { ServiceHealth } from "@/src/canteen/orders";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

const percent = (v: number | null) =>
  v === null ? "No data" : `${Math.round(v * 100)}%`;
const minutes = (v: number | null) =>
  v === null ? "No data" : `${Math.round(v)} min`;

export function ServiceHealthCard({ health }: { health: ServiceHealth }) {
  const { theme } = useTheme();

  const rows = [
    ["Orders accepted", percent(health.acceptanceRate)],
    ["Typical time to accept", minutes(health.medianMinutesToAccept)],
    ["Typical time to deliver", minutes(health.medianMinutesToDeliver)],
    [
      "Student rating",
      health.averageRating === null
        ? "No data"
        : `${health.averageRating.toFixed(1)} / 5 (${health.ratingCount})`,
    ],
  ];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.inputBackground,
          borderColor: theme.inputBorder,
        },
      ]}
    >
      <Text style={[styles.title, { color: theme.text }]}>Service Health</Text>

      <Text style={[styles.hero, { color: theme.text }]}>
        {percent(health.onTimeRate)}
      </Text>
      <Text style={[styles.heroLabel, { color: theme.secondaryText }]}>
        {health.onTimeSample === 0
          ? "Delivered on time. Appears once orders accepted with a delivery time are delivered."
          : `Delivered on time, from ${health.onTimeSample} order${
              health.onTimeSample === 1 ? "" : "s"
            }`}
      </Text>

      {rows.map(([label, value]) => (
        <View
          key={label}
          style={[styles.row, { borderTopColor: theme.inputBorder }]}
        >
          <Text style={{ color: theme.secondaryText }}>{label}</Text>
          <Text style={[styles.value, { color: theme.text }]}>{value}</Text>
        </View>
      ))}

      {health.rejectionReasons.length > 0 && (
        <>
          <Text style={[styles.subtitle, { color: theme.text }]}>
            Why orders were rejected
          </Text>
          {health.rejectionReasons.map(({ label, count }) => (
            <View
              key={label}
              style={[styles.row, { borderTopColor: theme.inputBorder }]}
            >
              <Text style={{ color: theme.secondaryText }}>{label}</Text>
              <Text style={[styles.value, { color: theme.text }]}>{count}</Text>
            </View>
          ))}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  title: { fontSize: 16, fontWeight: "700" },
  hero: { fontSize: 32, fontWeight: "800", marginTop: 8 },
  heroLabel: { fontSize: 13, marginBottom: 12 },
  subtitle: { fontSize: 14, fontWeight: "700", marginTop: 16, marginBottom: 8 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  value: { fontWeight: "700" },
});
