import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable, Image, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { AppColors, BorderRadius, Spacing, Shadows } from "@/constants/theme";
import { CATEGORIES } from "@/types";

export default function CreateOrderScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { createOrder } = useData();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handlePickImage = async () => {
    if (images.length >= 5) {
      Alert.alert("تنبيه", "الحد الأقصى 5 صور");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 5 - images.length,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImages([...images, ...result.assets.map((a) => a.uri)]);
    }
  };

  const handleRemoveImage = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert("خطأ", "يرجى إدخال عنوان الطلب");
      return;
    }
    if (!category) {
      Alert.alert("خطأ", "يرجى اختيار نوع الخدمة");
      return;
    }
    if (!description.trim()) {
      Alert.alert("خطأ", "يرجى وصف المشكلة");
      return;
    }

    setIsLoading(true);
    try {
      await createOrder({
        clientId: user!.id,
        clientName: user!.name,
        title,
        description,
        category,
        images,
        location: {
          latitude: 30.0444,
          longitude: 31.2357,
          address: "القاهرة، مصر",
        },
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (error) {
      Alert.alert("خطأ", "حدث خطأ أثناء إنشاء الطلب");
    } finally {
      setIsLoading(false);
    }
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
        <ThemedText type="h3" style={styles.title}>
          طلب خدمة جديدة
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          صف مشكلتك وسيتواصل معك الفنيون
        </ThemedText>

        <ThemedText type="body" style={styles.sectionTitle}>
          نوع الخدمة
        </ThemedText>
        <View style={styles.categoriesGrid}>
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => {
                Haptics.selectionAsync();
                setCategory(cat.id);
              }}
              style={[
                styles.categoryItem,
                {
                  backgroundColor:
                    category === cat.id
                      ? AppColors.primary
                      : theme.backgroundSecondary,
                  borderColor:
                    category === cat.id ? AppColors.primary : theme.border,
                },
              ]}
            >
              <Feather
                name={cat.icon as any}
                size={24}
                color={category === cat.id ? "#FFF" : theme.textSecondary}
              />
              <ThemedText
                style={[
                  styles.categoryText,
                  { color: category === cat.id ? "#FFF" : theme.text },
                ]}
              >
                {cat.nameAr}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        <Input
          label="عنوان الطلب"
          placeholder="مثال: إصلاح تسريب مياه"
          value={title}
          onChangeText={setTitle}
          leftIcon="edit-3"
        />

        <View style={styles.textAreaContainer}>
          <ThemedText type="small" style={styles.label}>
            وصف المشكلة
          </ThemedText>
          <View
            style={[
              styles.textArea,
              { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
            ]}
          >
            <Feather
              name="file-text"
              size={20}
              color={theme.textSecondary}
              style={styles.textAreaIcon}
            />
            <Input
              placeholder="اشرح المشكلة بالتفصيل..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              style={styles.textInput}
            />
          </View>
        </View>

        <View style={styles.imagesSection}>
          <ThemedText type="small" style={styles.label}>
            صور المشكلة (اختياري)
          </ThemedText>
          <View style={styles.imagesGrid}>
            {images.map((uri, index) => (
              <View key={index} style={styles.imageContainer}>
                <Image source={{ uri }} style={styles.image} />
                <Pressable
                  onPress={() => handleRemoveImage(index)}
                  style={styles.removeImageButton}
                >
                  <Feather name="x" size={16} color="#FFF" />
                </Pressable>
              </View>
            ))}
            {images.length < 5 ? (
              <Pressable
                onPress={handlePickImage}
                style={[
                  styles.addImageButton,
                  { backgroundColor: theme.backgroundSecondary, borderColor: theme.border },
                ]}
              >
                <Feather name="camera" size={24} color={theme.textSecondary} />
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  إضافة صورة
                </ThemedText>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={[styles.infoCard, { backgroundColor: AppColors.primary + "10" }]}>
          <Feather name="info" size={20} color={AppColors.primary} />
          <ThemedText style={[styles.infoText, { color: AppColors.primary }]}>
            سيتم خصم عمولة 5% من المبلغ المتفق عليه عند إتمام الخدمة
          </ThemedText>
        </View>

        <Button
          onPress={handleSubmit}
          disabled={isLoading || !title || !category || !description}
          style={styles.submitButton}
        >
          {isLoading ? "جاري الإرسال..." : "إرسال الطلب"}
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
    marginBottom: Spacing.xs,
  },
  subtitle: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontWeight: "600",
    marginBottom: Spacing.md,
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  categoryItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "500",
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
    flexDirection: "row",
    alignItems: "flex-start",
  },
  textAreaIcon: {
    marginTop: Spacing.xs,
    marginRight: Spacing.md,
  },
  textInput: {
    flex: 1,
    minHeight: 100,
    textAlignVertical: "top",
  },
  imagesSection: {
    marginBottom: Spacing.xl,
  },
  imagesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  imageContainer: {
    position: "relative",
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.md,
  },
  removeImageButton: {
    position: "absolute",
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: AppColors.error,
    alignItems: "center",
    justifyContent: "center",
  },
  addImageButton: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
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
