
import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import ServiceGrid from './components/ServiceGrid';
import PromoBanner from './components/PromoBanner';
import BottomNav from './components/BottomNav';
import ProfileModal from './components/ProfileModal';
import TakaDilamView from './components/TakaDilamView';
import MobileRechargeView from './components/MobileRechargeView';
import CalculatorView from './components/CalculatorView';
import DigitalClockView from './components/DigitalClockView';
import ShopView from './components/ShopView';
import ProductView from './components/ProductView';
import AddAccountView from './components/AddAccountView';
import InboxView from './components/InboxView';
import VisitingCardView from './components/VisitingCardView';
import PinModal from './components/PinModal';
import AuthView from './components/AuthView';
import AdminDashboard from './components/AdminDashboard';
import NotificationBar from './components/NotificationBar';
import UserNotificationModal from './components/UserNotificationModal';
import SubscriptionView from './components/SubscriptionView'; 
import { ServiceItem, UserProfile, Contact, Transaction, Recharge, Shop, Product, Purchase, SystemSettings, UserNotification, SubscriptionPackage, SubscriptionRequest } from './types';
import { 
  Send, 
  Smartphone, 
  Calculator, 
  Store, 
  Package,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Contact as ContactIcon,
  HelpCircle,
  Facebook as FacebookIcon,
  PhoneCall,
  Bell,
  X,
  ArrowRight,
  Crown,
  MessageCircle,
  AlertTriangle
} from 'lucide-react';

