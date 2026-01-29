import React from "react";
import { View, StyleSheet, FlatList, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { WalletCard } from "@/components/WalletCard";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { AppColors, Spacing } from "@/constants/theme";
import { Transaction } from "@/types";

export default function TechWalletScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { user, updateUser } = useAuth();
  const { transactions, addTransaction } = useData();

  const userTransactions = transactions.filter((t) => t.userId === user?.id);

  const handleWithdraw = () => {
    if ((user?.walletBalance || 0) <= 0) {
      Alert.alert("تنبيه", "لا يوجد رصيد كافي للسحب");
      return;
    }

    Alert.prompt(
      "سحب الأرباح",
      `الرصيد المتاح: ${user?.walletBalance} ج.م\nأدخل المبلغ المراد سحبه`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "سحب عبر فودافون كاش",
          onPress: async (amount) => {
            const value = parseFloat(amount || "0");
            if (value <= 0 || value > (user?.walletBalance || 0)) {
              Alert.alert("خطأ", "يرجى إدخال مبلغ صحيح");
              return;
            }
            
            await addTransaction({
              userId: user!.id,
              type: "withdrawal",
              amount: value,
              description: "سحب أرباح - فودافون كاش",
              status: "completed",
            });
            
            await updateUser({
              walletBalance: (user?.walletBalance || 0) - value,
            });
            
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert("تم بنجاح", `تم طلب سحب ${value} ج.م\nسيتم التحويل خلال 24 ساعة`);
          },
        },
      ],
      "plain-text",
      "",
      "numeric"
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

  const getTransactionIcon = (type: Transaction["type"]) => {
    switch (type) {
      case "earning":
        return { name: "dollar-sign", color: AppColors.success };
      case "withdrawal":
        return { name: "arrow-up-circle", color: AppColors.secondary };
      case "commission":
        return { name: "percent", color: AppColors.warning };
      case "points_conversion":
        return { name: "star", color: AppColors.gold };
      default:
        return { name: "circle", color: theme.textSecondary };
    }
  };

  const renderTransaction = ({ item, index }: { item: Transaction; index: number }) => {
    const icon = getTransactionIcon(item.type);
    const isPositive = item.type === "earning" || item.type === "points_conversion";

    return (
      <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
        <Card elevation={1} style={styles.transactionCard}>
          <View style={styles.transactionRow}>
            <View style={[styles.transactionIcon, { backgroundColor: icon.color + "15" }]}>
              <Feather name={icon.name as any} size={20} color={icon.color} />
            </View>
            <View style={styles.transactionInfo}>
              <ThemedText style={styles.transactionDesc}>{item.description}</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {formatDate(item.createdAt)}
              </ThemedText>
            </View>
            <ThemedText
              type="body"
              style={[
                styles.transactionAmount,
                { color: isPositive ? AppColors.success : AppColors.secondary },
              ]}
            >
              {isPositive ? "+" : "-"}{item.amount} ج.م
            </ThemedText>
          </View>
        </Card>
      </Animated.View>
    );
  };

  const renderEmpty = () => (
    <EmptyState
      image={require("../../../assets/images/empty-wallet.png")}
      title="لا توجد معاملات"
      description="أكمل مهامك لبدء كسب الأرباح"
    />
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <WalletCard
        balance={user?.walletBalance || 0}
        role="technician"
        onWithdraw={handleWithdraw}
      />

      <Card elevation={1} style={styles.statsCard}>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Feather name="briefcase" size={20} color={AppColors.primary} />
            <ThemedText type="h4">{user?.completedJobs || 0}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>مهمة مكتملة</ThemedText>
          </View>
          <View style={styles.statItem}>
            <Feather name="star" size={20} color={AppColors.gold} />
            <ThemedText type="h4">{user?.rating?.toFixed(1) || "5.0"}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>التقييم</ThemedText>
          </View>
        </View>
      </Card>

      <View style={styles.sectionHeader}>
        <ThemedText type="h4">سجل المعاملات</ThemedText>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        data={userTransactions}
        keyExtractor={(item) => item.id}
        renderItem={renderTransaction}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
          userTransactions.length === 0 && styles.emptyContent,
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
  header: {
    marginBottom: Spacing.md,
  },
  statsCard: {
    marginBottom: Spacing.xl,
    padding: Spacing.lg,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
    gap: Spacing.xs,
  },
  sectionHeader: {
    marginBottom: Spacing.md,
  },
  transactionCard: {
    marginBottom: Spacing.sm,
    padding: Spacing.md,
  },
  transactionRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDesc: {
    fontWeight: "500",
    marginBottom: 2,
  },
  transactionAmount: {
    fontWeight: "700",
  },
});
