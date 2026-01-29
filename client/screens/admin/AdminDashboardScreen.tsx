import React from "react";
import { View, StyleSheet, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";

interface QuickAction {
  id: string;
  icon: keyof typeof Feather.glyphMap;
  label: string;
  color: string;
  onPress: () => void;
}

export default function AdminDashboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { logout } = useAuth();
  const { orders, transactions, disputes } = useData();

  const stats = {
    totalOrders: orders.length,
    activeOrders: orders.filter(o => o.status === "pending" || o.status === "accepted" || o.status === "in_progress").length,
    completedOrders: orders.filter(o => o.status === "completed").length,
    openDisputes: disputes.filter(d => d.status === "open").length,
    totalRevenue: transactions
      .filter(t => t.type === "commission" && t.status === "completed")
      .reduce((sum, t) => sum + t.amount, 0),
  };

  const quickActions: QuickAction[] = [
    {
      id: "users",
      icon: "users",
      label: "إدارة المستخدمين",
      color: AppColors.primary,
      onPress: () => navigation.navigate("AdminUsers"),
    },
    {
      id: "orders",
      icon: "package",
      label: "مراقبة الطلبات",
      color: AppColors.secondary,
      onPress: () => navigation.navigate("AdminOrders"),
    },
    {
      id: "disputes",
      icon: "alert-triangle",
      label: "النزاعات",
      color: AppColors.warning,
      onPress: () => navigation.navigate("AdminDisputes"),
    },
    {
      id: "wallet",
      icon: "credit-card",
      label: "المعاملات المالية",
      color: AppColors.success,
      onPress: () => navigation.navigate("AdminWallet"),
    },
    {
      id: "ads",
      icon: "tv",
      label: "إدارة الإعلانات",
      color: AppColors.gold,
      onPress: () => navigation.navigate("AdminAds"),
    },
    {
      id: "settings",
      icon: "settings",
      label: "إعدادات النظام",
      color: "#6366F1",
      onPress: () => navigation.navigate("AdminSettings"),
    },
    {
      id: "audit",
      icon: "file-text",
      label: "سجل النظام",
      color: "#8B5CF6",
      onPress: () => navigation.navigate("AdminAudit"),
    },
    {
      id: "broadcast",
      icon: "radio",
      label: "رسالة بث",
      color: "#EC4899",
      onPress: () => Alert.alert("رسالة بث", "إرسال رسالة لجميع المستخدمين"),
    },
  ];

  const handleLogout = () => {
    Alert.alert(
      "تسجيل الخروج",
      "هل أنت متأكد؟",
      [
        { text: "إلغاء", style: "cancel" },
        { text: "خروج", style: "destructive", onPress: logout },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
      >
        <View style={styles.header}>
          <View>
            <ThemedText type="h3">لوحة التحكم</ThemedText>
            <ThemedText style={{ color: theme.textSecondary }}>مرحباً بك، المسؤول</ThemedText>
          </View>
          <View style={[styles.systemStatus, { backgroundColor: AppColors.success + "20" }]}>
            <View style={[styles.statusDot, { backgroundColor: AppColors.success }]} />
            <ThemedText type="small" style={{ color: AppColors.success }}>النظام يعمل</ThemedText>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <Card elevation={2} style={[styles.statCard, Shadows.md]}>
            <Feather name="package" size={24} color={AppColors.primary} />
            <ThemedText type="h3" style={{ marginTop: Spacing.sm }}>{stats.totalOrders}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>إجمالي الطلبات</ThemedText>
          </Card>
          <Card elevation={2} style={[styles.statCard, Shadows.md]}>
            <Feather name="clock" size={24} color={AppColors.secondary} />
            <ThemedText type="h3" style={{ marginTop: Spacing.sm }}>{stats.activeOrders}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>طلبات نشطة</ThemedText>
          </Card>
          <Card elevation={2} style={[styles.statCard, Shadows.md]}>
            <Feather name="check-circle" size={24} color={AppColors.success} />
            <ThemedText type="h3" style={{ marginTop: Spacing.sm }}>{stats.completedOrders}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>مكتملة</ThemedText>
          </Card>
          <Card elevation={2} style={[styles.statCard, Shadows.md]}>
            <Feather name="alert-triangle" size={24} color={AppColors.warning} />
            <ThemedText type="h3" style={{ marginTop: Spacing.sm }}>{stats.openDisputes}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>نزاعات مفتوحة</ThemedText>
          </Card>
        </View>

        <Card elevation={2} style={[styles.revenueCard, Shadows.lg]}>
          <View style={styles.revenueHeader}>
            <Feather name="trending-up" size={28} color={AppColors.success} />
            <View style={styles.revenueInfo}>
              <ThemedText style={{ color: theme.textSecondary }}>إجمالي الإيرادات</ThemedText>
              <ThemedText type="h2" style={{ color: AppColors.primary }}>
                {stats.totalRevenue.toLocaleString("ar-EG")} ج.م
              </ThemedText>
            </View>
          </View>
        </Card>

        <ThemedText type="h4" style={styles.sectionTitle}>
          الإجراءات السريعة
        </ThemedText>

        <View style={styles.actionsGrid}>
          {quickActions.map((action) => (
            <Pressable
              key={action.id}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                action.onPress();
              }}
              style={({ pressed }) => [
                styles.actionCard,
                { backgroundColor: pressed ? theme.backgroundSecondary : theme.backgroundDefault },
                Shadows.sm,
              ]}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color + "15" }]}>
                <Feather name={action.icon} size={24} color={action.color} />
              </View>
              <ThemedText type="small" style={styles.actionLabel}>
                {action.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={handleLogout}
          style={[styles.logoutButton, { backgroundColor: AppColors.error + "10" }]}
        >
          <Feather name="log-out" size={20} color={AppColors.error} />
          <ThemedText style={{ color: AppColors.error, marginLeft: Spacing.sm, fontWeight: "600" }}>
            تسجيل الخروج
          </ThemedText>
        </Pressable>
      </KeyboardAwareScrollViewCompat>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.xl,
  },
  systemStatus: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    width: "47%",
    padding: Spacing.lg,
    alignItems: "center",
  },
  revenueCard: {
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  revenueHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  revenueInfo: {
    marginLeft: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  actionCard: {
    width: "47%",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  actionLabel: {
    fontWeight: "500",
    textAlign: "center",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.md,
  },
});