const LiveClockIcon: React.FC = () => {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  const formattedTime = time.toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit', hour12: true }).replace(/AM|PM/g, '');
  return (
    <div className="flex flex-col items-center justify-center">
      <div className="text-[14px] font-black text-pink-600 leading-none">{formattedTime}</div>
      <div className="text-[8px] font-bold text-pink-400 mt-0.5 uppercase">সময়</div>
    </div>
  );
};

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [balanceVisible, setBalanceVisible] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [showLoginPop, setShowLoginPop] = useState(false);
  const [currentView, setCurrentView] = useState<'dashboard' | 'taka_dilam' | 'mobile_recharge' | 'calculator' | 'clock' | 'shop' | 'product' | 'add_account' | 'inbox' | 'visiting_card' | 'admin' | 'subscription'>('dashboard');
  
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    helpPhone: '16247',
    whatsApp: '01712345678',
    bannerTitle: 'ধন্যবাদ! ডিজিটাল খাতা ব্যবহার করার জন্য',
    bannerSubtitle: 'আমরা আপনার ডিজিটাল হিসাব রক্ষায় পাশে থাকতে পেরে আনন্দিত।',
    globalNotification: 'ডিজিটাল খাতা অ্যাপে আপনাকে স্বাগতম! যেকোনো প্রয়োজনে আমাদের হেল্পলাইনে যোগাযোগ করুন।',
    subscriptionPackages: [
      { id: '1', name: 'বেসিক প্যাকেজ', price: 100, validity: '৩০ দিন', description: 'সবগুলো বেসিক ফিচার আনলিমিটেড ব্যবহার করুন।', adminMessage: 'অনুগ্রহ করে ০১৭XXXXXXXX নাম্বারে ১০০ টাকা সেন্ড মানি করে ট্রানজ্যাকশন আইডিটি এখানে দিন।' }
    ]
  });

  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ type: string; data: any } | null>(null);

  // States for records with LocalStorage persistence
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [recharges, setRecharges] = useState<Recharge[]>([]);

  // Helper to check expiry
  const isSubscriptionExpired = useMemo(() => {
    if (!currentUser || currentUser.role === 'ADMIN') return false;
    if (!currentUser.subscriptionExpiryTimestamp) return true;
    return Date.now() > currentUser.subscriptionExpiryTimestamp;
  }, [currentUser]);

  // AUTO CLEANUP SYSTEM: Delete history older than 60 days
  const cleanupHistory = (data: any[]) => {
    const sixtyDaysInMs = 60 * 24 * 60 * 60 * 1000;
    const cutoff = Date.now() - sixtyDaysInMs;
    return data.filter(item => {
      const timestamp = parseInt(item.id); // Our IDs are Date.now()
      return !isNaN(timestamp) && timestamp > cutoff;
    });
  };

  useEffect(() => {
    const users = JSON.parse(localStorage.getItem('khata_users') || '[]');
    const adminExists = users.some((u: UserProfile) => u.role === 'ADMIN');
    
    if (!adminExists) {
      const adminUser: UserProfile = {
        name: 'সিস্টেম অ্যাডমিন',
        phone: '01812345678',
        pin: '1234',
        role: 'ADMIN',
        profileImage: 'https://picsum.photos/seed/admin/200/200',
        address: 'সিস্টেম কন্ট্রোল সেন্টার',
        facebook: '',
        email: 'admin@khata.com',
        monthlyLimit: '৯৯৯৯৯',
        notifications: []
      };
      localStorage.setItem('khata_users', JSON.stringify([...users, adminUser]));
    }

    const savedSettings = localStorage.getItem('khata_system_settings');
    if (savedSettings) {
      setSystemSettings(JSON.parse(savedSettings));
    }

    // Load and Cleanup History on App Boot
    const savedPurchases = JSON.parse(localStorage.getItem('khata_purchases') || '[]');
    const savedTrans = JSON.parse(localStorage.getItem('khata_transactions') || '[]');
    const savedRecharges = JSON.parse(localStorage.getItem('khata_recharges') || '[]');

    const cleanedPurchases = cleanupHistory(savedPurchases);
    const cleanedTrans = cleanupHistory(savedTrans);
    const cleanedRecharges = cleanupHistory(savedRecharges);

    setPurchases(cleanedPurchases);
    setTransactions(cleanedTrans);
    setRecharges(cleanedRecharges);

    // Sync cleaned data back to storage
    localStorage.setItem('khata_purchases', JSON.stringify(cleanedPurchases));
    localStorage.setItem('khata_transactions', JSON.stringify(cleanedTrans));
    localStorage.setItem('khata_recharges', JSON.stringify(cleanedRecharges));

    const savedSession = localStorage.getItem('khata_current_user');
    if (savedSession) {
      const user = JSON.parse(savedSession);
      const latestUser = users.find((u: UserProfile) => (u.role === user.role && u.role === 'ADMIN') || u.phone === user.phone);
      setCurrentUser(latestUser || user);
      setIsLoggedIn(true);
      
      if (latestUser && latestUser.role !== 'ADMIN' && (!latestUser.subscriptionExpiryTimestamp || Date.now() > latestUser.subscriptionExpiryTimestamp)) {
        setCurrentView('subscription');
      } else if (user.role === 'ADMIN') {
        setCurrentView('admin');
      }
    }
  }, []);

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    localStorage.setItem('khata_current_user', JSON.stringify(user));
    
    if (user.role === 'ADMIN') {
      setCurrentView('admin');
    } else {
      const expired = !user.subscriptionExpiryTimestamp || Date.now() > user.subscriptionExpiryTimestamp;
      if (expired) {
        setCurrentView('subscription');
      } else {
        const unreadCount = user.notifications?.filter(n => !n.isRead).length || 0;
        if (unreadCount > 0) setShowLoginPop(true);
        setCurrentView('dashboard');
      }
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    localStorage.removeItem('khata_current_user');
    setCurrentView('dashboard');
    setIsProfileOpen(false);
    setShowLoginPop(false);
  };

  const markNotificationsAsRead = () => {
    if (!currentUser) return;
    const users = JSON.parse(localStorage.getItem('khata_users') || '[]');
    const updatedUser = {
      ...currentUser,
      notifications: currentUser.notifications?.map(n => ({ ...n, isRead: true })) || []
    };
    const updatedUsers = users.map((u: UserProfile) => (u.role === currentUser.role && u.role === 'ADMIN') || u.phone === currentUser.phone ? updatedUser : u);
    localStorage.setItem('khata_users', JSON.stringify(updatedUsers));
    localStorage.setItem('khata_current_user', JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
  };

  const clearNotifications = () => {
    if (!currentUser) return;
    const users = JSON.parse(localStorage.getItem('khata_users') || '[]');
    const updatedUser = { ...currentUser, notifications: [] };
    const updatedUsers = users.map((u: UserProfile) => (u.role === currentUser.role && u.role === 'ADMIN') || u.phone === currentUser.phone ? updatedUser : u);
    localStorage.setItem('khata_users', JSON.stringify(updatedUsers));
    localStorage.setItem('khata_current_user', JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
    setIsNotificationOpen(false);
  };

  const handleUpdateSystemSettings = (newSettings: SystemSettings) => {
    setSystemSettings(newSettings);
    localStorage.setItem('khata_system_settings', JSON.stringify(newSettings));
  };

  const handleSubscriptionRequest = (pkg: SubscriptionPackage, userNote: string) => {
    if (!currentUser) return;
    const requests = JSON.parse(localStorage.getItem('khata_sub_requests') || '[]');
    const newRequest: SubscriptionRequest = {
      id: Date.now().toString(),
      userId: currentUser.phone,
      userName: currentUser.name,
      userPhone: currentUser.phone,
      packageId: pkg.id,
      packageName: pkg.name,
      userNote: userNote,
      status: 'PENDING',
      date: new Date().toLocaleDateString('bn-BD')
    };
    localStorage.setItem('khata_sub_requests', JSON.stringify([...requests, newRequest]));
    alert('আপনার সাবস্ক্রিপশন রিকোয়েস্টটি পাঠানো হয়েছে। অ্যাডমিন তথ্য যাচাই করে অ্যাপ্রুভ করলে আপনাকে জানানো হবে।');
    setCurrentView('dashboard');
  };

  const [savedContacts, setSavedContacts] = useState<Contact[]>([
    { id: '1', name: 'আব্দুর রহিম', phone: '০১৭০০০০০০০১', image: 'https://i.pravatar.cc/150?u=1' },
    { id: '2', name: 'করিম চাচা', phone: '০১৮০০০০০০০২', image: 'https://i.pravatar.cc/150?u=2' }
  ]);

  const [shops, setShops] = useState<Shop[]>([
    { id: '1', name: 'বিসমিল্লাহ জেনারেল স্টোর', phone: '০১৭৫৫৮৮৯৯০০', profileImage: 'https://picsum.photos/seed/shop1/100/100', shopImage: 'https://picsum.photos/seed/shopfront1/400/200', address: 'চকবাজার, ঢাকা' }
  ]);

  const [products, setProducts] = useState<Product[]>([
    { id: '1', name: 'মিনিকেট চাল', price: 710, category: 'মুদি', dateAdded: '১ মার্চ ২০২৪' },
    { id: '2', name: 'সয়াবিন তেল', price: 175, category: 'মুদি', dateAdded: '২ মার্চ ২০২৪' }
  ]);

  const requestPinForAction = (type: string, data: any) => {
    setPendingAction({ type, data });
    setIsPinModalOpen(true);
  };

  const handlePinSuccess = () => {
    if (!pendingAction) return;
    const { type, data } = pendingAction;
    
    if (type === 'PURCHASE') {
      const updated = [...purchases, data];
      setPurchases(updated);
      localStorage.setItem('khata_purchases', JSON.stringify(updated));
    }
    else if (type === 'TRANSACTION') {
      const updated = [...transactions, data];
      setTransactions(updated);
      localStorage.setItem('khata_transactions', JSON.stringify(updated));
    }
    else if (type === 'RECHARGE') {
      const updated = [...recharges, data];
      setRecharges(updated);
      localStorage.setItem('khata_recharges', JSON.stringify(updated));
    }
    else if (type === 'PROFILE_ACCESS') {
      setIsProfileOpen(true);
    }
    else if (type === 'PROFILE_UPDATE') {
      setCurrentUser(data);
      const users = JSON.parse(localStorage.getItem('khata_users') || '[]');
      let updatedUsers = users.map((u: UserProfile) => (u.role === data.role && u.role === 'ADMIN') || u.phone === data.phone ? data : u);
      localStorage.setItem('khata_users', JSON.stringify(updatedUsers));
      localStorage.setItem('khata_current_user', JSON.stringify(data));
      setIsProfileOpen(false);
    }
    setPendingAction(null);
    setIsPinModalOpen(false);
  };

  const handleProfileAccess = () => requestPinForAction('PROFILE_ACCESS', null);
  const handleProfileUpdate = (updatedProfile: UserProfile) => {
    if (currentUser?.role === 'ADMIN') {
        setCurrentUser(updatedProfile);
        const users = JSON.parse(localStorage.getItem('khata_users') || '[]');
        const updatedUsers = users.map((u: UserProfile) => u.role === 'ADMIN' ? updatedProfile : u);
        localStorage.setItem('khata_users', JSON.stringify(updatedUsers));
        localStorage.setItem('khata_current_user', JSON.stringify(updatedProfile));
    } else {
        requestPinForAction('PROFILE_UPDATE', updatedProfile);
    }
  };

  const stats = useMemo(() => {
    const today = new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' });
    const thisMonth = new Date().toLocaleDateString('bn-BD', { month: 'long', year: 'numeric' });
    const filterPurchaseOutflow = (p: Purchase) => p.status === 'CASH' || p.status === 'PAYMENT';
    const filterTransOutflow = (t: Transaction) => t.type === 'GIVEN' || t.type === 'SETTLE_TAKEN';
    const getDayValue = (items: any[], filterFn?: any) => items.filter(i => i.date === today && (!filterFn || filterFn(i))).reduce((sum, i) => sum + i.amount, 0);
    const getMonthValue = (items: any[], filterFn?: any) => items.filter(i => i.date.includes(thisMonth) && (!filterFn || filterFn(i))).reduce((sum, i) => sum + i.amount, 0);
    const todaySpent = getDayValue(purchases, filterPurchaseOutflow) + getDayValue(transactions, filterTransOutflow) + getDayValue(recharges);
    const monthlySpent = getMonthValue(purchases, filterPurchaseOutflow) + getMonthValue(transactions, filterTransOutflow) + getMonthValue(recharges);
    const shopDueNet = purchases.filter(p => p.status === 'DUE').reduce((sum, p) => sum + p.amount, 0) - purchases.filter(p => p.status === 'PAYMENT').reduce((sum, p) => sum + p.amount, 0);
    const contactDueNet = transactions.filter(t => t.type === 'TAKEN').reduce((sum, t) => sum + t.amount, 0) - transactions.filter(t => t.type === 'SETTLE_TAKEN').reduce((sum, t) => sum + t.amount, 0);
    return { todaySpent, monthlySpent, totalPayable: Math.max(0, shopDueNet) + Math.max(0, contactDueNet), totalReceivable: Math.max(0, transactions.filter(t => t.type === 'GIVEN').reduce((sum, t) => sum + t.amount, 0) - transactions.filter(t => t.type === 'SETTLE_GIVEN').reduce((sum, t) => sum + t.amount, 0)) };
  }, [purchases, transactions, recharges]);

  if (!isLoggedIn || !currentUser) return <AuthView onLoginSuccess={handleLoginSuccess} />;

  if (currentUser.role === 'ADMIN' && currentView === 'admin') {
    return (
      <AdminDashboard settings={systemSettings} onUpdateSettings={handleUpdateSystemSettings} onLogout={handleLogout} adminProfile={currentUser} onUpdateAdmin={handleProfileUpdate} />
    );
  }

  const activeView = isSubscriptionExpired ? 'subscription' : currentView;
  const unreadCount = currentUser.notifications?.filter(n => !n.isRead).length || 0;
  const latestUnreadNotification = currentUser.notifications?.find(n => !n.isRead);

  const mainServices: ServiceItem[] = [
    { id: '1', name: 'টাকা দিলাম', icon: <Send className="w-8 h-8 text-pink-600" /> },
    { id: '2', name: 'মোবাইল রিচার্জ', icon: <Smartphone className="w-8 h-8 text-green-600" /> },
    { id: '3', name: 'ক্যালকুলেটর', icon: <Calculator className="w-8 h-8 text-indigo-600" /> },
    { id: '4', name: 'ডিজিটাল ঘড়ি', icon: <LiveClockIcon /> },
    { id: '5', name: 'হিসাব যোগ করুন', icon: <ClipboardList className="w-8 h-8 text-purple-600" /> },
    { id: '6', name: 'ভিজিটিং কার্ড', icon: <ContactIcon className="w-8 h-8 text-blue-600" /> },
    { id: '7', name: 'দোকান', icon: <Store className="w-8 h-8 text-pink-500" /> },
    { id: '8', name: 'পণ্য', icon: <Package className="w-8 h-8 text-amber-700" /> },
  ];

  const extraServices: ServiceItem[] = [
    { id: 'sub', name: 'সাবস্ক্রিপশন', icon: <Crown className="w-8 h-8 text-yellow-500" /> },
    { id: 'whatsapp', name: 'হোয়াটসঅ্যাপ', icon: <MessageCircle className="w-8 h-8 text-green-500" /> },
    { id: '9', name: 'হেল্প', icon: <HelpCircle className="w-8 h-8 text-orange-500" /> },
    { id: '11', name: 'কল করুন', icon: <PhoneCall className="w-8 h-8 text-emerald-600" /> },
  ];

  const services = isExpanded ? [...mainServices, ...extraServices] : mainServices;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 max-w-md mx-auto relative overflow-hidden shadow-2xl">
      {isSubscriptionExpired && (
        <div className="bg-red-600 text-white px-4 py-3 flex items-center justify-between shadow-lg sticky top-0 z-[100] animate-in slide-in-from-top">
           <div className="flex items-center gap-3">
              <AlertTriangle size={20} className="animate-pulse" />
              <div>
                 <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-0.5">সাবস্ক্রিপশন মেয়াদ শেষ</p>
                 <p className="text-xs font-bold opacity-90">চালিয়ে যেতে দয়া করে সাবস্ক্রাইব করুন</p>
              </div>
           </div>
        </div>
      )}

      {activeView === 'dashboard' && (
        <>
          <Header 
            userName={currentUser.name} profileImage={currentUser.profileImage} balance={currentUser.monthlyLimit} totalSpent={purchases.filter(p => p.status !== 'PAYMENT').reduce((sum, p) => sum + p.amount, 0) + recharges.reduce((sum, r) => sum + r.amount, 0)} 
            todaySpent={stats.todaySpent} monthlySpent={stats.monthlySpent} payable={stats.totalPayable} receivable={stats.totalReceivable} isBalanceVisible={balanceVisible} onToggleBalance={() => setBalanceVisible(!balanceVisible)} onProfileClick={handleProfileAccess}
            unreadNotifications={unreadCount} onNotificationClick={() => { setIsNotificationOpen(true); markNotificationsAsRead(); }}
          />
          <main className="flex-1 overflow-y-auto pb-24 -mt-6 bg-white rounded-t-3xl z-10">
            <NotificationBar message={systemSettings.globalNotification} />
            <div className="px-4 pt-6">
              <ServiceGrid services={services} onServiceClick={(id) => {
                if (id === '1') setCurrentView('taka_dilam');
                else if (id === '2') setCurrentView('mobile_recharge');
                else if (id === '3') setCurrentView('calculator');
                else if (id === '4') setCurrentView('clock');
                else if (id === '5') setCurrentView('add_account');
                else if (id === '6') setCurrentView('visiting_card');
                else if (id === '7') setCurrentView('shop');
                else if (id === '8') setCurrentView('product');
                else if (id === 'sub') setCurrentView('subscription');
                else if (id === 'whatsapp') window.open(`https://wa.me/${systemSettings.whatsApp.replace(/[^0-9]/g, '')}`, '_blank');
                else if (id === '9') alert(`হেল্পলাইন: ${systemSettings.helpPhone}\nহোয়াটসঅ্যাপ: ${systemSettings.whatsApp}`);
                else if (id === '11') window.location.href = `tel:${systemSettings.helpPhone}`;
              }} />
              <div className="flex justify-center mt-2 mb-6"><button onClick={() => setIsExpanded(!isExpanded)} className="flex items-center gap-1 text-pink-600 text-sm font-black border border-pink-100 rounded-full px-5 py-2 hover:bg-pink-50 transition-all active:scale-95 shadow-sm">{isExpanded ? 'কম দেখুন' : 'আরো দেখুন'} {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button></div>
            </div>
            <div className="px-4 mb-8"><PromoBanner title={systemSettings.bannerTitle} subtitle={systemSettings.bannerSubtitle} /></div>
          </main>
          <BottomNav activeTab={activeView === 'dashboard' ? 'home' : (activeView === 'inbox' ? 'inbox' : 'add_account')} onTabChange={(tab) => { if (tab === 'home') setCurrentView('dashboard'); else if (tab === 'inbox') setCurrentView('inbox'); else if (tab === 'add_account') setCurrentView('add_account'); }} />
        </>
      )}

      {activeView === 'subscription' && (
        <SubscriptionView 
          user={currentUser} 
          packages={systemSettings.subscriptionPackages || []} 
          onBack={isSubscriptionExpired ? handleLogout : () => setCurrentView('dashboard')} 
          onRequest={handleSubscriptionRequest} 
        />
      )}

      {activeView === 'inbox' && <><InboxView purchases={purchases} transactions={transactions} recharges={recharges} shops={shops} contacts={savedContacts} onBack={() => setCurrentView('dashboard')} /><BottomNav activeTab="inbox" onTabChange={(tab) => { if (tab === 'home') setCurrentView('dashboard'); else if (tab === 'inbox') setCurrentView('inbox'); else if (tab === 'add_account') setCurrentView('add_account'); }} /></>}
      {activeView === 'add_account' && <><AddAccountView shops={shops} products={products} onBack={() => setCurrentView('dashboard')} onSavePurchase={(p) => requestPinForAction('PURCHASE', p)} /><BottomNav activeTab="add_account" onTabChange={(tab) => { if (tab === 'home') setCurrentView('dashboard'); else if (tab === 'inbox') setCurrentView('inbox'); else if (tab === 'add_account') setCurrentView('add_account'); }} /></>}
      {activeView === 'taka_dilam' && <TakaDilamView contacts={savedContacts} transactions={transactions} onBack={() => setCurrentView('dashboard')} onAddContact={(c) => setSavedContacts([...savedContacts, c])} onDeleteContact={(id) => setSavedContacts(savedContacts.filter(c => c.id !== id))} onAddTransaction={(t) => requestPinForAction('TRANSACTION', t)} />}
      {activeView === 'mobile_recharge' && <MobileRechargeView recharges={recharges} onBack={() => setCurrentView('dashboard')} onAddRecharge={(r) => requestPinForAction('RECHARGE', r)} />}
      {activeView === 'calculator' && <CalculatorView onBack={() => setCurrentView('dashboard')} />}
      {activeView === 'clock' && <DigitalClockView onBack={() => setCurrentView('dashboard')} />}
      {activeView === 'shop' && <ShopView shops={shops} purchases={purchases} onBack={() => setCurrentView('dashboard')} onAddShop={(s) => setShops([...shops, s])} onDeleteShop={(id) => setShops(shops.filter(s => s.id !== id))} onAddPurchase={(p) => requestPinForAction('PURCHASE', p)} />}
      {activeView === 'product' && <ProductView products={products} onBack={() => setCurrentView('dashboard')} onAddProduct={(p) => setProducts([...products, p])} onDeleteProduct={(id) => setProducts(products.filter(p => p.id !== id))} />}
      {activeView === 'visiting_card' && <VisitingCardView profile={currentUser} onBack={() => setCurrentView('dashboard')} />}

      {isProfileOpen && <ProfileModal profile={currentUser} onClose={() => setIsProfileOpen(false)} onSave={handleProfileUpdate} onLogout={handleLogout} />}
      {isPinModalOpen && <PinModal correctPin={currentUser.pin} onSuccess={handlePinSuccess} onCancel={() => setIsPinModalOpen(false)} />}
      
      {isNotificationOpen && <UserNotificationModal notifications={currentUser.notifications || []} onClose={() => setIsNotificationOpen(false)} onClear={clearNotifications} />}

      {showLoginPop && latestUnreadNotification && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center px-8 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white w-full rounded-[40px] p-8 shadow-2xl relative animate-in zoom-in-95 duration-500 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-pink-50 rounded-full -mr-12 -mt-12 opacity-40"></div>
              <div className="relative z-10 text-center">
                 <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner animate-bounce">
                   <Bell size={32} className="text-[#e2136e]" />
                 </div>
                 <h2 className="text-xl font-black text-gray-800 mb-2">জরুরি নোটিফিকেশন!</h2>
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-6">অ্যাডমিন থেকে নতুন বার্তা এসেছে</p>
                 <div className="bg-gray-50 p-5 rounded-[28px] border border-gray-100 mb-8 text-left">
                    <p className="text-sm font-bold text-gray-700 leading-relaxed italic">"{latestUnreadNotification.message}"</p>
                 </div>
                 <div className="flex flex-col gap-3">
                   <button onClick={() => { setShowLoginPop(false); setIsNotificationOpen(true); }} className="w-full py-4 bg-[#e2136e] text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2 active:scale-95 transition-all">সবগুলো দেখুন <ArrowRight size={16}/></button>
                   <button onClick={() => setShowLoginPop(false)} className="w-full py-4 text-gray-400 font-bold text-xs uppercase tracking-widest hover:text-gray-600">পরে দেখব</button>
                 </div>
              </div>
              <button onClick={() => setShowLoginPop(false)} className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full text-gray-400"><X size={16}/></button>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;
