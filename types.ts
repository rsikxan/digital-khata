
import React from 'react';

export interface ServiceItem {
  id: string;
  name: string;
  icon: React.ReactNode;
}

export interface SubscriptionPackage {
  id: string;
  name: string;
  price: number;
  validity: string; // e.g., "৩০ দিন"
  description: string;
  adminMessage?: string; // Instructions from admin (e.g. payment numbers)
}

export interface SubscriptionRequest {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  packageId: string;
  packageName: string;
  userNote: string; // Info provided by user (e.g. Transaction ID)
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  date: string;
}

export interface SystemSettings {
  helpPhone: string;
  whatsApp: string;
  bannerTitle: string;
  bannerSubtitle: string;
  globalNotification: string;
  subscriptionPackages: SubscriptionPackage[];
}

export interface UserNotification {
  id: string;
  message: string;
  date: string;
  time: string;
  isRead: boolean;
  type?: 'INFO' | 'WARNING' | 'ALERT';
}

export interface UserProfile {
  name: string;
  profileImage: string;
  address: string;
  phone: string;
  facebook: string;
  email: string;
  monthlyLimit: string;
  pin: string;
  role?: 'USER' | 'ADMIN';
  isBlocked?: boolean;
  notifications?: UserNotification[];
  subscriptionExpiryTimestamp?: number; // Added for expiry check
  activeSubscription?: {
    packageName: string;
    expiryDate: string;
  };
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  image: string;
}

export interface Shop {
  id: string;
  name: string;
  phone: string;
  profileImage: string;
  shopImage: string;
  address?: string;
}

export interface Product {
  id: string;
  name: string;
  price?: number;
  category: string;
  dateAdded: string;
}

export type TransactionType = 'GIVEN' | 'TAKEN' | 'SETTLE_GIVEN' | 'SETTLE_TAKEN';
export type PurchaseStatus = 'CASH' | 'DUE' | 'PAYMENT';

export interface Purchase {
  id: string;
  shopId: string;
  productName: string;
  amount: number;
  status: PurchaseStatus;
  date: string;
  time: string;
}

export interface Transaction {
  id: string;
  contactId: string;
  amount: number;
  type: TransactionType;
  method: string;
  date: string;
  time: string;
}

export interface Recharge {
  id: string;
  phone: string;
  amount: number;
  operator: string;
  date: string;
  time: string;
}
