import React from "react";
import { View, StyleSheet, Image, Alert, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { StatusBadge } from "@/components/StatusBadge";
import { Avatar } from "@/components/Avatar";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";
import { CATEGORIES, COMMISSION_RATE } from "@/types";

export default function OrderDetailsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { orders, acceptOffer, completeOrder, cancelOrder, createDispute } = useData();

  const orderId = route.params?.orderId;
  const order = orders.find(o => o.id === orderId);
  const category = order ? CATEGORIES.find(c => c.id === order.category) : null;
  const isClient = user?.role === "client";
  const isTechnician = user?.role === "technician";
  const isAdmin = user?.role === "admin";

  if (!order) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>الطلب غير موجود</ThemedText>
      </ThemedView>
    );
  }

  const handleAcceptOffer = (offerId: string) => {
    Alert.alert(
      "قبول العرض",
      "هل أنت متأكد من قبول هذا العرض؟",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "قبول",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await acceptOffer(orderId, offerId);
          },
        },
      ]
    );
  };

  const handleComplete = () => {
    Alert.alert(
      "إتمام الخدمة",
      "هل تم إتمام الخدمة بنجاح؟",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "تأكيد الإتمام",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await completeOrder(orderId);
            Alert.alert("تم بنجاح", "تم إتمام الخدمة");
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    Alert.alert(
      "إلغاء الطلب",
      "هل أنت متأكد من إلغاء الطلب؟",
      [
        { text: "لا", style: "cancel" },
        {
          text: "نعم، إلغاء",
          style: "destructive",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await cancelOrder(orderId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleDispute = () => {
    Alert.prompt(
      "فتح نزاع",
      "اشرح سبب النزاع:",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "إرسال",
          onPress: async (reason) => {
            if (!reason?.trim()) {
              Alert.alert("خطأ", "يرجى إدخال سبب النزاع");
              return;
            }
            await createDispute({
              orderId,
              clientId: order.clientId,
              technicianId: order.technicianId!,
              reason,
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert("تم", "تم فتح النزاع وسيتم مراجعته");
          },
        },
      ],
      "plain-text"
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ar-EG", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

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
        <View style={styles.header}>
          <View style={[styles.categoryIcon, { backgroundColor: AppColors.primary + "15" }]}>
            <Feather name={category?.icon as any || "tool"} size={28} color={AppColors.primary} />
          </View>
          <View style={styles.headerInfo}>
            <ThemedText type="h4">{order.title}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {category?.nameAr || "أخرى"}
            </ThemedText>
          </View>
          <StatusBadge status={order.status} />
        </View>

        <Card elevation={1} style={styles.card}>
          <ThemedText type="body" style={styles.sectionTitle}>الوصف</ThemedText>
          <ThemedText style={{ lineHeight: 24 }}>{order.description}</ThemedText>
        </Card>

        <Card elevation={1} style={styles.card}>
          <ThemedText type="body" style={styles.sectionTitle}>الموقع</ThemedText>
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={16} color={AppColors.primary} />
            <ThemedText style={{ marginLeft: Spacing.sm }}>{order.location.address}</ThemedText>
          </View>
        </Card>

        {order.images.length > 0 ? (
          <Card elevation={1} style={styles.card}>
            <ThemedText type="body" style={styles.sectionTitle}>الصور</ThemedText>
            <View style={styles.imagesRow}>
              {order.images.map((uri, idx) => (
                <Image key={idx} source={{ uri }} style={styles.image} />
              ))}
            </View>
          </Card>
        ) : null}

        {order.finalPrice ? (
          <Card elevation={2} style={[styles.priceCard, Shadows.md]}>
            <ThemedText type="body" style={styles.sectionTitle}>تفاصيل السعر</ThemedText>
            <View style={styles.priceRow}>
              <ThemedText style={{ color: theme.textSecondary }}>المبلغ الأساسي</ThemedText>
              <ThemedText style={{ fontWeight: "600" }}>{order.finalPrice} ج.م</ThemedText>
            </View>
            <View style={styles.priceRow}>
              <ThemedText style={{ color: AppColors.error }}>عمولة المنصة (5%)</ThemedText>
              <ThemedText style={{ color: AppColors.error }}>
                -{(order.finalPrice * COMMISSION_RATE).toFixed(2)} ج.م
              </ThemedText>
            </View>
            <View style={[styles.priceRow, styles.totalRow]}>
              <ThemedText style={{ fontWeight: "700", color: AppColors.primary }}>الصافي للفني</ThemedText>
              <ThemedText type="h4" style={{ color: AppColors.primary }}>
                {(order.finalPrice * (1 - COMMISSION_RATE)).toFixed(2)} ج.م
              </ThemedText>
            </View>
          </Card>
        ) : null}

        {order.technicianId ? (
          <Card elevation={1} style={styles.card}>
            <ThemedText type="body" style={styles.sectionTitle}>الفني المختار</ThemedText>
            <View style={styles.techRow}>
              <Avatar size={48} name={order.technicianName} />
              <View style={styles.techInfo}>
                <ThemedText style={{ fontWeight: "600" }}>{order.technicianName}</ThemedText>
                <View style={styles.ratingRow}>
                  <Feather name="star" size={14} color={AppColors.gold} />
                  <ThemedText type="small" style={{ marginLeft: 4 }}>5.0</ThemedText>
                </View>
              </View>
              <Pressable style={[styles.chatButton, { backgroundColor: AppColors.primary }]}>
                <Feather name="message-circle" size={20} color="#FFF" />
              </Pressable>
            </View>
          </Card>
        ) : null}

        {isClient && (order.status === "pending" || order.status === "offers_received") && order.offers.length > 0 ? (
          <Card elevation={2} style={[styles.card, Shadows.md]}>
            <ThemedText type="body" style={styles.sectionTitle}>
              العروض ({order.offers.length})
            </ThemedText>
            {order.offers.map((offer) => (
              <View key={offer.id} style={styles.offerItem}>
                <View style={styles.offerHeader}>
                  <Avatar size={40} name={offer.technicianName} />
                  <View style={styles.offerInfo}>
                    <ThemedText style={{ fontWeight: "600" }}>{offer.technicianName}</ThemedText>
                    <View style={styles.ratingRow}>
                      <Feather name="star" size={12} color={AppColors.gold} />
                      <ThemedText type="small" style={{ marginLeft: 2 }}>{offer.technicianRating}</ThemedText>
                    </View>
                  </View>
                  <View style={styles.offerPrice}>
                    <ThemedText type="h4" style={{ color: AppColors.primary }}>{offer.price} ج.م</ThemedText>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>{offer.duration}</ThemedText>
                  </View>
                </View>
                {offer.note ? (
                  <ThemedText type="small" style={styles.offerNote}>{offer.note}</ThemedText>
                ) : null}
                <Button
                  onPress={() => handleAcceptOffer(offer.id)}
                  style={styles.acceptButton}
                >
                  قبول العرض
                </Button>
              </View>
            ))}
          </Card>
        ) : null}

        {isTechnician && (order.status === "pending" || order.status === "offers_received") ? (
          <Button
            onPress={() => navigation.navigate("SubmitOffer", { orderId })}
            style={styles.submitOfferButton}
          >
            تقديم عرض
          </Button>
        ) : null}

        <View style={styles.actions}>
          {(isClient || isTechnician) && order.status === "accepted" ? (
            <Button onPress={handleComplete} style={styles.completeButton}>
              تأكيد الإتمام
            </Button>
          ) : null}

          {isClient && order.status === "pending" ? (
            <Pressable onPress={handleCancel} style={styles.cancelButton}>
              <Feather name="x-circle" size={18} color={AppColors.error} />
              <ThemedText style={{ color: AppColors.error, marginLeft: 8 }}>إلغاء الطلب</ThemedText>
            </Pressable>
          ) : null}

          {(isClient || isTechnician) && (order.status === "accepted" || order.status === "in_progress") ? (
            <Pressable onPress={handleDispute} style={styles.disputeButton}>
              <Feather name="alert-triangle" size={18} color={AppColors.warning} />
              <ThemedText style={{ color: AppColors.warning, marginLeft: 8 }}>فتح نزاع</ThemedText>
            </Pressable>
          ) : null}
        </View>

        <ThemedText type="small" style={[styles.date, { color: theme.textSecondary }]}>
          تاريخ الإنشاء: {formatDate(order.createdAt)}
        </ThemedText>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  headerInfo: {
    flex: 1,
  },
  card: {
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
  },
  priceCard: {
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontWeight: "600",
    marginBottom: Spacing.md,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  imagesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.md,
  },
  priceRow: {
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
  techRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  techInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  chatButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  offerItem: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  offerHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  offerInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  offerPrice: {
    alignItems: "flex-end",
  },
  offerNote: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
    fontStyle: "italic",
  },
  acceptButton: {
    marginTop: Spacing.sm,
    backgroundColor: AppColors.primary,
  },
  submitOfferButton: {
    backgroundColor: AppColors.primary,
    marginBottom: Spacing.lg,
  },
  actions: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  completeButton: {
    backgroundColor: AppColors.success,
  },
  cancelButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: AppColors.error,
  },
  disputeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: AppColors.warning,
  },
  date: {
    textAlign: "center",
  },
});
