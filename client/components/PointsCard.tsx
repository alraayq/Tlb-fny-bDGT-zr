import React from "react";
import { View, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
  withDelay,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";

interface PointsCardProps {
  points: number;
  adsWatchedToday: number;
  maxAdsPerDay: number;
  onWatchAd: () => void;
  onConvert: () => void;
}

export function PointsCard({
  points,
  adsWatchedToday,
  maxAdsPerDay,
  onWatchAd,
  onConvert,
}: PointsCardProps) {
  const shimmer = useSharedValue(0);
  const canConvert = points >= 1000;
  const canWatchAd = adsWatchedToday < maxAdsPerDay;
  
  React.useEffect(() => {
    shimmer.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500 }),
        withDelay(500, withTiming(0, { duration: 1500 }))
      ),
      -1,
      false
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: 0.5 + shimmer.value * 0.5,
  }));

  const progressPercentage = Math.min((points / 1000) * 100, 100);

  return (
    <LinearGradient
      colors={[AppColors.gold, AppColors.goldLight]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, Shadows.lg]}
    >
      <View style={styles.header}>
        <Animated.View style={[styles.iconContainer, shimmerStyle]}>
          <Feather name="star" size={32} color="#FFF" />
        </Animated.View>
        <View style={styles.pointsInfo}>
          <ThemedText style={styles.pointsLabel}>نقاطك</ThemedText>
          <ThemedText style={styles.pointsValue}>{points}</ThemedText>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <ThemedText style={styles.progressLabel}>
            {points >= 1000 ? "يمكنك التحويل الآن!" : `${1000 - points} نقطة للتحويل`}
          </ThemedText>
          <ThemedText style={styles.progressLabel}>1000 = 100 ج.م</ThemedText>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
        </View>
      </View>

      <View style={styles.adsInfo}>
        <Feather name="tv" size={16} color="rgba(255,255,255,0.9)" />
        <ThemedText style={styles.adsText}>
          {adsWatchedToday}/{maxAdsPerDay} إعلان اليوم
        </ThemedText>
      </View>

      <View style={styles.actions}>
        <Button
          onPress={onWatchAd}
          disabled={!canWatchAd}
          style={[styles.button, styles.watchButton]}
        >
          مشاهدة إعلان (+5 نقاط)
        </Button>
        <Button
          onPress={onConvert}
          disabled={!canConvert}
          style={[styles.button, styles.convertButton, !canConvert && styles.disabledButton]}
        >
          تحويل للمحفظة
        </Button>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.lg,
  },
  pointsInfo: {
    flex: 1,
  },
  pointsLabel: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    marginBottom: 4,
  },
  pointsValue: {
    fontSize: 40,
    fontWeight: "700",
    color: "#FFF",
  },
  progressContainer: {
    marginBottom: Spacing.lg,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  progressLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.9)",
  },
  progressBar: {
    height: 8,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#FFF",
    borderRadius: BorderRadius.full,
  },
  adsInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  adsText: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    marginLeft: Spacing.sm,
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  button: {
    flex: 1,
  },
  watchButton: {
    backgroundColor: "rgba(255,255,255,0.95)",
  },
  convertButton: {
    backgroundColor: AppColors.primary,
  },
  disabledButton: {
    opacity: 0.5,
  },
});
