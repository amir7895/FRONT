import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import BranchSelector from '../components/BranchSelector';
import { mockCreateOrder } from '../utils/mockAPI';
import { createOrder } from '../services/api';

const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, getCartTotal, getCartCount } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { activeBranchId } = useBranch();
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState('');

  const showBranchSelector = user?.role === 'CUSTOMER';

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!activeBranchId) {
      setError('Please select a branch before placing your order.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      if (user?.token) {
        const itemsPayload = cart.map(item => ({
          menuItemId: item.id,
          quantity: item.quantity,
          price: item.price,
        }));
        const payload = {
          items: itemsPayload,
          branchId: activeBranchId,
          total: getCartTotal(),
        };
        await createOrder(payload, user.token);
      } else {
        await mockCreateOrder(cart, getCartTotal());
      }
      setSuccess(true);
      clearCart();
      setTimeout(() => {
        navigate('/orders');
      }, 2000);
    } catch (error) {
      console.error('Checkout failed:', error);
      setError(error?.message || 'Order failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-20 bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <div className="text-center space-y-6">
          <div className="w-20 h-20 mx-auto rounded-full gradient-gold flex items-center justify-center animate-pulse">
            <ShoppingBag className="w-10 h-10 text-black" />
          </div>
          <h2 className="text-3xl font-bold text-gradient-gold">Order Placed Successfully!</h2>
          <p className="text-gray-300">Redirecting to your orders...</p>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-20 bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <div className="text-center space-y-6">
          <ShoppingBag className="w-24 h-24 mx-auto text-gray-600" />
          <h2 className="text-3xl font-bold text-gray-400">Your cart is empty</h2>
          <p className="text-gray-500">Add some delicious items from our menu!</p>
          <button
            onClick={() => navigate('/menu')}
            className="px-8 py-3 gradient-gold text-black font-bold rounded-lg hover:scale-105 transition-all inline-flex items-center gap-2"
          >
            Browse Menu
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-gradient-gold mb-2">Your Cart</h1>
          <p className="text-gray-400">{getCartCount()} {getCartCount() === 1 ? 'item' : 'items'} in your cart</p>
        </div>

        {showBranchSelector && (
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
            <span className="text-sm font-semibold text-[#FFD54F]">Select Branch</span>
            <BranchSelector className="bg-gray-800 text-sm px-3 py-2 rounded border border-gray-700 w-full sm:w-72" />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map(item => (
              <div 
                key={item.id} 
                className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-xl border border-gray-700/50 p-6 hover:border-[#FFD54F]/30 transition-all"
              >
                <div className="flex gap-6">
                  <div className="w-32 h-32 rounded-lg overflow-hidden flex-shrink-0">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 space-y-3">
                    <div>
                      <h3 className="text-xl font-bold text-[#FFD54F]">{item.name}</h3>
                      <p className="text-gray-400 text-sm mt-1">{item.description}</p>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                          className="w-8 h-8 rounded-lg bg-white/5 border border-gray-600 hover:border-[#FFD54F] flex items-center justify-center transition-colors"
                        >
                          <Minus className="w-4 h-4 text-gray-300" />
                        </button>
                        <span className="text-white font-semibold w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 rounded-lg bg-white/5 border border-gray-600 hover:border-[#FFD54F] flex items-center justify-center transition-colors"
                        >
                          <Plus className="w-4 h-4 text-gray-300" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-2xl font-bold text-[#FFD54F]">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                        <p className="text-gray-500 text-sm">${item.price.toFixed(2)} each</p>
                      </div>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-400 hover:text-red-300 text-sm flex items-center gap-2 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-xl border border-gray-700/50 p-6 sticky top-24 space-y-6">
              <h2 className="text-2xl font-bold text-[#FFD54F]">Order Summary</h2>

              <div className="space-y-3 border-b border-gray-700 pb-4">
                <div className="flex justify-between text-gray-300">
                  <span>Subtotal</span>
                  <span>${getCartTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Tax (8%)</span>
                  <span>${(getCartTotal() * 0.08).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Service Fee</span>
                  <span>$5.00</span>
                </div>
              </div>

              <div className="flex justify-between text-xl font-bold">
                <span className="text-white">Total</span>
                <span className="text-gradient-gold">
                  ${(getCartTotal() * 1.08 + 5).toFixed(2)}
                </span>
              </div>

              {error && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}
              {!activeBranchId && !error && (
                <div className="rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-3 text-sm text-yellow-300">
                  Please select a branch before placing your order.
                </div>
              )}

              <button
                onClick={handleCheckout}
                disabled={loading || !activeBranchId}
                className="w-full py-4 gradient-gold text-black font-bold text-lg rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {loading ? 'Processing...' : isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}
              </button>

              <button
                onClick={clearCart}
                className="w-full py-3 border border-red-500/30 text-red-400 font-semibold rounded-lg hover:bg-red-500/10 transition-all"
              >
                Clear Cart
              </button>

              <p className="text-xs text-gray-500 text-center">
                Secure checkout • All prices include tax
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
