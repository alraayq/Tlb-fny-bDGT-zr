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
import { useAuth } from "@/contexts/AuthContext";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";

interface SettingItem {
  id: string;
  icon: keyof typeof Feather.glyphMap;
  label: string;
  type: "toggle" | "action" | "select";
  value?: boolean | string;
  options?: string[];
  color?: string;
  onPress?: () => void;
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme, isDark } = useTheme();
  const { user, logout } = useAuth();

  const [settings, setSettings] = useState({
    notifications: true,
    sounds: true,
    vibration: true,
    darkMode: isDark,
    language: "العربية",
  });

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

  const settingsGroups: { title: string; items: SettingItem[] }[] = [
    {
      title: "الإشعارات",
      items: [
        {
          id: "notifications",
          icon: "bell",
          label: "الإشعارات",
          type: "toggle",
          value: settings.notifications,
        },
        {
          id: "sounds",
          icon: "volume-2",
          label: "الأصوات",
          type: "toggle",
          value: settings.sounds,
        },
        {
          id: "vibration",
          icon: "smartphone",
          label: "الاهتزاز",
          type: "toggle",
          value: settings.vibration,
        },
      ],
    },
    {
      title: "المظهر",
      items: [
        {
          id: "darkMode",
          icon: "moon",
          label: "الوضع الليلي",
          type: "toggle",
          value: settings.darkMode,
        },
        {
          id: "language",
          icon: "globe",
          label: "اللغة",
          type: "select",
          value: settings.language,
          options: ["العربية", "English"],
        },
      ],
    },
    {
      title: "الخصوصية والأمان",
      items: [
        {
          id: "privacy",
          icon: "shield",
          label: "سياسة الخصوصية",
          type: "action",
          onPress: () => {},
        },
        {
          id: "terms",
          icon: "file-text",
          label: "الشروط والأحكام",
          type: "action",
          onPress: () => {},
        },
        {
          id: "deleteAccount",
          icon: "trash-2",
          label: "حذف الحساب",
          type: "action",
          color: AppColors.error,
          onPress: () => {
            Alert.alert(
              "حذف الحساب",
              "هل أنت متأكد من حذف حسابك نهائياً؟ هذا الإجراء لا يمكن التراجع عنه.",
              [
                { text: "إلغاء", style: "cancel" },
                {
                  text: "حذف",
                  style: "destructive",
                  onPress: () => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                    logout();
                  },
                },
              ]
            );
          },
        },
      ],
    },
    {
      title: "الدعم",
      items: [
        {
          id: "help",
          icon: "help-circle",
          label: "مركز المساعدة",
          type: "action",
          onPress: () => {},
        },
        {
          id: "contact",
          icon: "mail",
          label: "تواصل معنا",
          type: "action",
          onPress: () => {},
        },
        {
          id: "rate",
          icon: "star",
          label: "قيّم التطبيق",
          type: "action",
          color: AppColors.gold,
          onPress: () => {},
        },
      ],
    },
  ];

  const toggleSetting = (key: keyof typeof settings) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSettings({ ...settings, [key]: !settings[key] });
  };

  const renderSettingItem = (item: SettingItem) => (
    <Pressable
      key={item.id}
      onPress={item.type === "action" ? item.onPress : undefined}
      style={[styles.settingItem, { backgroundColor: theme.backgroundDefault }]}
    >
      <View style={[styles.settingIcon, { backgroundColor: (item.color || AppColors.primary) + "15" }]}>
        <Feather name={item.icon} size={20} color={item.color || AppColors.primary} />
      </View>
      <ThemedText style={[styles.settingLabel, item.color && { color: item.color }]}>
        {item.label}
      </ThemedText>
      {item.type === "toggle" ? (
        <Switch
          value={item.value as boolean}
          onValueChange={() => toggleSetting(item.id as keyof typeof settings)}
          trackColor={{ false: theme.border, true: AppColors.primary }}
          thumbColor="#FFF"
        />
      ) : item.type === "select" ? (
        <View style={styles.selectValue}>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {item.value}
          </ThemedText>
          <Feather name="chevron-left" size={18} color={theme.textSecondary} />
        </View>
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
        {settingsGroups.map((group) => (
          <View key={group.title} style={styles.group}>
            <ThemedText type="small" style={[styles.groupTitle, { color: theme.textSecondary }]}>
              {group.title}
            </ThemedText>
            <View style={styles.groupItems}>
              {group.items.map(renderSettingItem)}
            </View>
          </View>
        ))}

        <Pressable onPress={handleLogout} style={[styles.logoutButton, { backgroundColor: AppColors.error + "10" }]}>
          <Feather name="log-out" size={20} color={AppColors.error} />
          <ThemedText style={{ color: AppColors.error, marginLeft: Spacing.sm, fontWeight: "600" }}>
            تسجيل الخروج
          </ThemedText>
        </Pressable>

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
  group: {
    marginBottom: Spacing.xl,
  },
  groupTitle: {
    marginBottom: Spacing.sm,
    marginLeft: Spacing.sm,
    textTransform: "uppercase",
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  groupItems: {
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  settingLabel: {
    flex: 1,
    fontWeight: "500",
  },
  selectValue: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.lg,
  },
  version: {
    textAlign: "center",
    marginTop: Spacing.xl,
    fontSize: 12,
  },
});
