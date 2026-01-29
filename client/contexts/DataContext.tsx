import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Order, Transaction, Dispute, Message, Offer, COMMISSION_RATE } from "@/types";
import { useAuth } from "./AuthContext";

interface DataContextType {
  orders: Order[];
  transactions: Transaction[];
  disputes: Dispute[];
  messages: Message[];
  isLoading: boolean;
  createOrder: (order: Omit<Order, "id" | "createdAt" | "status" | "offers" | "commission">) => Promise<Order>;
  updateOrder: (orderId: string, updates: Partial<Order>) => Promise<void>;
  submitOffer: (orderId: string, offer: Omit<Offer, "id" | "createdAt">) => Promise<void>;
  acceptOffer: (orderId: string, offerId: string) => Promise<void>;
  completeOrder: (orderId: string) => Promise<void>;
  cancelOrder: (orderId: string) => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, "id" | "createdAt">) => Promise<void>;
  createDispute: (dispute: Omit<Dispute, "id" | "createdAt" | "status">) => Promise<void>;
  resolveDispute: (disputeId: string, resolution: string) => Promise<void>;
  sendMessage: (message: Omit<Message, "id" | "createdAt" | "read">) => Promise<void>;
  getOrdersByClient: (clientId: string) => Order[];
  getOrdersByTechnician: (technicianId: string) => Order[];
  getAvailableOrders: () => Order[];
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const ORDERS_KEY = "@orders";
const TRANSACTIONS_KEY = "@transactions";
const DISPUTES_KEY = "@disputes";
const MESSAGES_KEY = "@messages";

