import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AdminDashboardScreen from "@/screens/admin/AdminDashboardScreen";
import AdminUsersScreen from "@/screens/admin/AdminUsersScreen";
import AdminOrdersScreen from "@/screens/admin/AdminOrdersScreen";
import AdminDisputesScreen from "@/screens/admin/AdminDisputesScreen";
import AdminSettingsScreen from "@/screens/admin/AdminSettingsScreen";
import OrderDetailsScreen from "@/screens/shared/OrderDetailsScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type AdminStackParamList = {
  AdminDashboard: undefined;
  AdminUsers: undefined;
  AdminOrders: undefined;
  AdminDisputes: undefined;
  AdminWallet: undefined;
  AdminAds: undefined;
  AdminSettings: undefined;
  AdminAudit: undefined;
  OrderDetails: { orderId: string };
};

const Stack = createNativeStackNavigator<AdminStackParamList>();

export default function AdminNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{
          headerTitle: "لوحة التحكم",
        }}
      />
      <Stack.Screen
        name="AdminUsers"
        component={AdminUsersScreen}
        options={{
          headerTitle: "إدارة المستخدمين",
        }}
      />
      <Stack.Screen
        name="AdminOrders"
        component={AdminOrdersScreen}
        options={{
          headerTitle: "مراقبة الطلبات",
        }}
      />
      <Stack.Screen
        name="AdminDisputes"
        component={AdminDisputesScreen}
        options={{
          headerTitle: "النزاعات",
        }}
      />
      <Stack.Screen
        name="AdminWallet"
        component={AdminOrdersScreen}
        options={{
          headerTitle: "المعاملات المالية",
        }}
      />
      <Stack.Screen
        name="AdminAds"
        component={AdminOrdersScreen}
        options={{
          headerTitle: "إدارة الإعلانات",
        }}
      />
      <Stack.Screen
        name="AdminSettings"
        component={AdminSettingsScreen}
        options={{
          headerTitle: "إعدادات النظام",
        }}
      />
      <Stack.Screen
        name="AdminAudit"
        component={AdminOrdersScreen}
        options={{
          headerTitle: "سجل النظام",
        }}
      />
      <Stack.Screen
        name="OrderDetails"
        component={OrderDetailsScreen}
        options={{
          headerTitle: "تفاصيل الطلب",
        }}
      />
    </Stack.Navigator>
  );
}
