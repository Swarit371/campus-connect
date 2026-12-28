import { useTheme } from "@/components/ThemeContext";
import { useToast } from "@/components/ToastContext";
import { rateOrder } from "@/src/canteen/orderActions";
import { canRate, OrderLifecycle } from "@/src/canteen/orders";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const STARS = [1, 2, 3, 4, 5];

interface Props {
  order: OrderLifecycle & { id: string };
  onRated?: () => void;
}

/** Rating form for a delivered order, or the stars already given. */
export function OrderRating({ order, onRated }: Props) {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const editable = canRate(order);
  if (!editable && order.rating === undefined) return null;
  const shown = order.rating ?? stars;

  const submit = async () => {
    try {
      setSaving(true);
      await rateOrder(order.id, stars, comment);
      showToast("Thanks for your feedback!", "success");
      onRated?.();
    } catch (error) {
      console.error("Error rating order:", error);
      showToast("Could not save your rating. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.primaryText }]}>
        {editable ? "How was this order?" : "Your rating"}
      </Text>
      <View style={styles.stars}>
        {STARS.map((star) => (
          <TouchableOpacity
            key={star}
            disabled={!editable || saving}
            onPress={() => setStars(star)}
            accessibilityRole="button"
            accessibilityLabel={`${star} star${star > 1 ? "s" : ""}`}
            accessibilityState={{ selected: star === shown }}
            hitSlop={6}
          >
            <Ionicons
              name={star <= shown ? "star" : "star-outline"}
              size={26}
              color="#F59E0B"
            />
          </TouchableOpacity>
        ))}
      </View>
      {editable && stars > 0 && (
        <>
          <TextInput
            style={[
              styles.input,
              { color: theme.primaryText, borderColor: theme.inputBorder },
            ]}
            placeholder="Anything the shop should know? (optional)"
            placeholderTextColor={theme.placeholder}
            value={comment}
            onChangeText={setComment}
            maxLength={300}
            multiline
          />
          <TouchableOpacity
            style={[styles.submit, saving && { opacity: 0.6 }]}
            onPress={submit}
            disabled={saving}
          >
            <Text style={styles.submitText}>
              {saving ? "Sending..." : "Submit rating"}
            </Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 12, gap: 8 },
  title: { fontSize: 14, fontWeight: "600" },
  stars: { flexDirection: "row", gap: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    minHeight: 44,
    fontSize: 14,
  },
  submit: {
    backgroundColor: "#4281ee",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  submitText: { color: "#FFFFFF", fontWeight: "700" },
});
