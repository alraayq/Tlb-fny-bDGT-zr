import React from "react";
import { View, StyleSheet, FlatList, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { useData } from "@/contexts/DataContext";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";
import { Dispute } from "@/types";

export default function AdminDisputesScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const { disputes, resolveDispute } = useData();

  const openDisputes = disputes.filter(d => d.status === "open" || d.status === "reviewing");

  const handleResolve = (dispute: Dispute) => {
    Alert.alert(
      "حل النزاع",
      "اختر القرار:",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "لصالح العميل",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await resolveDispute(dispute.id, "تم الحكم لصالح العميل");
            Alert.alert("تم", "تم حل النزاع لصالح العميل");
          },
        },
        {
          text: "لصالح الفني",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await resolveDispute(dispute.id, "تم الحكم لصالح الفني");
            Alert.alert("تم", "تم حل النزاع لصالح الفني");
          },
        },
      ]
    );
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

  const renderDispute = ({ item, index }: { item: Dispute; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
      <Card elevation={2} style={[styles.disputeCard, Shadows.md]}>
        <View style={styles.header}>
          <View style={[styles.statusBadge, { 
            backgroundColor: item.status === "open" ? AppColors.error + "20" : AppColors.warning + "20" 
          }]}>
            <ThemedText type="small" style={{ 
              color: item.status === "open" ? AppColors.error : AppColors.warning 
            }}>
              {item.status === "open" ? "مفتوح" : "قيد المراجعة"}
            </ThemedText>
          </View>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {formatDate(item.createdAt)}
          </ThemedText>
        </View>

        <View style={styles.orderInfo}>
          <Feather name="package" size={16} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
            طلب #{item.orderId.slice(-6)}
          </ThemedText>
        </View>

        <ThemedText style={styles.reason}>{item.reason}</ThemedText>

        <View style={styles.actions}>
          <Pressable
            onPress={() => handleResolve(item)}
            style={[styles.resolveButton, { backgroundColor: AppColors.primary }]}
          >
            <Feather name="check-circle" size={18} color="#FFF" />
            <ThemedText style={{ color: "#FFF", marginLeft: 8, fontWeight: "600" }}>
              حل النزاع
            </ThemedText>
          </Pressable>
          <Pressable
            style={[styles.viewButton, { borderColor: theme.border }]}
          >
            <Feather name="eye" size={18} color={theme.text} />
            <ThemedText style={{ marginLeft: 8 }}>عرض التفاصيل</ThemedText>
          </Pressable>
        </View>
      </Card>
    </Animated.View>
  );

  const renderEmpty = () => (
    <EmptyState
      image={require("../../../assets/images/empty-orders.png")}
      title="لا توجد نزاعات"
      description="لا توجد نزاعات مفتوحة حالياً"
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        data={openDisputes}
        keyExtractor={(item) => item.id}
        renderItem={renderDispute}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: insets.bottom + Spacing.xl,
          },
          openDisputes.length === 0 && styles.emptyContent,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  emptyContent: {
    flexGrow: 1,
  },
  disputeCard: {
    marginBottom: Spacing.md,
    padding: Spacing.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  orderInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  reason: {
    marginBottom: Spacing.lg,
    lineHeight: 24,
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  resolveButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  viewButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
});
