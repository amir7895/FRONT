import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, UtensilsCrossed, Calendar } from 'lucide-react';
import { mockMenuItems } from '../utils/mockAPI';

const HomePage = () => {
  const navigate = useNavigate();
  const [featuredDishes] = useState(mockMenuItems.filter(item => item.featured).slice(0, 3));

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black z-10" />
          <img 
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80" 
            alt="Luxury Restaurant Interior" 
            className="w-full h-full object-cover opacity-30" 
          />
        </div>

        <div className="relative z-20 text-center px-4 max-w-5xl mx-auto space-y-8 pt-20">
          <Star className="w-12 h-12 text-[#FFD54F] mx-auto animate-pulse" />
          <h1 className="text-5xl sm:text-6xl lg:text-8xl font-bold leading-tight">
            <span className="block text-gradient-gold animate-float">Luxury Dining</span>
            <span className="block text-white mt-2">Reimagined</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Indulge in culinary excellence where every dish is a masterpiece crafted with passion and precision
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <button 
              onClick={() => navigate('/menu')} 
              className="group px-10 py-4 gradient-gold text-black font-bold text-lg rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
            >
              <span className="flex items-center justify-center gap-2">
                <UtensilsCrossed className="w-5 h-5" />
                View Menu
              </span>
            </button>
            <button 
              onClick={() => navigate('/reservation')} 
              className="px-10 py-4 font-bold text-lg rounded-xl border-2 border-[#FFD54F] text-[#FFD54F] hover:bg-[#FFD54F]/10 hover:scale-105 transition-all duration-300"
            >
              <span className="flex items-center justify-center gap-2">
                <Calendar className="w-5 h-5" />
                Reserve Table
              </span>
            </button>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20">
          <div className="w-6 h-10 border-2 border-[#FFD54F] rounded-full flex items-start justify-center p-2">
            <div className="w-1 h-3 bg-[#FFD54F] rounded-full animate-bounce"></div>
          </div>
        </div>
      </section>

      {/* Featured Dishes */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-black via-gray-900 to-black">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl sm:text-5xl font-bold text-gradient-gold">Signature Dishes</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Experience our chef's masterpieces, crafted with the finest ingredients
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredDishes.map(dish => (
              <div 
                key={dish.id} 
                className="group rounded-2xl overflow-hidden bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-gray-700/50 hover:border-[#FFD54F]/50 transition-all hover:scale-105 hover:shadow-2xl hover:shadow-[#FFD54F]/20 duration-500"
              >
                <div className="relative h-64 overflow-hidden">
                  <img 
                    src={dish.image} 
                    alt={dish.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute bottom-4 right-4 px-4 py-2 rounded-full gradient-gold shadow-lg">
                    <span className="text-black font-bold text-lg">${dish.price}</span>
                  </div>
                </div>
                <div className="p-6 space-y-3">
                  <h3 className="text-2xl font-bold text-[#FFD54F] group-hover:text-[#C6A700] transition-colors">
                    {dish.name}
                  </h3>
                  <p className="text-gray-400 leading-relaxed">{dish.description}</p>
                  <button 
                    onClick={() => navigate('/menu')}
                    className="w-full mt-4 py-3 rounded-lg border border-[#FFD54F]/30 text-[#FFD54F] hover:gradient-gold hover:text-black font-semibold transition-all duration-300"
                  >
                    Order Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-gradient-gold mb-4">The Sovereign Experience</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center space-y-4 p-8 rounded-2xl bg-gradient-to-br from-gray-900/50 to-black border border-gray-800 hover:border-[#FFD54F]/30 transition-all">
              <div className="w-16 h-16 mx-auto gradient-gold rounded-full flex items-center justify-center">
                <Star className="w-8 h-8 text-black" />
              </div>
              <h3 className="text-2xl font-bold text-[#FFD54F]">Michelin Quality</h3>
              <p className="text-gray-400">Award-winning cuisine crafted by world-class chefs</p>
            </div>

            <div className="text-center space-y-4 p-8 rounded-2xl bg-gradient-to-br from-gray-900/50 to-black border border-gray-800 hover:border-[#FFD54F]/30 transition-all">
              <div className="w-16 h-16 mx-auto gradient-gold rounded-full flex items-center justify-center">
                <UtensilsCrossed className="w-8 h-8 text-black" />
              </div>
              <h3 className="text-2xl font-bold text-[#FFD54F]">Premium Ingredients</h3>
              <p className="text-gray-400">Only the finest, locally-sourced and imported delicacies</p>
            </div>

            <div className="text-center space-y-4 p-8 rounded-2xl bg-gradient-to-br from-gray-900/50 to-black border border-gray-800 hover:border-[#FFD54F]/30 transition-all">
              <div className="w-16 h-16 mx-auto gradient-gold rounded-full flex items-center justify-center">
                <Calendar className="w-8 h-8 text-black" />
              </div>
              <h3 className="text-2xl font-bold text-[#FFD54F]">Exclusive Ambiance</h3>
              <p className="text-gray-400">Intimate dining in an atmosphere of refined elegance</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-4xl sm:text-5xl font-bold text-white">
            Reserve Your <span className="text-gradient-gold">Exclusive</span> Experience
          </h2>
          <p className="text-xl text-gray-300">
            Limited seating available. Book your table today for an unforgettable evening.
          </p>
          <button 
            onClick={() => navigate('/reservation')}
            className="px-12 py-5 gradient-gold text-black font-bold text-xl rounded-xl hover:shadow-2xl hover:scale-110 transition-all duration-300"
          >
            Make a Reservation
          </button>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
