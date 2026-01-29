import React, { useState } from "react";
import { View, StyleSheet, FlatList, RefreshControl, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { OrderCard } from "@/components/OrderCard";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";

export default function TechHomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { getAvailableOrders, getOrdersByTechnician, refreshData } = useData();

  const [refreshing, setRefreshing] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  const availableOrders = getAvailableOrders();
  const myJobs = user ? getOrdersByTechnician(user.id) : [];
  const activeJobs = myJobs.filter(j => j.status === "accepted" || j.status === "in_progress");

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const toggleOnline = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsOnline(!isOnline);
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 100).springify()}>
      <OrderCard
        order={item}
        onPress={() => navigation.navigate("JobDetails", { orderId: item.id })}
      />
    </Animated.View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.statusRow}>
        <View style={styles.greeting}>
          <ThemedText type="h3">أهلاً {user?.name?.split(" ")[0] || "بك"}</ThemedText>
          <View style={[styles.statusBadge, { backgroundColor: isOnline ? AppColors.success + "20" : theme.backgroundSecondary }]}>
            <View style={[styles.statusDot, { backgroundColor: isOnline ? AppColors.success : theme.textSecondary }]} />
            <ThemedText type="small" style={{ color: isOnline ? AppColors.success : theme.textSecondary }}>
              {isOnline ? "متصل" : "غير متصل"}
            </ThemedText>
          </View>
        </View>
        <Pressable onPress={toggleOnline} style={[styles.toggleButton, { backgroundColor: isOnline ? AppColors.success : theme.backgroundSecondary }]}>
          <Feather name={isOnline ? "toggle-right" : "toggle-left"} size={28} color="#FFF" />
        </Pressable>
      </View>

      <Card elevation={2} style={[styles.earningsCard, Shadows.md]}>
        <View style={styles.earningsHeader}>
          <Feather name="trending-up" size={24} color={AppColors.success} />
          <ThemedText type="body" style={{ color: theme.textSecondary, marginLeft: Spacing.sm }}>
            أرباح اليوم
          </ThemedText>
        </View>
        <ThemedText type="h2" style={[styles.earningsAmount, { color: AppColors.primary }]}>
          {user?.walletBalance?.toLocaleString("ar-EG") || 0} ج.م
        </ThemedText>
        
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <ThemedText type="h4">{myJobs.filter(j => j.status === "completed").length}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>مكتمل</ThemedText>
          </View>
          <View style={styles.statItem}>
            <ThemedText type="h4">{activeJobs.length}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>جاري</ThemedText>
          </View>
          <View style={styles.statItem}>
            <View style={styles.ratingRow}>
              <Feather name="star" size={16} color={AppColors.gold} />
              <ThemedText type="h4" style={{ marginLeft: 4 }}>{user?.rating?.toFixed(1) || "5.0"}</ThemedText>
            </View>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>التقييم</ThemedText>
          </View>
        </View>
      </Card>

      {activeJobs.length > 0 ? (
        <View style={styles.activeSection}>
          <ThemedText type="h4" style={styles.sectionTitle}>المهام الحالية</ThemedText>
          {activeJobs.slice(0, 2).map((job, idx) => (
            <OrderCard
              key={job.id}
              order={job}
              onPress={() => navigation.navigate("JobDetails", { orderId: job.id })}
            />
          ))}
        </View>
      ) : null}

      <View style={styles.sectionHeader}>
        <ThemedText type="h4">طلبات متاحة</ThemedText>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {availableOrders.length} طلب
        </ThemedText>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <EmptyState
      image={require("../../../assets/images/empty-jobs.png")}
      title="لا توجد طلبات متاحة"
      description="سنقوم بإشعارك عند توفر طلبات جديدة في منطقتك"
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        data={isOnline ? availableOrders : []}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={isOnline ? renderEmpty : null}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
          availableOrders.length === 0 && styles.emptyContent,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={AppColors.primary}
          />
        }
      />

      {!isOnline ? (
        <View style={[styles.offlineOverlay, { backgroundColor: theme.backgroundDefault }]}>
          <Feather name="wifi-off" size={48} color={theme.textSecondary} />
          <ThemedText type="h4" style={{ marginTop: Spacing.lg }}>
            أنت غير متصل
          </ThemedText>
          <ThemedText style={{ color: theme.textSecondary, textAlign: "center" }}>
            قم بتفعيل الاتصال لاستلام طلبات جديدة
          </ThemedText>
        </View>
      ) : null}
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
  header: {
    marginBottom: Spacing.lg,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  greeting: {
    flex: 1,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.sm,
    alignSelf: "flex-start",
    gap: Spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  toggleButton: {
    width: 56,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  earningsCard: {
    marginBottom: Spacing.xl,
  },
  earningsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  earningsAmount: {
    marginBottom: Spacing.xl,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  statItem: {
    alignItems: "center",
    gap: Spacing.xs,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  activeSection: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  offlineOverlay: {
    position: "absolute",
    bottom: 120,
    left: Spacing.xl,
    right: Spacing.xl,
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
  },
});