export function DataProvider({ children }: { children: ReactNode }) {
  const { user, updateUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ordersData, transactionsData, disputesData, messagesData] = await Promise.all([
        AsyncStorage.getItem(ORDERS_KEY),
        AsyncStorage.getItem(TRANSACTIONS_KEY),
        AsyncStorage.getItem(DISPUTES_KEY),
        AsyncStorage.getItem(MESSAGES_KEY),
      ]);
      if (ordersData) setOrders(JSON.parse(ordersData));
      if (transactionsData) setTransactions(JSON.parse(transactionsData));
      if (disputesData) setDisputes(JSON.parse(disputesData));
      if (messagesData) setMessages(JSON.parse(messagesData));
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveOrders = async (newOrders: Order[]) => {
    await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(newOrders));
    setOrders(newOrders);
  };

  const saveTransactions = async (newTransactions: Transaction[]) => {
    await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(newTransactions));
    setTransactions(newTransactions);
  };

  const saveDisputes = async (newDisputes: Dispute[]) => {
    await AsyncStorage.setItem(DISPUTES_KEY, JSON.stringify(newDisputes));
    setDisputes(newDisputes);
  };

  const saveMessages = async (newMessages: Message[]) => {
    await AsyncStorage.setItem(MESSAGES_KEY, JSON.stringify(newMessages));
    setMessages(newMessages);
  };

  const createOrder = async (orderData: Omit<Order, "id" | "createdAt" | "status" | "offers" | "commission">) => {
    const newOrder: Order = {
      ...orderData,
      id: `order_${Date.now()}`,
      status: "pending",
      offers: [],
      commission: COMMISSION_RATE,
      createdAt: new Date().toISOString(),
    };
    const newOrders = [newOrder, ...orders];
    await saveOrders(newOrders);
    return newOrder;
  };

  const updateOrder = async (orderId: string, updates: Partial<Order>) => {
    const newOrders = orders.map(o => o.id === orderId ? { ...o, ...updates } : o);
    await saveOrders(newOrders);
  };

  const submitOffer = async (orderId: string, offerData: Omit<Offer, "id" | "createdAt">) => {
    const offer: Offer = {
      ...offerData,
      id: `offer_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const newOrders = orders.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          offers: [...o.offers, offer],
          status: "offers_received" as const,
        };
      }
      return o;
    });
    await saveOrders(newOrders);
  };

  const acceptOffer = async (orderId: string, offerId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    const offer = order.offers.find(o => o.id === offerId);
    if (!offer) return;

    const newOrders = orders.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          technicianId: offer.technicianId,
          technicianName: offer.technicianName,
          finalPrice: offer.price,
          status: "accepted" as const,
        };
      }
      return o;
    });
    await saveOrders(newOrders);
  };

  const completeOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order || !order.finalPrice) return;

    const commission = order.finalPrice * COMMISSION_RATE;
    const technicianEarning = order.finalPrice - commission;

    const newOrders = orders.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          status: "completed" as const,
          completedAt: new Date().toISOString(),
        };
      }
      return o;
    });
    await saveOrders(newOrders);

    await addTransaction({
      userId: order.technicianId!,
      type: "earning",
      amount: technicianEarning,
      description: `أرباح من طلب #${orderId.slice(-6)}`,
      status: "completed",
    });

    await addTransaction({
      userId: "system",
      type: "commission",
      amount: commission,
      description: `عمولة من طلب #${orderId.slice(-6)}`,
      status: "completed",
    });

    if (user && user.id === order.technicianId) {
      await updateUser({
        completedJobs: (user.completedJobs || 0) + 1,
        walletBalance: (user.walletBalance || 0) + technicianEarning,
      });
    }
  };

  const cancelOrder = async (orderId: string) => {
    const newOrders = orders.map(o => {
      if (o.id === orderId) {
        return { ...o, status: "cancelled" as const };
      }
      return o;
    });
    await saveOrders(newOrders);
  };

  const addTransaction = async (transactionData: Omit<Transaction, "id" | "createdAt">) => {
    const newTransaction: Transaction = {
      ...transactionData,
      id: `txn_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const newTransactions = [newTransaction, ...transactions];
    await saveTransactions(newTransactions);
  };

  const createDispute = async (disputeData: Omit<Dispute, "id" | "createdAt" | "status">) => {
    const newDispute: Dispute = {
      ...disputeData,
      id: `dispute_${Date.now()}`,
      status: "open",
      createdAt: new Date().toISOString(),
    };
    const newDisputes = [newDispute, ...disputes];
    await saveDisputes(newDisputes);

    const newOrders = orders.map(o => {
      if (o.id === disputeData.orderId) {
        return { ...o, status: "disputed" as const };
      }
      return o;
    });
    await saveOrders(newOrders);
  };

  const resolveDispute = async (disputeId: string, resolution: string) => {
    const newDisputes = disputes.map(d => {
      if (d.id === disputeId) {
        return {
          ...d,
          status: "resolved" as const,
          resolution,
          resolvedAt: new Date().toISOString(),
        };
      }
      return d;
    });
    await saveDisputes(newDisputes);
  };

  const sendMessage = async (messageData: Omit<Message, "id" | "createdAt" | "read">) => {
    const newMessage: Message = {
      ...messageData,
      id: `msg_${Date.now()}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    const newMessages = [...messages, newMessage];
    await saveMessages(newMessages);
  };

  const getOrdersByClient = (clientId: string) => {
    return orders.filter(o => o.clientId === clientId);
  };

  const getOrdersByTechnician = (technicianId: string) => {
    return orders.filter(o => o.technicianId === technicianId);
  };

  const getAvailableOrders = () => {
    return orders.filter(o => o.status === "pending" || o.status === "offers_received");
  };

  const refreshData = async () => {
    setIsLoading(true);
    await loadData();
  };

  return (
    <DataContext.Provider
      value={{
        orders,
        transactions,
        disputes,
        messages,
        isLoading,
        createOrder,
        updateOrder,
        submitOffer,
        acceptOffer,
        completeOrder,
        cancelOrder,
        addTransaction,
        createDispute,
        resolveDispute,
        sendMessage,
        getOrdersByClient,
        getOrdersByTechnician,
        getAvailableOrders,
        refreshData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}
