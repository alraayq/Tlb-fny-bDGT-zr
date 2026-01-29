import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { useTheme } from "@/hooks/useTheme";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";
import { Order, CATEGORIES } from "@/types";

interface OrderCardProps {
  order: Order;
  onPress: () => void;
  showOfferCount?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function OrderCard({ order, onPress, showOfferCount = false }: OrderCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);
  
  const category = CATEGORIES.find(c => c.id === order.category);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ar-EG", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        { backgroundColor: theme.backgroundDefault },
        Shadows.md,
        animatedStyle,
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: AppColors.primary + "15" }]}>
          <Feather name={category?.icon as any || "tool"} size={24} color={AppColors.primary} />
        </View>
        <View style={styles.headerText}>
          <ThemedText type="body" style={styles.title} numberOfLines={1}>
            {order.title}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {category?.nameAr || "أخرى"}
          </ThemedText>
        </View>
        <StatusBadge status={order.status} size="sm" />
      </View>

      <ThemedText type="small" style={styles.description} numberOfLines={2}>
        {order.description}
      </ThemedText>

      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <Feather name="map-pin" size={14} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }} numberOfLines={1}>
            {order.location.address}
          </ThemedText>
        </View>
        <View style={styles.footerItem}>
          <Feather name="clock" size={14} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
            {formatDate(order.createdAt)}
          </ThemedText>
        </View>
      </View>

      {showOfferCount && order.offers.length > 0 ? (
        <View style={[styles.offerBadge, { backgroundColor: AppColors.secondary }]}>
          <Feather name="users" size={12} color="#FFF" />
          <ThemedText style={styles.offerText}>
            {order.offers.length} عرض
          </ThemedText>
        </View>
      ) : null}

      {order.finalPrice ? (
        <View style={styles.priceContainer}>
          <ThemedText type="h4" style={{ color: AppColors.primary }}>
            {order.finalPrice} ج.م
          </ThemedText>
        </View>
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontWeight: "600",
    marginBottom: 2,
  },
  description: {
    marginBottom: Spacing.md,
    lineHeight: 20,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  offerBadge: {
    position: "absolute",
    top: Spacing.md,
    left: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  offerText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  priceContainer: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
    alignItems: "flex-end",
  },
});
