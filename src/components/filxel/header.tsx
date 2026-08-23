'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import {
  Search,
  ShoppingCart,
  User,
  LogIn,
  Menu,
  Store,
  Settings,
  LogOut,
  Home,
  Briefcase,
  Zap,
  Bell,
  LayoutDashboard,
} from 'lucide-react';
import type { Role } from '@/lib/types';

const roleColors: Record<Role, string> = {
  user: 'bg-filxel-accent/10 text-filxel-primary',
  seller: 'bg-filxel-primary/10 text-filxel-primary',
  admin: 'bg-filxel-dark text-white',
};

const roleLabels: Record<Role, string> = {
  user: 'Buyer',
  seller: 'Seller',
  admin: 'Admin',
};

export default function Header() {
  const {
    currentUser,
    setView,
    cart,
    setAuthOpen,
    logout,
    isCheckoutOpen,
    setCheckoutOpen,
    unreadCount,
    setUnreadCount,
  } = useAppStore();

  const [mobileOpen, setMobileOpen] = useState(false);

  // Fetch unread notification count for logged-in users
  useEffect(() => {
    if (!currentUser) return;
    const fetchUnread = async () => {
      try {
        const res = await fetch(`/api/notifications?profileId=${currentUser.id}`);
        if (res.ok) {
          const data = await res.json();
          setUnreadCount(data.unreadCount || 0);
        }
      } catch { /* silent */ }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [currentUser, setUnreadCount]);

  const handleSellClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!currentUser) {
      setAuthOpen(true);
      return;
    }
    if (currentUser.role === 'seller') {
      setView('seller-dashboard');
    } else if (currentUser.role === 'admin') {
      setView('admin-panel');
    } else {
      // User with no store -> go to store setup, user with store -> go to seller dashboard
      if (currentUser.store) {
        setView('seller-dashboard');
      } else {
        setView('store-setup');
      }
    }
  };

  const navLinks = [
    { label: 'Marketplace', icon: Home, action: () => setView('marketplace') },
    { label: 'Sell on Filxel', icon: Store, action: handleSellClick },
  ];

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <motion.button
          onClick={() => setView('marketplace')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2"
        >
          <Zap className="h-6 w-6 text-primary" />
          <span className="gradient-text text-xl font-bold">Filxel</span>
        </motion.button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Button
              key={link.label}
              variant="ghost"
              className="gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
              onClick={link.action}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Button>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Mobile Search Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => {
              const el = document.getElementById('marketplace-search');
              el?.focus();
            }}
          >
            <Search className="h-5 w-5" />
          </Button>

          {/* Notifications (logged in users) */}
          {currentUser && (
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => {
                if (currentUser.role === 'seller') setView('seller-dashboard');
                else if (currentUser.role === 'admin') setView('admin-panel');
                else setView('buyer-dashboard');
              }}
            >
              <Bell className="h-5 w-5" />
              <AnimatePresence>
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -right-0.5 -top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white"
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          )}

          {/* Cart */}
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => cart.length > 0 && setCheckoutOpen(true)}
            >
              <ShoppingCart className="h-5 w-5" />
              <AnimatePresence>
                {cart.length > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-filxel-primary text-[10px] font-bold text-white"
                  >
                    {cart.length}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </motion.div>

          {/* User Menu */}
          {currentUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-filxel-primary/10 text-sm font-semibold text-filxel-primary">
                      {currentUser.fullName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex items-center gap-2 font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {currentUser.fullName}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {currentUser.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="flex items-center justify-between">
                  <span>Role</span>
                  <Badge variant="secondary" className={roleColors[currentUser.role]}>
                    {roleLabels[currentUser.role]}
                  </Badge>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setView('buyer-dashboard')}>
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  My Dashboard
                </DropdownMenuItem>
                {currentUser.role === 'seller' && (
                  <DropdownMenuItem onClick={() => setView('seller-dashboard')}>
                    <Briefcase className="mr-2 h-4 w-4" />
                    Seller Dashboard
                  </DropdownMenuItem>
                )}
                {currentUser.role === 'admin' && (
                  <>
                    <DropdownMenuItem onClick={() => setView('seller-dashboard')}>
                      <Briefcase className="mr-2 h-4 w-4" />
                      Seller Dashboard
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setView('admin-panel')}>
                      <Settings className="mr-2 h-4 w-4" />
                      Admin Panel
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={logout}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              onClick={() => setAuthOpen(true)}
              className="hidden gap-2 sm:flex"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </Button>
          )}

          {/* Mobile Menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetTitle className="gradient-text text-lg font-bold">Filxel</SheetTitle>
              <div className="mt-6 flex flex-col gap-2">
                {navLinks.map((link) => (
                  <Button
                    key={link.label}
                    variant="ghost"
                    className="justify-start gap-3 text-base"
                    onClick={() => {
                      link.action();
                      setMobileOpen(false);
                    }}
                  >
                    <link.icon className="h-5 w-5" />
                    {link.label}
                  </Button>
                ))}
                <div className="my-3 h-px bg-border" />
                {currentUser ? (
                  <>
                    <div className="flex items-center gap-3 px-3 py-2">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-filxel-primary/10 font-semibold text-filxel-primary">
                          {currentUser.fullName
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .toUpperCase()
                            .slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{currentUser.fullName}</p>
                        <Badge variant="secondary" className={`text-[10px] ${roleColors[currentUser.role]}`}>
                          {roleLabels[currentUser.role]}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      className="justify-start gap-3 text-base"
                      onClick={() => {
                        setView('buyer-dashboard');
                        setMobileOpen(false);
                      }}
                    >
                      <LayoutDashboard className="h-5 w-5" />
                      My Dashboard
                    </Button>
                    {currentUser.role === 'seller' && (
                      <Button
                        variant="ghost"
                        className="justify-start gap-3 text-base"
                        onClick={() => {
                          setView('seller-dashboard');
                          setMobileOpen(false);
                        }}
                      >
                        <Briefcase className="h-5 w-5" />
                        Seller Dashboard
                      </Button>
                    )}
                    {currentUser.role === 'admin' && (
                      <>
                        <Button
                          variant="ghost"
                          className="justify-start gap-3 text-base"
                          onClick={() => {
                            setView('seller-dashboard');
                            setMobileOpen(false);
                          }}
                        >
                          <Briefcase className="h-5 w-5" />
                          Seller Dashboard
                        </Button>
                        <Button
                          variant="ghost"
                          className="justify-start gap-3 text-base"
                          onClick={() => {
                            setView('admin-panel');
                            setMobileOpen(false);
                          }}
                        >
                          <Settings className="h-5 w-5" />
                          Admin Panel
                        </Button>
                      </>
                    )}
                    <Button
                      variant="ghost"
                      className="justify-start gap-3 text-base text-destructive"
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                      }}
                    >
                      <LogOut className="h-5 w-5" />
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <Button
                    className="gap-2"
                    onClick={() => {
                      setAuthOpen(true);
                      setMobileOpen(false);
                    }}
                  >
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  );
}
