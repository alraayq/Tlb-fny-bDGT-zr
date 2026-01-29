import React, { useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";
import { COMMISSION_RATE } from "@/types";

export default function SubmitOfferScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { orders, submitOffer } = useData();

  const orderId = route.params?.orderId;
  const order = orders.find(o => o.id === orderId);

  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [note, setNote] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const priceValue = parseFloat(price) || 0;
  const commission = priceValue * COMMISSION_RATE;
  const earnings = priceValue - commission;

  const handleSubmit = async () => {
    if (!price || priceValue <= 0) {
      Alert.alert("خطأ", "يرجى إدخال سعر صحيح");
      return;
    }
    if (!duration) {
      Alert.alert("خطأ", "يرجى تحديد مدة التنفيذ");
      return;
    }

    setIsLoading(true);
    try {
      await submitOffer(orderId, {
        technicianId: user!.id,
        technicianName: user!.name,
        technicianRating: user!.rating,
        price: priceValue,
        duration,
        note: note || undefined,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("تم بنجاح", "تم إرسال عرضك بنجاح", [
        { text: "حسناً", onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert("خطأ", "حدث خطأ أثناء إرسال العرض");
    } finally {
      setIsLoading(false);
    }
  };

  if (!order) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>الطلب غير موجود</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
      >
        <ThemedText type="h3" style={styles.title}>
          تقديم عرض
        </ThemedText>

        <Card elevation={1} style={styles.orderCard}>
          <ThemedText type="body" style={{ fontWeight: "600" }}>
            {order.title}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>
            {order.description}
          </ThemedText>
        </Card>

        <Input
          label="السعر المقترح (ج.م)"
          placeholder="أدخل السعر"
          value={price}
          onChangeText={setPrice}
          keyboardType="numeric"
          leftIcon="dollar-sign"
        />

        {priceValue > 0 ? (
          <Card elevation={2} style={[styles.calculationCard, Shadows.sm]}>
            <View style={styles.calcRow}>
              <ThemedText style={{ color: theme.textSecondary }}>المبلغ الإجمالي</ThemedText>
              <ThemedText style={{ fontWeight: "600" }}>{priceValue.toFixed(2)} ج.م</ThemedText>
            </View>
            <View style={styles.calcRow}>
              <ThemedText style={{ color: AppColors.error }}>عمولة المنصة (5%)</ThemedText>
              <ThemedText style={{ color: AppColors.error }}>-{commission.toFixed(2)} ج.م</ThemedText>
            </View>
            <View style={[styles.calcRow, styles.totalRow]}>
              <ThemedText style={{ fontWeight: "700", color: AppColors.primary }}>صافي أرباحك</ThemedText>
              <ThemedText type="h4" style={{ color: AppColors.primary }}>{earnings.toFixed(2)} ج.م</ThemedText>
            </View>
          </Card>
        ) : null}

        <Input
          label="مدة التنفيذ المتوقعة"
          placeholder="مثال: ساعتين، يوم واحد"
          value={duration}
          onChangeText={setDuration}
          leftIcon="clock"
        />

        <View style={styles.textAreaContainer}>
          <ThemedText type="small" style={styles.label}>
            ملاحظات إضافية (اختياري)
          </ThemedText>
          <View
            style={[
              styles.textArea,
              { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
            ]}
          >
            <Input
              placeholder="أي ملاحظات للعميل..."
              value={note}
              onChangeText={setNote}
              multiline
              numberOfLines={3}
              style={styles.textInput}
            />
          </View>
        </View>

        <View style={[styles.infoCard, { backgroundColor: AppColors.warning + "15" }]}>
          <Feather name="alert-triangle" size={20} color={AppColors.warning} />
          <ThemedText style={[styles.infoText, { color: AppColors.warning }]}>
            سيتم خصم 5% من المبلغ كعمولة للمنصة عند إتمام الخدمة
          </ThemedText>
        </View>

        <Button
          onPress={handleSubmit}
          disabled={isLoading || !price || !duration}
          style={styles.submitButton}
        >
          {isLoading ? "جاري الإرسال..." : "إرسال العرض"}
        </Button>
      </KeyboardAwareScrollViewCompat>
    </ThemedView>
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
    marginBottom: Spacing.xl,
  },
  orderCard: {
    marginBottom: Spacing.xl,
    padding: Spacing.lg,
  },
  calculationCard: {
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
  },
  calcRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
    marginTop: Spacing.sm,
    paddingTop: Spacing.md,
  },
  textAreaContainer: {
    marginBottom: Spacing.lg,
  },
  label: {
    marginBottom: Spacing.sm,
    fontWeight: "500",
  },
  textArea: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.md,
  },
  textInput: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: AppColors.primary,
  },
});
