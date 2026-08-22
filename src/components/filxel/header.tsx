'use client';

import { useState } from 'react';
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
  X,
  Store,
  Settings,
  LogOut,
  Home,
  Briefcase,
  Zap,
} from 'lucide-react';
import type { Role } from '@/lib/types';

const roleColors: Record<Role, string> = {
  buyer: 'bg-secondary text-secondary-foreground',
  vendor: 'bg-accent/15 text-accent',
  admin: 'bg-primary/15 text-primary',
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
  } = useAppStore();

  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSellClick = () => {
    if (!currentUser) {
      setAuthOpen(true);
      return;
    }
    if (currentUser.role === 'vendor' || currentUser.role === 'admin') {
      setView('vendor-dashboard');
    } else if (currentUser.vendorStatus === 'none') {
      useAppStore.getState().setVendorAppOpen(true);
    } else {
      setView('vendor-dashboard');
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
                    className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white"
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
                    <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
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
                    {currentUser.role}
                  </Badge>
                </DropdownMenuItem>
                {(currentUser.role === 'vendor' || currentUser.role === 'admin') && (
                  <DropdownMenuItem onClick={() => setView('vendor-dashboard')}>
                    <Briefcase className="mr-2 h-4 w-4" />
                    Vendor Dashboard
                  </DropdownMenuItem>
                )}
                {currentUser.role === 'admin' && (
                  <DropdownMenuItem onClick={() => setView('admin-panel')}>
                    <Settings className="mr-2 h-4 w-4" />
                    Admin Panel
                  </DropdownMenuItem>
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
                        <AvatarFallback className="bg-primary/10 font-semibold text-primary">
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
                          {currentUser.role}
                        </Badge>
                      </div>
                    </div>
                    {(currentUser.role === 'vendor' || currentUser.role === 'admin') && (
                      <Button
                        variant="ghost"
                        className="justify-start gap-3 text-base"
                        onClick={() => {
                          setView('vendor-dashboard');
                          setMobileOpen(false);
                        }}
                      >
                        <Briefcase className="h-5 w-5" />
                        Vendor Dashboard
                      </Button>
                    )}
                    {currentUser.role === 'admin' && (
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
