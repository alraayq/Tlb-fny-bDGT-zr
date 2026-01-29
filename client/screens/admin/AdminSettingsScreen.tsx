import React, { useState } from "react";
import { View, StyleSheet, Pressable, Switch, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";

interface SettingItem {
  id: string;
  icon: keyof typeof Feather.glyphMap;
  label: string;
  description: string;
  type: "toggle" | "action";
  value?: boolean;
  color?: string;
  onPress?: () => void;
}

export default function AdminSettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [settings, setSettings] = useState({
    maintenanceMode: false,
    newRegistrations: true,
    orderCreation: true,
    pointsSystem: true,
    adsSystem: true,
    autoFraudDetection: true,
  });

  const toggleSetting = (key: keyof typeof settings) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSettings({ ...settings, [key]: !settings[key] });
  };

  const settingsItems: SettingItem[][] = [
    [
      {
        id: "maintenance",
        icon: "tool",
        label: "وضع الصيانة",
        description: "إيقاف جميع العمليات مؤقتاً",
        type: "toggle",
        value: settings.maintenanceMode,
        color: AppColors.error,
      },
      {
        id: "registrations",
        icon: "user-plus",
        label: "تسجيلات جديدة",
        description: "السماح بتسجيل مستخدمين جدد",
        type: "toggle",
        value: settings.newRegistrations,
      },
      {
        id: "orders",
        icon: "package",
        label: "إنشاء الطلبات",
        description: "السماح بإنشاء طلبات جديدة",
        type: "toggle",
        value: settings.orderCreation,
      },
    ],
    [
      {
        id: "points",
        icon: "star",
        label: "نظام النقاط",
        description: "تفعيل نظام جمع النقاط",
        type: "toggle",
        value: settings.pointsSystem,
        color: AppColors.gold,
      },
      {
        id: "ads",
        icon: "tv",
        label: "نظام الإعلانات",
        description: "تفعيل مشاهدة الإعلانات",
        type: "toggle",
        value: settings.adsSystem,
      },
    ],
    [
      {
        id: "fraud",
        icon: "shield",
        label: "كشف الاحتيال التلقائي",
        description: "حظر الحسابات المشبوهة تلقائياً",
        type: "toggle",
        value: settings.autoFraudDetection,
        color: AppColors.primary,
      },
    ],
    [
      {
        id: "commission",
        icon: "percent",
        label: "نسبة العمولة",
        description: "5% من كل معاملة",
        type: "action",
        onPress: () => Alert.alert("نسبة العمولة", "النسبة الحالية: 5%\nلا يمكن تغييرها من التطبيق"),
      },
      {
        id: "backup",
        icon: "database",
        label: "نسخ احتياطي",
        description: "إنشاء نسخة احتياطية للبيانات",
        type: "action",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert("تم", "تم إنشاء نسخة احتياطية");
        },
      },
      {
        id: "cache",
        icon: "trash-2",
        label: "مسح الذاكرة المؤقتة",
        description: "تحرير مساحة التخزين",
        type: "action",
        color: AppColors.warning,
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert("تم", "تم مسح الذاكرة المؤقتة");
        },
      },
    ],
  ];

  const renderSettingItem = (item: SettingItem) => (
    <Pressable
      key={item.id}
      onPress={item.type === "action" ? item.onPress : undefined}
      style={[styles.settingItem, { backgroundColor: theme.backgroundDefault }]}
    >
      <View style={[styles.settingIcon, { backgroundColor: (item.color || AppColors.primary) + "15" }]}>
        <Feather name={item.icon} size={20} color={item.color || AppColors.primary} />
      </View>
      <View style={styles.settingInfo}>
        <ThemedText style={styles.settingLabel}>{item.label}</ThemedText>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {item.description}
        </ThemedText>
      </View>
      {item.type === "toggle" ? (
        <Switch
          value={item.value}
          onValueChange={() => {
            const key = item.id === "maintenance" ? "maintenanceMode" :
                       item.id === "registrations" ? "newRegistrations" :
                       item.id === "orders" ? "orderCreation" :
                       item.id === "points" ? "pointsSystem" :
                       item.id === "ads" ? "adsSystem" :
                       item.id === "fraud" ? "autoFraudDetection" : "maintenanceMode";
            toggleSetting(key as keyof typeof settings);
          }}
          trackColor={{ false: theme.border, true: AppColors.primary }}
          thumbColor="#FFF"
        />
      ) : (
        <Feather name="chevron-left" size={20} color={theme.textSecondary} />
      )}
    </Pressable>
  );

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
        <ThemedText type="h3" style={styles.title}>
          إعدادات النظام
        </ThemedText>

        {settings.maintenanceMode ? (
          <Card elevation={2} style={[styles.warningCard, { backgroundColor: AppColors.error + "15" }]}>
            <Feather name="alert-triangle" size={24} color={AppColors.error} />
            <View style={styles.warningText}>
              <ThemedText style={{ color: AppColors.error, fontWeight: "600" }}>
                وضع الصيانة مفعّل
              </ThemedText>
              <ThemedText type="small" style={{ color: AppColors.error }}>
                التطبيق متوقف حالياً عن العمل للمستخدمين
              </ThemedText>
            </View>
          </Card>
        ) : null}

        {settingsItems.map((group, groupIndex) => (
          <View key={groupIndex} style={styles.settingsGroup}>
            {group.map(renderSettingItem)}
          </View>
        ))}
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
  title: {
    marginBottom: Spacing.xl,
  },
  warningCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    borderRadius: BorderRadius.lg,
  },
  warningText: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  settingsGroup: {
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    marginBottom: Spacing.xl,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontWeight: "600",
    marginBottom: 2,
  },
});
