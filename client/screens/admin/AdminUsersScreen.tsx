import React, { useState } from "react";
import { View, StyleSheet, FlatList, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { Avatar } from "@/components/Avatar";
import { Input } from "@/components/Input";
import { useTheme } from "@/hooks/useTheme";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";

const MOCK_USERS = [
  { id: "1", name: "أحمد محمد", phone: "01012345678", role: "client", isBanned: false, rating: 4.8, ordersCount: 12 },
  { id: "2", name: "محمد علي", phone: "01123456789", role: "technician", isBanned: false, rating: 4.9, ordersCount: 45 },
  { id: "3", name: "سارة أحمد", phone: "01234567890", role: "client", isBanned: true, rating: 3.2, ordersCount: 3 },
  { id: "4", name: "خالد عبدالله", phone: "01098765432", role: "technician", isBanned: false, rating: 5.0, ordersCount: 89 },
];

export default function AdminUsersScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "clients" | "technicians" | "banned">("all");
  const [users, setUsers] = useState(MOCK_USERS);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.includes(searchQuery) || user.phone.includes(searchQuery);
    const matchesTab = 
      activeTab === "all" ? true :
      activeTab === "clients" ? user.role === "client" :
      activeTab === "technicians" ? user.role === "technician" :
      activeTab === "banned" ? user.isBanned : true;
    return matchesSearch && matchesTab;
  });

  const handleBanUser = (userId: string) => {
    const user = users.find(u => u.id === userId);
    Alert.alert(
      user?.isBanned ? "فك الحظر" : "حظر المستخدم",
      user?.isBanned 
        ? `هل تريد فك الحظر عن ${user?.name}؟`
        : `هل تريد حظر ${user?.name}؟`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: user?.isBanned ? "فك الحظر" : "حظر",
          style: user?.isBanned ? "default" : "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            setUsers(users.map(u => 
              u.id === userId ? { ...u, isBanned: !u.isBanned } : u
            ));
          },
        },
      ]
    );
  };

  const renderUser = ({ item, index }: { item: typeof MOCK_USERS[0]; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
      <Card elevation={1} style={[styles.userCard, Shadows.sm]}>
        <View style={styles.userRow}>
          <Avatar size={48} name={item.name} />
          <View style={styles.userInfo}>
            <View style={styles.nameRow}>
              <ThemedText style={styles.userName}>{item.name}</ThemedText>
              {item.isBanned ? (
                <View style={[styles.bannedBadge, { backgroundColor: AppColors.error + "20" }]}>
                  <ThemedText type="small" style={{ color: AppColors.error }}>محظور</ThemedText>
                </View>
              ) : null}
            </View>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {item.phone} • {item.role === "client" ? "عميل" : "فني"}
            </ThemedText>
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Feather name="star" size={12} color={AppColors.gold} />
                <ThemedText type="small" style={{ marginLeft: 2 }}>{item.rating}</ThemedText>
              </View>
              <View style={styles.stat}>
                <Feather name="package" size={12} color={theme.textSecondary} />
                <ThemedText type="small" style={{ marginLeft: 2, color: theme.textSecondary }}>
                  {item.ordersCount}
                </ThemedText>
              </View>
            </View>
          </View>
          <Pressable
            onPress={() => handleBanUser(item.id)}
            style={[
              styles.actionButton,
              { backgroundColor: item.isBanned ? AppColors.success + "15" : AppColors.error + "15" },
            ]}
          >
            <Feather
              name={item.isBanned ? "unlock" : "lock"}
              size={18}
              color={item.isBanned ? AppColors.success : AppColors.error}
            />
          </Pressable>
        </View>
      </Card>
    </Animated.View>
  );

  const tabs = [
    { id: "all", label: "الكل" },
    { id: "clients", label: "العملاء" },
    { id: "technicians", label: "الفنيين" },
    { id: "banned", label: "المحظورين" },
  ] as const;

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View style={[styles.header, { paddingTop: headerHeight + Spacing.lg }]}>
        <Input
          placeholder="البحث بالاسم أو الهاتف..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon="search"
        />
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={tabs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.tabs}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setActiveTab(item.id)}
              style={[
                styles.tab,
                {
                  backgroundColor:
                    activeTab === item.id
                      ? AppColors.primary
                      : theme.backgroundSecondary,
                },
              ]}
            >
              <ThemedText
                style={[
                  styles.tabText,
                  { color: activeTab === item.id ? "#FFF" : theme.text },
                ]}
              >
                {item.label}
              </ThemedText>
            </Pressable>
          )}
        />
      </View>

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        renderItem={renderUser}
        contentContainerStyle={styles.content}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  tabs: {
    gap: Spacing.sm,
  },
  tab: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  userCard: {
    marginBottom: Spacing.sm,
    padding: Spacing.md,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  userInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  userName: {
    fontWeight: "600",
  },
  bannedBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
