import React, { useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { PointsCard } from "@/components/PointsCard";
import { Card } from "@/components/Card";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";

const MAX_ADS_PER_DAY = 10;
const POINTS_PER_AD = 5;
const POINTS_TO_CASH = 1000;
const CASH_VALUE = 100;

export default function ClientAdsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { user, updateUser } = useAuth();
  const { addTransaction } = useData();

  const [isWatching, setIsWatching] = useState(false);

  const handleWatchAd = async () => {
    if ((user?.adsWatchedToday || 0) >= MAX_ADS_PER_DAY) {
      Alert.alert("تنبيه", "لقد وصلت للحد الأقصى من الإعلانات اليوم");
      return;
    }

    setIsWatching(true);
    
    await new Promise((resolve) => setTimeout(resolve, 3000));

    await updateUser({
      points: (user?.points || 0) + POINTS_PER_AD,
      adsWatchedToday: (user?.adsWatchedToday || 0) + 1,
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsWatching(false);
    
    Alert.alert(
      "مبروك!",
      `حصلت على ${POINTS_PER_AD} نقاط\nإجمالي نقاطك: ${(user?.points || 0) + POINTS_PER_AD}`
    );
  };

  const handleConvertPoints = async () => {
    if ((user?.points || 0) < POINTS_TO_CASH) {
      Alert.alert("تنبيه", `تحتاج ${POINTS_TO_CASH} نقطة على الأقل للتحويل`);
      return;
    }

    Alert.alert(
      "تحويل النقاط",
      `هل تريد تحويل ${POINTS_TO_CASH} نقطة إلى ${CASH_VALUE} ج.م؟`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "تحويل",
          onPress: async () => {
            await updateUser({
              points: (user?.points || 0) - POINTS_TO_CASH,
              walletBalance: (user?.walletBalance || 0) + CASH_VALUE,
            });

            await addTransaction({
              userId: user!.id,
              type: "points_conversion",
              amount: CASH_VALUE,
              description: `تحويل ${POINTS_TO_CASH} نقطة إلى رصيد`,
              status: "completed",
            });

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert("تم بنجاح", `تم إضافة ${CASH_VALUE} ج.م إلى محفظتك`);
          },
        },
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
            paddingBottom: tabBarHeight + Spacing.xl,
          },
        ]}
      >
        <ThemedText type="h3" style={styles.title}>
          مركز الإعلانات
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          شاهد إعلانات واكسب نقاط
        </ThemedText>

        <PointsCard
          points={user?.points || 0}
          adsWatchedToday={user?.adsWatchedToday || 0}
          maxAdsPerDay={MAX_ADS_PER_DAY}
          onWatchAd={handleWatchAd}
          onConvert={handleConvertPoints}
        />

        <Card elevation={2} style={[styles.infoCard, Shadows.md]}>
          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: AppColors.gold + "20" }]}>
              <Feather name="gift" size={24} color={AppColors.gold} />
            </View>
            <View style={styles.infoText}>
              <ThemedText type="body" style={{ fontWeight: "600" }}>
                كيف تعمل النقاط؟
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                شاهد إعلان = {POINTS_PER_AD} نقاط
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {POINTS_TO_CASH} نقطة = {CASH_VALUE} ج.م
              </ThemedText>
            </View>
          </View>
        </Card>

        <Card elevation={2} style={[styles.infoCard, Shadows.md]}>
          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: AppColors.secondary + "20" }]}>
              <Feather name="tv" size={24} color={AppColors.secondary} />
            </View>
            <View style={styles.infoText}>
              <ThemedText type="body" style={{ fontWeight: "600" }}>
                الحد اليومي
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                يمكنك مشاهدة حتى {MAX_ADS_PER_DAY} إعلانات يومياً
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                يتجدد الحد كل يوم في منتصف الليل
              </ThemedText>
            </View>
          </View>
        </Card>

        {isWatching ? (
          <View style={[styles.watchingOverlay, { backgroundColor: theme.backgroundDefault }]}>
            <Feather name="tv" size={48} color={AppColors.primary} />
            <ThemedText type="h4" style={styles.watchingText}>
              جاري مشاهدة الإعلان...
            </ThemedText>
            <ThemedText style={{ color: theme.textSecondary }}>
              يرجى الانتظار
            </ThemedText>
          </View>
        ) : null}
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
    marginBottom: Spacing.xs,
  },
  subtitle: {
    marginBottom: Spacing.xl,
  },
  infoCard: {
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.lg,
  },
  infoText: {
    flex: 1,
    gap: 2,
  },
  watchingOverlay: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing["3xl"],
    borderRadius: BorderRadius.xl,
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  watchingText: {
    marginTop: Spacing.md,
  },
});
