import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Platform, StyleSheet } from "react-native";

import TechHomeScreen from "@/screens/technician/TechHomeScreen";
import TechJobsScreen from "@/screens/technician/TechJobsScreen";
import TechWalletScreen from "@/screens/technician/TechWalletScreen";
import ClientAdsScreen from "@/screens/client/ClientAdsScreen";
import TechProfileScreen from "@/screens/technician/TechProfileScreen";
import SubmitOfferScreen from "@/screens/technician/SubmitOfferScreen";
import OrderDetailsScreen from "@/screens/shared/OrderDetailsScreen";
import SettingsScreen from "@/screens/shared/SettingsScreen";
import { useTheme } from "@/hooks/useTheme";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type TechTabParamList = {
  TechHomeTab: undefined;
  TechJobsTab: undefined;
  TechWalletTab: undefined;
  TechAdsTab: undefined;
  TechProfileTab: undefined;
};

export type TechStackParamList = {
  TechTabs: undefined;
  SubmitOffer: { orderId: string };
  JobDetails: { orderId: string };
  Settings: undefined;
};

const Tab = createBottomTabNavigator<TechTabParamList>();
const Stack = createNativeStackNavigator<TechStackParamList>();

function TechTabs() {
  const { theme, isDark } = useTheme();

  return (
    <Tab.Navigator
      initialRouteName="TechHomeTab"
      screenOptions={{
        tabBarActiveTintColor: theme.tabIconSelected,
        tabBarInactiveTintColor: theme.tabIconDefault,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: Platform.select({
            ios: "transparent",
            android: theme.backgroundRoot,
          }),
          borderTopWidth: 0,
          elevation: 0,
        },
        tabBarBackground: () =>
          Platform.OS === "ios" ? (
            <BlurView
              intensity={100}
              tint={isDark ? "dark" : "light"}
              style={StyleSheet.absoluteFill}
            />
          ) : null,
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="TechHomeTab"
        component={TechHomeScreen}
        options={{
          title: "الطلبات",
          tabBarIcon: ({ color, size }) => (
            <Feather name="map-pin" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="TechJobsTab"
        component={TechJobsScreen}
        options={{
          title: "أعمالي",
          tabBarIcon: ({ color, size }) => (
            <Feather name="briefcase" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="TechWalletTab"
        component={TechWalletScreen}
        options={{
          title: "المحفظة",
          tabBarIcon: ({ color, size }) => (
            <Feather name="credit-card" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="TechAdsTab"
        component={ClientAdsScreen}
        options={{
          title: "الإعلانات",
          tabBarIcon: ({ color, size }) => (
            <Feather name="star" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="TechProfileTab"
        component={TechProfileScreen}
        options={{
          title: "حسابي",
          tabBarIcon: ({ color, size }) => (
            <Feather name="user" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function TechnicianNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="TechTabs"
        component={TechTabs}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="SubmitOffer"
        component={SubmitOfferScreen}
        options={{
          headerTitle: "تقديم عرض",
        }}
      />
      <Stack.Screen
        name="JobDetails"
        component={OrderDetailsScreen}
        options={{
          headerTitle: "تفاصيل الطلب",
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerTitle: "الإعدادات",
        }}
      />
    </Stack.Navigator>
  );
}
