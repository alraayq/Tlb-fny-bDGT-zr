import React, { useState } from "react";
import { View, StyleSheet, Image, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { AppColors, BorderRadius, Spacing } from "@/constants/theme";
import { UserRole } from "@/types";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { login } = useAuth();
  const [phone, setPhone] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("client");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const roles: { id: UserRole; label: string; icon: keyof typeof Feather.glyphMap }[] = [
    { id: "client", label: "عميل", icon: "user" },
    { id: "technician", label: "فني", icon: "tool" },
    { id: "admin", label: "مسؤول", icon: "shield" },
  ];

  const handleLogin = async () => {
    if (phone.length < 10) {
      setError("رقم الهاتف غير صحيح");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await login(phone, selectedRole);
    } catch (e) {
      setError("حدث خطأ، يرجى المحاولة مرة أخرى");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing["3xl"], paddingBottom: insets.bottom + Spacing.xl },
        ]}
      >
        <View style={styles.logoContainer}>
          <Image
            source={require("../../../assets/images/icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <ThemedText type="h2" style={styles.title}>
            صيانتي
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
            منصة الخدمات المنزلية الموثوقة
          </ThemedText>
        </View>

        <View style={styles.roleSelector}>
          <ThemedText type="body" style={styles.roleLabel}>
            اختر نوع الحساب
          </ThemedText>
          <View style={styles.roleButtons}>
            {roles.map((role) => (
              <Pressable
                key={role.id}
                onPress={() => {
                  Haptics.selectionAsync();
                  setSelectedRole(role.id);
                }}
                style={[
                  styles.roleButton,
                  {
                    backgroundColor:
                      selectedRole === role.id
                        ? AppColors.primary
                        : theme.backgroundSecondary,
                    borderColor:
                      selectedRole === role.id ? AppColors.primary : theme.border,
                  },
                ]}
              >
                <Feather
                  name={role.icon}
                  size={24}
                  color={selectedRole === role.id ? "#FFF" : theme.textSecondary}
                />
                <ThemedText
                  style={[
                    styles.roleText,
                    { color: selectedRole === role.id ? "#FFF" : theme.text },
                  ]}
                >
                  {role.label}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.form}>
          <Input
            label="رقم الهاتف"
            placeholder="01XXXXXXXXX"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            leftIcon="phone"
            error={error}
            maxLength={11}
          />

          <Button
            onPress={handleLogin}
            disabled={isLoading || phone.length < 10}
            style={styles.loginButton}
          >
            {isLoading ? "جاري الدخول..." : "تسجيل الدخول"}
          </Button>
        </View>

        <View style={styles.footer}>
          <ThemedText style={[styles.footerText, { color: theme.textSecondary }]}>
            بتسجيلك، أنت توافق على
          </ThemedText>
          <Pressable>
            <ThemedText style={[styles.link, { color: AppColors.primary }]}>
              الشروط والأحكام
            </ThemedText>
          </Pressable>
        </View>
      </KeyboardAwareScrollViewCompat>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: Spacing["4xl"],
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: Spacing.lg,
  },
  title: {
    marginBottom: Spacing.sm,
    color: AppColors.primary,
  },
  subtitle: {
    textAlign: "center",
  },
  roleSelector: {
    marginBottom: Spacing["3xl"],
  },
  roleLabel: {
    textAlign: "center",
    marginBottom: Spacing.lg,
    fontWeight: "500",
  },
  roleButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  roleButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    gap: Spacing.sm,
  },
  roleText: {
    fontSize: 14,
    fontWeight: "600",
  },
  form: {
    marginBottom: Spacing["3xl"],
  },
  loginButton: {
    backgroundColor: AppColors.primary,
  },
  footer: {
    alignItems: "center",
  },
  footerText: {
    fontSize: 14,
    marginBottom: Spacing.xs,
  },
  link: {
    fontSize: 14,
    fontWeight: "600",
  },
});
