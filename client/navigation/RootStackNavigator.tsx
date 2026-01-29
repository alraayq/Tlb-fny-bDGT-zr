import React from "react";
import { ActivityIndicator, View } from "react-native";

import AuthNavigator from "@/navigation/AuthNavigator";
import ClientNavigator from "@/navigation/ClientTabNavigator";
import TechnicianNavigator from "@/navigation/TechnicianTabNavigator";
import AdminNavigator from "@/navigation/AdminNavigator";
import { useAuth } from "@/contexts/AuthContext";
import { AppColors } from "@/constants/theme";

export default function RootStackNavigator() {
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={AppColors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <AuthNavigator />;
  }

  switch (user?.role) {
    case "admin":
      return <AdminNavigator />;
    case "technician":
      return <TechnicianNavigator />;
    case "client":
    default:
      return <ClientNavigator />;
  }
}
