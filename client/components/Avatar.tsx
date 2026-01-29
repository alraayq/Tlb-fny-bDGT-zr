import React from "react";
import { View, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { AppColors, BorderRadius } from "@/constants/theme";

interface AvatarProps {
  uri?: string;
  size?: number;
  name?: string;
}

export function Avatar({ uri, size = 48, name }: AvatarProps) {
  const { theme } = useTheme();
  
  const getInitials = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
        contentFit="cover"
      />
    );
  }

  return (
    <View
      style={[
        styles.placeholder,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: AppColors.primary,
        },
      ]}
    >
      {name ? (
        <View style={styles.initialsContainer}>
          <Feather name="user" size={size * 0.5} color="#FFFFFF" />
        </View>
      ) : (
        <Feather name="user" size={size * 0.5} color="#FFFFFF" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: "#E0E0E0",
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  initialsContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
});
