import React from "react";
import { View, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";

interface WalletCardProps {
  balance: number;
  role: "client" | "technician";
  onDeposit?: () => void;
  onWithdraw?: () => void;
}

export function WalletCard({ balance, role, onDeposit, onWithdraw }: WalletCardProps) {
  return (
    <LinearGradient
      colors={[AppColors.primary, AppColors.primaryLight]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, Shadows.lg]}
    >
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Feather name="credit-card" size={28} color="#FFF" />
        </View>
        <ThemedText style={styles.label}>رصيد المحفظة</ThemedText>
      </View>

      <View style={styles.balanceContainer}>
        <ThemedText style={styles.currency}>ج.م</ThemedText>
        <ThemedText style={styles.balance}>{balance.toLocaleString("ar-EG")}</ThemedText>
      </View>

      <View style={styles.actions}>
        {role === "client" && onDeposit ? (
          <Button onPress={onDeposit} style={styles.actionButton}>
            <View style={styles.buttonContent}>
              <Feather name="plus" size={18} color={AppColors.primary} />
              <ThemedText style={styles.buttonText}>شحن الرصيد</ThemedText>
            </View>
          </Button>
        ) : null}
        {role === "technician" && onWithdraw ? (
          <Button onPress={onWithdraw} style={styles.actionButton}>
            <View style={styles.buttonContent}>
              <Feather name="arrow-down" size={18} color={AppColors.primary} />
              <ThemedText style={styles.buttonText}>سحب الأرباح</ThemedText>
            </View>
          </Button>
        ) : null}
      </View>

      <View style={styles.decoration}>
        <Feather name="shield" size={120} color="rgba(255,255,255,0.1)" />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.xl,
    overflow: "hidden",
    position: "relative",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  label: {
    fontSize: 16,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "500",
  },
  balanceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: Spacing.xl,
  },
  currency: {
    fontSize: 20,
    color: "rgba(255,255,255,0.9)",
    marginRight: Spacing.sm,
    fontWeight: "500",
  },
  balance: {
    fontSize: 48,
    fontWeight: "700",
    color: "#FFF",
  },
  actions: {
    flexDirection: "row",
  },
  actionButton: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  buttonText: {
    color: AppColors.primary,
    fontWeight: "600",
    marginLeft: Spacing.sm,
  },
  decoration: {
    position: "absolute",
    right: -20,
    bottom: -20,
  },
});
