import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Platform, StyleSheet } from "react-native";

import ClientHomeScreen from "@/screens/client/ClientHomeScreen";
import ClientOrdersScreen from "@/screens/client/ClientOrdersScreen";
import ClientWalletScreen from "@/screens/client/ClientWalletScreen";
import ClientAdsScreen from "@/screens/client/ClientAdsScreen";
import ClientProfileScreen from "@/screens/client/ClientProfileScreen";
import CreateOrderScreen from "@/screens/client/CreateOrderScreen";
import OrderDetailsScreen from "@/screens/shared/OrderDetailsScreen";
import SettingsScreen from "@/screens/shared/SettingsScreen";
import { useTheme } from "@/hooks/useTheme";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { HeaderTitle } from "@/components/HeaderTitle";

export type ClientTabParamList = {
  ClientHomeTab: undefined;
  ClientOrdersTab: undefined;
  ClientWalletTab: undefined;
  ClientAdsTab: undefined;
  ClientProfileTab: undefined;
};

export type ClientStackParamList = {
  ClientTabs: undefined;
  CreateOrder: undefined;
  OrderDetails: { orderId: string };
  MyOrders: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<ClientTabParamList>();
const Stack = createNativeStackNavigator<ClientStackParamList>();

function ClientTabs() {
  const { theme, isDark } = useTheme();

  return (
    <Tab.Navigator
      initialRouteName="ClientHomeTab"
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
        name="ClientHomeTab"
        component={ClientHomeScreen}
        options={{
          title: "الرئيسية",
          tabBarIcon: ({ color, size }) => (
            <Feather name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ClientOrdersTab"
        component={ClientOrdersScreen}
        options={{
          title: "طلباتي",
          tabBarIcon: ({ color, size }) => (
            <Feather name="package" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ClientWalletTab"
        component={ClientWalletScreen}
        options={{
          title: "المحفظة",
          tabBarIcon: ({ color, size }) => (
            <Feather name="credit-card" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ClientAdsTab"
        component={ClientAdsScreen}
        options={{
          title: "الإعلانات",
          tabBarIcon: ({ color, size }) => (
            <Feather name="star" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ClientProfileTab"
        component={ClientProfileScreen}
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

export default function ClientNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="ClientTabs"
        component={ClientTabs}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="CreateOrder"
        component={CreateOrderScreen}
        options={{
          headerTitle: "طلب جديد",
        }}
      />
      <Stack.Screen
        name="OrderDetails"
        component={OrderDetailsScreen}
        options={{
          headerTitle: "تفاصيل الطلب",
        }}
      />
      <Stack.Screen
        name="MyOrders"
        component={ClientOrdersScreen}
        options={{
          headerTitle: "طلباتي",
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
