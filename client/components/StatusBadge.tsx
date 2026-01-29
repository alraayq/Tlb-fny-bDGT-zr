import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { AppColors, BorderRadius, Spacing } from "@/constants/theme";
import { OrderStatus } from "@/types";

interface StatusBadgeProps {
  status: OrderStatus;
  size?: "sm" | "md";
}

const statusConfig: Record<OrderStatus, { label: string; bg: string; text: string }> = {
  pending: { label: "في الانتظار", bg: "#FFF3E0", text: "#E65100" },
  offers_received: { label: "تم استلام عروض", bg: "#E3F2FD", text: "#1565C0" },
  accepted: { label: "تم القبول", bg: "#E8F5E9", text: "#2E7D32" },
  in_progress: { label: "جاري التنفيذ", bg: "#FFF8E1", text: "#F57F17" },
  completed: { label: "مكتمل", bg: "#E8F5E9", text: "#1B5E20" },
  cancelled: { label: "ملغي", bg: "#FFEBEE", text: "#C62828" },
  disputed: { label: "نزاع", bg: "#FCE4EC", text: "#AD1457" },
};

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <View style={[
      styles.badge,
      { backgroundColor: config.bg },
      size === "sm" && styles.badgeSm,
    ]}>
      <ThemedText
        style={[
          styles.text,
          { color: config.text },
          size === "sm" && styles.textSm,
        ]}
      >
        {config.label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    alignSelf: "flex-start",
  },
  badgeSm: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  text: {
    fontSize: 14,
    fontWeight: "600",
  },
  textSm: {
    fontSize: 12,
  },
});
