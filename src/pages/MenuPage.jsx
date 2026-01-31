import React, { useState, useEffect } from 'react';
import { Search, Plus, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { mockGetMenu } from '../utils/mockAPI';
import LoadingSpinner from '../components/LoadingSpinner';

const MenuPage = () => {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { addToCart } = useCart();
  const [notification, setNotification] = useState(null);
  const [addedItems, setAddedItems] = useState(new Set());

  const categories = ['all', 'starters', 'mains', 'sides', 'desserts', 'drinks'];

  useEffect(() => {
    mockGetMenu().then(data => {
      setMenu(data);
      setLoading(false);
    });
  }, []);

  const filteredMenu = menu.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddToCart = (item) => {
    addToCart(item);
    setNotification(`${item.name} added to cart!`);
    setAddedItems(prev => new Set([...prev, item.id]));
    setTimeout(() => {
      setNotification(null);
      setAddedItems(prev => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }, 2000);
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {notification && (
        <div className="fixed top-24 right-4 z-50 px-6 py-4 gradient-gold text-black font-semibold rounded-lg shadow-2xl animate-float flex items-center gap-2">
          <Check className="w-5 h-5" />
          {notification}
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 space-y-4">
          <h1 className="text-4xl sm:text-6xl font-bold text-gradient-gold">Our Exquisite Menu</h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Discover culinary masterpieces crafted with premium ingredients and passion
          </p>
        </div>

        <div className="max-w-2xl mx-auto mb-8 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search dishes, ingredients, or descriptions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white/5 backdrop-blur-sm border border-gray-700 rounded-xl focus:outline-none focus:border-[#FFD54F] text-white placeholder-gray-500 transition-all"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                selectedCategory === cat
                  ? 'gradient-gold text-black shadow-lg shadow-[#FFD54F]/20 scale-105'
                  : 'bg-white/5 text-gray-300 border border-gray-700 hover:border-[#FFD54F] hover:scale-105'
              }`}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner size="lg" message="Loading menu..." />
        ) : filteredMenu.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-xl">No dishes found matching your criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredMenu.map(item => (
              <div 
                key={item.id} 
                className="group rounded-2xl overflow-hidden bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-gray-700/50 hover:border-[#FFD54F]/50 transition-all hover:scale-105 hover:shadow-2xl hover:shadow-[#FFD54F]/10 duration-500"
              >
                <div className="relative h-56 overflow-hidden">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
                  
                  <div className="absolute top-4 right-4 px-4 py-2 rounded-full gradient-gold shadow-lg">
                    <span className="text-black font-bold text-lg">${item.price.toFixed(2)}</span>
                  </div>

                  <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm border border-[#FFD54F]/30">
                    <span className="text-[#FFD54F] text-xs font-semibold uppercase">{item.category}</span>
                  </div>

                  {item.featured && (
                    <div className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-red-600/80 backdrop-blur-sm">
                      <span className="text-white text-xs font-bold">CHEF'S SPECIAL</span>
                    </div>
                  )}
                </div>

                <div className="p-6 space-y-3">
                  <h3 className="text-xl font-bold text-[#FFD54F] group-hover:text-[#C6A700] transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                  
                  <button 
                    onClick={() => handleAddToCart(item)}
                    disabled={addedItems.has(item.id)}
                    className={`w-full mt-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                      addedItems.has(item.id)
                        ? 'bg-green-600 text-white cursor-not-allowed'
                        : 'border border-[#FFD54F]/30 text-[#FFD54F] hover:gradient-gold hover:text-black hover:shadow-lg'
                    }`}
                  >
                    {addedItems.has(item.id) ? (
                      <>
                        <Check className="w-5 h-5" />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus className="w-5 h-5" />
                        Add to Cart
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && (
          <div className="text-center mt-12">
            <p className="text-gray-400">
              Showing {filteredMenu.length} {filteredMenu.length === 1 ? 'dish' : 'dishes'}
              {searchTerm && ` for "${searchTerm}"`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuPage;
