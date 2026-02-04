import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ChefHat, ShoppingCart, LogOut, Menu, X, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useBranch } from '../context/BranchContext';
// Multi-Branch Enhancement
import BranchSelector from './BranchSelector';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { getCartCount } = useCart();
  const { activeBranchId } = useBranch();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const role = (user?.role || 'CUSTOMER').toString().toUpperCase();
  const isAdmin = role === 'ADMIN';
  const isManager = role === 'MANAGER';
  const isChef = role === 'CHEF';
  const isStaff = role === 'STAFF';
  const canOrdersKDS = isAdmin || isManager || isChef || isStaff;
  // UX cleanup: STAFF shouldn't see inventory/feedback management links
  const canBranchOps = isAdmin || isManager;
  const canFeedbackModeration = isAdmin || isManager;
  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const baseLinkClass = (active) => `text-gray-300 hover:text-[#FFD54F] transition-colors font-medium ${active ? 'text-[#FFD54F]' : ''}`;
  const mobileLinkClass = (active) => `block px-4 py-3 text-gray-300 hover:text-[#FFD54F] hover:bg:white/5 rounded-lg transition-all font-medium ${active ? 'text-[#FFD54F]' : ''}`;

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'backdrop-blur-xl bg-black/90 shadow-2xl border-b border-gray-800' : 'bg-black/50 backdrop-blur-md'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <ChefHat className="w-8 h-8 text-[#FFD54F] group-hover:scale-110 transition-transform duration-300" />
            <span className="text-xl sm:text-2xl font-bold text-gradient-gold">
              The STEAKZ
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {/* CHEF: Show only Orders/KDS link */}
            {isAuthenticated && isChef ? (
              <>
                <Link to="/dashboard/orders" className={baseLinkClass(isActive('/dashboard/orders'))}>Orders (KDS)</Link>
              </>
            ) : (
              <>
                <Link to="/" className={baseLinkClass(isActive('/'))}>Home</Link>
                {!(isAdmin || isManager) && (
                  <Link to="/menu" className={baseLinkClass(isActive('/menu'))}>Menu</Link>
                )}
                {!(isAdmin || isManager) && !isStaff && (
                  <Link to="/reservation" className={baseLinkClass(isActive('/reservation'))}>Reservations</Link>
                )}
                {!(isAdmin || isManager) && !isStaff && (
                  <Link to="/feedback" className={baseLinkClass(isActive('/feedback'))}>Feedback</Link>
                )}
                {isAuthenticated && !isStaff && !(isAdmin || isManager) && (
                  <Link to="/orders" className={baseLinkClass(isActive('/orders'))}>Order History</Link>
                )}
                {/* Branch-scoped staff routes (not CHEF) */}
                {isAuthenticated && (isAdmin || isManager || isStaff) && (
                  <>
                    <Link to="/dashboard/reservations" className={baseLinkClass(isActive('/dashboard/reservations'))}>Reservations Dashboard</Link>
                    {canOrdersKDS && (
                      <Link to="/dashboard/orders" className={baseLinkClass(isActive('/dashboard/orders'))}>Orders (KDS)</Link>
                    )}
                    {canBranchOps && (
                      <Link to="/inventory" className={baseLinkClass(isActive('/inventory'))}>Inventory</Link>
                    )}
                    {canFeedbackModeration && (
                      <Link to="/feedback/moderate" className={baseLinkClass(isActive('/feedback/moderate'))}>Feedback Management</Link>
                    )}
                  </>
                )}
                {/* Manager/Admin extras */}
                {isAuthenticated && (isAdmin || isManager) && (
                  <>
                    <Link to="/inventory/edit" className={baseLinkClass(isActive('/inventory/edit'))}>Inventory Edit</Link>
                    <Link to="/analytics" className={baseLinkClass(isActive('/analytics'))}>Analytics</Link>
                    <Link to="/staff" className={baseLinkClass(isActive('/staff'))}>Staff</Link>
                  </>
                )}
                {/* ADMIN */}
                           {isAuthenticated && isAdmin && (
                             <>
                    <Link to="/admin/branches" className={baseLinkClass(isActive('/admin/branches'))}>Branch Management</Link>
                  </>
                )}
              </>
            )}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center space-x-4">
            {isAdmin && isAuthenticated && (
              <div className="flex items-center gap-2 px-3 py-1 bg-gray-800 rounded-lg border border-gray-700">
                <span className="text-xs font-semibold text-[#FFD54F]">Branch:</span>
                <BranchSelector className="bg-transparent text-sm px-2 py-1 rounded border-0 text-white" />
              </div>
            )}
            
            <Link to="/cart" className="relative p-2 hover:bg-white/5 rounded-lg transition-colors">
              <ShoppingCart className="w-6 h-6 text-gray-300 hover:text-[#FFD54F] transition-colors" />
              {getCartCount() > 0 && (
                <span className="absolute -top-1 -right-1 gradient-gold text-black text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                  {getCartCount()}
                </span>
              )}
            </Link>
            
            {isAuthenticated ? (
              <>
                <Link 
                  to="/orders" 
                  className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <User className="w-5 h-5 text-[#FFD54F]" />
                  <span className="text-sm text-[#FFD54F] font-semibold">
                    {user?.name || user?.email?.split('@')[0]}
                  </span>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 hover:text-red-300 rounded-lg transition-all font-medium border border-red-500/30"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="px-4 py-2 text-gray-300 hover:text-[#FFD54F] font-medium transition-colors"
                >
                  Login
                </Link>
                <Link 
                  to="/signup" 
                  className="px-6 py-2 gradient-gold text-black font-semibold rounded-lg hover:shadow-lg hover:shadow-[#FFD54F]/50 transition-all"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="lg:hidden p-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            {mobileMenuOpen ? 
              <X className="w-6 h-6 text-[#FFD54F]" /> : 
              <Menu className="w-6 h-6 text-[#FFD54F]" />
            }
          </button>
        </div>
      </div>

          {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-800 bg-black/95 backdrop-blur-xl">
          <div className="px-4 py-4 space-y-3">
            {/* CHEF: Show only Orders/KDS link */}
            {isAuthenticated && isChef ? (
              <>
                <Link to="/dashboard/orders" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/dashboard/orders'))}>Orders (KDS)</Link>
              </>
            ) : (
              <>
                <Link to="/" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/'))}>Home</Link>
                {!(isAdmin || isManager) && (
                  <Link to="/menu" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/menu'))}>Menu</Link>
                )}
                {!(isAdmin || isManager) && !isStaff && (
                  <Link to="/reservation" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/reservation'))}>Reservations</Link>
                )}
                {!(isAdmin || isManager) && !isStaff && (
                  <Link to="/feedback" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/feedback'))}>Feedback</Link>
                )}
                <Link to="/cart" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/cart'))}>
                  Cart {getCartCount() > 0 && `(${getCartCount()})`}
                </Link>
              </>
            )}
            
            {isAuthenticated ? (
              <>
                {!isChef && !isStaff && !(isAdmin || isManager) && (
                  <Link to="/orders" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/orders'))}>My Orders</Link>
                )}
                {(isAdmin || isManager || isStaff) && (
                  <>
                    {!isChef && (
                      <Link to="/dashboard/reservations" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/dashboard/reservations'))}>Reservations Dashboard</Link>
                    )}
                    {canOrdersKDS && (
                      <Link to="/dashboard/orders" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/dashboard/orders'))}>Orders (KDS)</Link>
                    )}
                    {canBranchOps && (
                      <Link to="/inventory" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/inventory'))}>Inventory</Link>
                    )}
                    {canFeedbackModeration && (
                      <Link to="/feedback/moderate" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/feedback/moderate'))}>Feedback Management</Link>
                    )}
                  </>
                )}
                {(isAdmin || isManager) && (
                  <>
                    <Link to="/inventory/edit" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/inventory/edit'))}>Inventory Edit</Link>
                    <Link to="/analytics" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/analytics'))}>Analytics</Link>
                    <Link to="/staff" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/staff'))}>Staff</Link>
                  </>
                )}
                {isAdmin && (
                  <>
                    <Link to="/admin/branches" onClick={() => setMobileMenuOpen(false)} className={mobileLinkClass(isActive('/admin/branches'))}>Branch Management</Link>
                  </>
                )}
                <button 
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-lg transition-all font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  onClick={() => setMobileMenuOpen(false)} 
                  className="block px-4 py-3 text-center text-gray-300 hover:bg-white/5 rounded-lg transition-all font-medium"
                >
                  Login
                </Link>
                <Link 
                  to="/signup" 
                  onClick={() => setMobileMenuOpen(false)} 
                  className="block px-4 py-3 text-center gradient-gold text-black font-semibold rounded-lg"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
