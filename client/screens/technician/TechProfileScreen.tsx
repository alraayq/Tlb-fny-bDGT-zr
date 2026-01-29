import React from "react";
import { View, StyleSheet, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Avatar } from "@/components/Avatar";
import { Card } from "@/components/Card";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";

interface MenuItem {
  id: string;
  icon: keyof typeof Feather.glyphMap;
  label: string;
  onPress: () => void;
  color?: string;
}

export default function TechProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      "تسجيل الخروج",
      "هل أنت متأكد من تسجيل الخروج؟",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "خروج",
          style: "destructive",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await logout();
          },
        },
      ]
    );
  };

  const menuItems: MenuItem[] = [
    {
      id: "jobs",
      icon: "briefcase",
      label: "أعمالي",
      onPress: () => navigation.navigate("TechJobsTab"),
    },
    {
      id: "wallet",
      icon: "credit-card",
      label: "المحفظة",
      onPress: () => navigation.navigate("TechWalletTab"),
    },
    {
      id: "skills",
      icon: "award",
      label: "مهاراتي",
      onPress: () => {},
    },
    {
      id: "availability",
      icon: "calendar",
      label: "أوقات العمل",
      onPress: () => {},
    },
    {
      id: "notifications",
      icon: "bell",
      label: "الإشعارات",
      onPress: () => {},
    },
    {
      id: "settings",
      icon: "settings",
      label: "الإعدادات",
      onPress: () => navigation.navigate("Settings"),
    },
    {
      id: "emergency",
      icon: "alert-circle",
      label: "زر الطوارئ",
      onPress: () => Alert.alert("طوارئ", "سيتم مشاركة موقعك مع جهات الطوارئ"),
      color: AppColors.error,
    },
    {
      id: "logout",
      icon: "log-out",
      label: "تسجيل الخروج",
      onPress: handleLogout,
      color: AppColors.error,
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
        ]}
      >
        <Card elevation={2} style={[styles.profileCard, Shadows.md]}>
          <View style={styles.verifiedBadge}>
            <Feather name="check-circle" size={16} color={AppColors.success} />
            <ThemedText type="small" style={{ color: AppColors.success, marginLeft: 4 }}>
              موثق
            </ThemedText>
          </View>
          
          <Avatar size={80} name={user?.name} />
          <ThemedText type="h4" style={styles.name}>
            {user?.name || "فني"}
          </ThemedText>
          <ThemedText style={[styles.phone, { color: theme.textSecondary }]}>
            {user?.phone}
          </ThemedText>
          
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <ThemedText type="h4" style={{ color: AppColors.primary }}>
                {user?.completedJobs || 0}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                مهمة مكتملة
              </ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <View style={styles.ratingRow}>
                <Feather name="star" size={16} color={AppColors.gold} />
                <ThemedText type="h4" style={{ marginLeft: 4 }}>
                  {user?.rating?.toFixed(1) || "5.0"}
                </ThemedText>
              </View>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                التقييم
              </ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <ThemedText type="h4" style={{ color: AppColors.success }}>
                {user?.walletBalance?.toLocaleString() || 0}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                ج.م أرباح
              </ThemedText>
            </View>
          </View>
        </Card>

        <View style={styles.menuSection}>
          {menuItems.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => {
                Haptics.selectionAsync();
                item.onPress();
              }}
              style={({ pressed }) => [
                styles.menuItem,
                { backgroundColor: pressed ? theme.backgroundSecondary : theme.backgroundDefault },
              ]}
            >
              <View style={[styles.menuIcon, { backgroundColor: (item.color || AppColors.primary) + "15" }]}>
                <Feather name={item.icon} size={20} color={item.color || AppColors.primary} />
              </View>
              <ThemedText style={[styles.menuLabel, item.color && { color: item.color }]}>
                {item.label}
              </ThemedText>
              <Feather name="chevron-left" size={20} color={theme.textSecondary} />
            </Pressable>
          ))}
        </View>

        <ThemedText style={[styles.version, { color: theme.textSecondary }]}>
          الإصدار 1.0.0
        </ThemedText>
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
  profileCard: {
    alignItems: "center",
    marginBottom: Spacing.xl,
    paddingVertical: Spacing.xl,
    position: "relative",
  },
  verifiedBadge: {
    position: "absolute",
    top: Spacing.lg,
    right: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: AppColors.success + "15",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  name: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  phone: {
    marginBottom: Spacing.xl,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  divider: {
    width: 1,
    height: 40,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  menuSection: {
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  menuLabel: {
    flex: 1,
    fontWeight: "500",
  },
  version: {
    textAlign: "center",
    marginTop: Spacing.xl,
    fontSize: 12,
  },
});
