import { useTheme } from "@/components/ThemeContext";
import {
  OrderLifecycle,
  promisedAt,
  rejectionLabel,
  TimestampLike,
} from "@/src/canteen/orders";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

const STEPS = [
  { status: "pending", label: "Placed", at: "timestamp" },
  { status: "preparing", label: "Preparing", at: "acceptedAt" },
  { status: "delivering", label: "On the way", at: "dispatchedAt" },
  { status: "delivered", label: "Delivered", at: "deliveredAt" },
] as const;

const clock = (ms: number) =>
  new Date(ms).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

const clockOf = (t?: TimestampLike | null) => (t ? clock(t.toMillis()) : "");

function headline(order: OrderLifecycle): string | null {
  if (order.status === "pending") return "Waiting for the shop to accept";
  if (order.status !== "preparing" && order.status !== "delivering") return null;
  const due = promisedAt(order);
  if (due === null) return null;
  return due >= Date.now()
    ? `Expected by ${clock(due)}`
    : `Running late, was expected by ${clock(due)}`;
}

export function OrderTimeline({ order }: { order: OrderLifecycle }) {
  const { theme } = useTheme();

  if (order.status === "rejected" || order.status === "cancelled") {
    return (
      <View style={styles.closed}>
        <Ionicons name="close-circle" size={18} color="#EF4444" />
        <Text style={[styles.closedText, { color: theme.primaryText }]}>
          {order.status === "cancelled"
            ? "You cancelled this order"
            : rejectionLabel(order.rejectionReason)}
        </Text>
      </View>
    );
  }

  const current = STEPS.findIndex((step) => step.status === order.status);
  if (current === -1) return null;
  const message = headline(order);

  return (
    <View style={styles.container}>
      {message && (
        <Text style={[styles.headline, { color: theme.primaryText }]}>
          {message}
        </Text>
      )}
      <View style={styles.steps}>
        {STEPS.map((step, index) => {
          const reached = index <= current;
          return (
            <View
              key={step.status}
              style={styles.step}
              accessible
              accessibilityLabel={`${step.label}: ${
                index === current ? "current step" : reached ? "done" : "not yet"
              }`}
            >
              <Ionicons
                name={reached ? "checkmark-circle" : "ellipse-outline"}
                size={20}
                color={reached ? "#10B981" : theme.secondaryText}
              />
              <Text
                style={[
                  styles.label,
                  {
                    color: reached ? theme.primaryText : theme.secondaryText,
                    fontWeight: index === current ? "700" : "400",
                  },
                ]}
              >
                {step.label}
              </Text>
              <Text style={[styles.time, { color: theme.secondaryText }]}>
                {reached ? clockOf(order[step.at]) : ""}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 12 },
  headline: { fontSize: 14, fontWeight: "600", marginBottom: 10 },
  steps: { flexDirection: "row" },
  step: { flex: 1, alignItems: "center", gap: 2 },
  label: { fontSize: 11, textAlign: "center" },
  time: { fontSize: 10 },
  closed: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginVertical: 12,
  },
  closedText: { fontSize: 14, fontWeight: "600", flexShrink: 1 },
});
