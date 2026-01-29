import React from "react";
import { View, StyleSheet, FlatList, Pressable, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeInDown,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { OrderCard } from "@/components/OrderCard";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ClientHomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { orders, getOrdersByClient, refreshData, isLoading } = useData();
  
  const [refreshing, setRefreshing] = React.useState(false);
  const fabScale = useSharedValue(1);

  const myOrders = user ? getOrdersByClient(user.id) : [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const handleCreateOrder = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("CreateOrder");
  };

  const fabAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 100).springify()}>
      <OrderCard
        order={item}
        onPress={() => navigation.navigate("OrderDetails", { orderId: item.id })}
        showOfferCount
      />
    </Animated.View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <ThemedText type="h3" style={styles.greeting}>
        أهلاً {user?.name?.split(" ")[0] || "بك"}
      </ThemedText>
      <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
        ماذا تحتاج اليوم؟
      </ThemedText>

      <Card
        elevation={2}
        style={[styles.statsCard, Shadows.md]}
        onPress={handleCreateOrder}
      >
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: AppColors.primary + "15" }]}>
              <Feather name="check-circle" size={24} color={AppColors.primary} />
            </View>
            <ThemedText type="h4">{myOrders.filter(o => o.status === "completed").length}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>مكتمل</ThemedText>
          </View>
          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: AppColors.warning + "15" }]}>
              <Feather name="clock" size={24} color={AppColors.warning} />
            </View>
            <ThemedText type="h4">{myOrders.filter(o => o.status === "pending" || o.status === "offers_received").length}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>قيد الانتظار</ThemedText>
          </View>
          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: AppColors.secondary + "15" }]}>
              <Feather name="star" size={24} color={AppColors.secondary} />
            </View>
            <ThemedText type="h4">{user?.rating?.toFixed(1) || "5.0"}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>تقييمك</ThemedText>
          </View>
        </View>
      </Card>

      <View style={styles.sectionHeader}>
        <ThemedText type="h4">طلباتي الأخيرة</ThemedText>
        <Pressable onPress={() => navigation.navigate("MyOrders")}>
          <ThemedText style={{ color: AppColors.primary }}>عرض الكل</ThemedText>
        </Pressable>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <EmptyState
      image={require("../../../assets/images/empty-orders.png")}
      title="لا توجد طلبات"
      description="أنشئ طلبك الأول واحصل على عروض من الفنيين المتخصصين"
      actionLabel="إنشاء طلب جديد"
      onAction={handleCreateOrder}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        data={myOrders.slice(0, 5)}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: tabBarHeight + Spacing["5xl"],
          },
          myOrders.length === 0 && styles.emptyContent,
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

      <AnimatedPressable
        onPress={handleCreateOrder}
        onPressIn={() => {
          fabScale.value = withSpring(0.95);
        }}
        onPressOut={() => {
          fabScale.value = withSpring(1);
        }}
        style={[
          styles.fab,
          { bottom: tabBarHeight + Spacing.xl },
          Shadows.lg,
          fabAnimatedStyle,
        ]}
      >
        <Feather name="plus" size={28} color="#FFF" />
      </AnimatedPressable>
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
  greeting: {
    marginBottom: Spacing.xs,
  },
  subtitle: {
    marginBottom: Spacing.xl,
  },
  statsCard: {
    marginBottom: Spacing.xl,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
    gap: Spacing.xs,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xs,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  fab: {
    position: "absolute",
    right: Spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: AppColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});
