export type UserRole = "client" | "technician" | "admin";

export interface User {
  id: string;
  phone: string;
  name: string;
  role: UserRole;
  avatar?: string;
  rating: number;
  completedJobs: number;
  walletBalance: number;
  points: number;
  adsWatchedToday: number;
  createdAt: string;
  isBanned: boolean;
}

export type OrderStatus = 
  | "pending" 
  | "offers_received" 
  | "accepted" 
  | "in_progress" 
  | "completed" 
  | "cancelled" 
  | "disputed";

export interface Order {
  id: string;
  clientId: string;
  clientName: string;
  technicianId?: string;
  technicianName?: string;
  title: string;
  description: string;
  images: string[];
  category: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  status: OrderStatus;
  basePrice?: number;
  finalPrice?: number;
  commission: number;
  offers: Offer[];
  createdAt: string;
  completedAt?: string;
}

export interface Offer {
  id: string;
  technicianId: string;
  technicianName: string;
  technicianRating: number;
  price: number;
  duration: string;
  note?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: "deposit" | "withdrawal" | "payment" | "earning" | "commission" | "points_conversion";
  amount: number;
  description: string;
  createdAt: string;
  status: "pending" | "completed" | "failed";
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  orderId: string;
  content: string;
  createdAt: string;
  read: boolean;
}

export interface Dispute {
  id: string;
  orderId: string;
  clientId: string;
  technicianId: string;
  reason: string;
  status: "open" | "reviewing" | "resolved";
  resolution?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface Ad {
  id: string;
  title: string;
  imageUrl: string;
  points: number;
  duration: number;
}

export const CATEGORIES = [
  { id: "plumbing", nameAr: "سباكة", nameEn: "Plumbing", icon: "droplet" },
  { id: "electrical", nameAr: "كهرباء", nameEn: "Electrical", icon: "zap" },
  { id: "ac", nameAr: "تكييف", nameEn: "AC", icon: "wind" },
  { id: "carpentry", nameAr: "نجارة", nameEn: "Carpentry", icon: "tool" },
  { id: "painting", nameAr: "دهان", nameEn: "Painting", icon: "edit-3" },
  { id: "cleaning", nameAr: "تنظيف", nameEn: "Cleaning", icon: "home" },
  { id: "appliances", nameAr: "أجهزة منزلية", nameEn: "Appliances", icon: "tv" },
  { id: "other", nameAr: "أخرى", nameEn: "Other", icon: "more-horizontal" },
] as const;

export const COMMISSION_RATE = 0.05;
