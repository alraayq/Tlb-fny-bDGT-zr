import React, { useState } from "react";
import { View, StyleSheet, FlatList, Pressable, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { OrderCard } from "@/components/OrderCard";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { AppColors, BorderRadius, Spacing } from "@/constants/theme";
import { OrderStatus } from "@/types";

const TABS: { id: OrderStatus | "all"; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "pending", label: "في الانتظار" },
  { id: "accepted", label: "جاري التنفيذ" },
  { id: "completed", label: "مكتمل" },
];

export default function ClientOrdersScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { getOrdersByClient, refreshData } = useData();

  const [activeTab, setActiveTab] = useState<OrderStatus | "all">("all");
  const [refreshing, setRefreshing] = useState(false);

  const allOrders = user ? getOrdersByClient(user.id) : [];
  const filteredOrders = activeTab === "all"
    ? allOrders
    : allOrders.filter((o) =>
        activeTab === "pending"
          ? o.status === "pending" || o.status === "offers_received"
          : activeTab === "accepted"
          ? o.status === "accepted" || o.status === "in_progress"
          : o.status === activeTab
      );

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
      <OrderCard
        order={item}
        onPress={() => navigation.navigate("OrderDetails", { orderId: item.id })}
        showOfferCount
      />
    </Animated.View>
  );

  const renderEmpty = () => (
    <EmptyState
      image={require("../../../assets/images/empty-orders.png")}
      title="لا توجد طلبات"
      description="لم يتم العثور على طلبات في هذه الفئة"
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View style={[styles.tabsContainer, { paddingTop: headerHeight + Spacing.lg }]}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={TABS}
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
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: tabBarHeight + Spacing.xl },
          filteredOrders.length === 0 && styles.emptyContent,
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabsContainer: {
    paddingBottom: Spacing.md,
  },
  tabs: {
    paddingHorizontal: Spacing.lg,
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
    paddingTop: Spacing.md,
  },
  emptyContent: {
    flexGrow: 1,
  },
});
