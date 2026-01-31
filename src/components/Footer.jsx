import React from 'react';
import { Link } from 'react-router-dom';
import { ChefHat, Mail, Phone, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-black border-t border-gray-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-3 group">
              <ChefHat className="w-8 h-8 text-[#FFD54F] group-hover:scale-110 transition-transform" />
              <span className="text-2xl font-bold text-gradient-gold">The Sovereign</span>
            </Link>
            <p className="text-gray-400 leading-relaxed">
              Experience luxury dining where every dish is a masterpiece crafted with passion and precision.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 border border-gray-700 hover:border-[#FFD54F] flex items-center justify-center transition-all hover:scale-110">
                <Facebook className="w-5 h-5 text-gray-400 hover:text-[#FFD54F]" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 border border-gray-700 hover:border-[#FFD54F] flex items-center justify-center transition-all hover:scale-110">
                <Instagram className="w-5 h-5 text-gray-400 hover:text-[#FFD54F]" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 border border-gray-700 hover:border-[#FFD54F] flex items-center justify-center transition-all hover:scale-110">
                <Twitter className="w-5 h-5 text-gray-400 hover:text-[#FFD54F]" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold text-[#FFD54F] mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-400 hover:text-[#FFD54F] transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/menu" className="text-gray-400 hover:text-[#FFD54F] transition-colors">Menu</Link>
              </li>
              <li>
                <Link to="/reservation" className="text-gray-400 hover:text-[#FFD54F] transition-colors">Reservations</Link>
              </li>
              <li>
                <Link to="/feedback" className="text-gray-400 hover:text-[#FFD54F] transition-colors">Feedback</Link>
              </li>
              <li>
                <Link to="/orders" className="text-gray-400 hover:text-[#FFD54F] transition-colors">My Orders</Link>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h3 className="text-lg font-bold text-[#FFD54F] mb-4">Opening Hours</h3>
            <ul className="space-y-2 text-gray-400">
              <li className="flex justify-between">
                <span>Monday - Thursday</span>
                <span className="text-white">5:00 PM - 11:00 PM</span>
              </li>
              <li className="flex justify-between">
                <span>Friday - Saturday</span>
                <span className="text-white">5:00 PM - 12:00 AM</span>
              </li>
              <li className="flex justify-between">
                <span>Sunday</span>
                <span className="text-white">4:00 PM - 10:00 PM</span>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-bold text-[#FFD54F] mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-gray-400">
                <MapPin className="w-5 h-5 text-[#FFD54F] flex-shrink-0 mt-1" />
                <span>123 Luxury Avenue<br />New York, NY 10001</span>
              </li>
              <li className="flex items-center gap-3 text-gray-400">
                <Phone className="w-5 h-5 text-[#FFD54F] flex-shrink-0" />
                <a href="tel:+15551234567" className="hover:text-[#FFD54F] transition-colors">
                  +1 (555) 123-4567
                </a>
              </li>
              <li className="flex items-center gap-3 text-gray-400">
                <Mail className="w-5 h-5 text-[#FFD54F] flex-shrink-0" />
                <a href="mailto:reservations@sovereign.com" className="hover:text-[#FFD54F] transition-colors">
                  reservations@sovereign.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © 2025 The Sovereign Restaurant. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm">
            <a href="#" className="text-gray-500 hover:text-[#FFD54F] transition-colors">Privacy Policy</a>
            <a href="#" className="text-gray-500 hover:text-[#FFD54F] transition-colors">Terms of Service</a>
            <a href="#" className="text-gray-500 hover:text-[#FFD54F] transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
