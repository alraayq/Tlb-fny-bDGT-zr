import { Platform } from "react-native";

export const AppColors = {
  primary: "#1B5E20",
  primaryLight: "#2E7D32",
  primaryDark: "#0D3F14",
  secondary: "#FF6F00",
  secondaryLight: "#FF8F00",
  success: "#43A047",
  warning: "#FFA726",
  error: "#E53935",
  gold: "#FFD700",
  goldLight: "#FFE44D",
};

export const Colors = {
  light: {
    text: "#212121",
    textSecondary: "#757575",
    buttonText: "#FFFFFF",
    tabIconDefault: "#687076",
    tabIconSelected: AppColors.primary,
    link: AppColors.primary,
    backgroundRoot: "#FAFAFA",
    backgroundDefault: "#FFFFFF",
    backgroundSecondary: "#F5F5F5",
    backgroundTertiary: "#EEEEEE",
    border: "#E0E0E0",
    cardShadow: "rgba(0,0,0,0.08)",
  },
  dark: {
    text: "#ECEDEE",
    textSecondary: "#9BA1A6",
    buttonText: "#FFFFFF",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: AppColors.primaryLight,
    link: AppColors.primaryLight,
    backgroundRoot: "#121212",
    backgroundDefault: "#1E1E1E",
    backgroundSecondary: "#2A2A2A",
    backgroundTertiary: "#363636",
    border: "#404040",
    cardShadow: "rgba(0,0,0,0.3)",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 52,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "400" as const,
  },
  link: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "500" as const,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "Cairo_400Regular",
    semiBold: "Cairo_600SemiBold",
    bold: "Cairo_700Bold",
    mono: "ui-monospace",
  },
  android: {
    sans: "Cairo_400Regular",
    semiBold: "Cairo_600SemiBold",
    bold: "Cairo_700Bold",
    mono: "monospace",
  },
  default: {
    sans: "Cairo_400Regular",
    semiBold: "Cairo_600SemiBold",
    bold: "Cairo_700Bold",
    mono: "monospace",
  },
  web: {
    sans: "Cairo_400Regular, system-ui, -apple-system, sans-serif",
    semiBold: "Cairo_600SemiBold, system-ui, -apple-system, sans-serif",
    bold: "Cairo_700Bold, system-ui, -apple-system, sans-serif",
    mono: "monospace",
  },
});

export const Shadows = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
};
