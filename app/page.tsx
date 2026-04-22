import React from 'react';
import { 
  Search, 
  LayoutGrid, 
  MapPin, 
  ChevronDown, 
  Star, 
  Home, 
  Compass, 
  CalendarDays, 
  User 
} from 'lucide-react';
import Image from 'next/image';

export default function Page() {
  return (
    <div className="flex flex-col h-full relative pb-20">
      
      {/* Top Header */}
      <header className="px-5 pt-6 pb-4 flex justify-between items-center bg-background z-10 sticky top-0">
        <div className="flex items-center gap-1">
          <span className="text-xl font-bold text-brand-maroon">Temple</span>
          <span className="text-xl font-bold text-brand-saffron">Utsav</span>
        </div>
        <div className="w-10 h-10 rounded-full bg-gray-200 border-2 border-white shadow-sm flex items-center justify-center overflow-hidden">
          <User className="w-6 h-6 text-gray-500" />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-5">
        {/* Search Bar */}
        <div className="flex gap-3 items-center mb-4">
          <div className="flex-1 bg-white border border-gray-100 shadow-sm rounded-full px-4 py-3 flex items-center gap-3">
            <Search className="w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search temples, sevas..." 
              className="flex-1 bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400"
            />
          </div>
          <button className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 text-brand-saffron">
            <LayoutGrid className="w-5 h-5" />
          </button>
        </div>

        {/* Location */}
        <div className="flex items-center gap-1.5 mb-6 text-sm font-medium text-gray-700 px-1">
          <MapPin className="w-4 h-4 text-brand-saffron" />
          <span>Hyderabad, Telangana</span>
          <ChevronDown className="w-4 h-4 text-gray-500 ml-0.5" />
        </div>

        {/* Hero Card */}
        <div className="relative w-full h-40 rounded-3xl bg-gradient-to-r from-[#591417] to-[#7f1d1d] overflow-hidden mb-8 shadow-md flex flex-col items-center justify-center">
          {/* Abstract Diya/Flame representation */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="text-4xl mb-2 drop-shadow-lg">🪔</div>
            <h2 className="text-white font-semibold text-lg tracking-wide">Explore Nearby Temples</h2>
          </div>
          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10 blur-xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-brand-saffron opacity-20 rounded-full -ml-8 -mb-8 blur-lg"></div>
        </div>

        {/* Nearby Temples Section */}
        <div className="mb-4 flex justify-between items-end px-1">
          <h3 className="text-lg font-bold text-gray-900">Nearby Temples</h3>
          <span className="text-sm font-medium text-brand-saffron">See All</span>
        </div>

        {/* Horizontal Scroll List */}
        <div className="flex gap-4 overflow-x-auto pb-6 pt-1 -mx-5 px-5 snap-x hide-scrollbar">
          
          {/* Temple Card 1 */}
          <div className="min-w-[260px] max-w-[260px] bg-white rounded-2xl p-3 shadow-sm border border-gray-100 snap-center flex flex-col">
            <div className="relative w-full h-36 rounded-xl overflow-hidden mb-3 bg-gray-100">
              {/* Note: Using generic unsplash image as placeholder */}
              <img 
                src="https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=400" 
                alt="Sri Venkateswara Temple" 
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-semibold flex items-center gap-1 shadow-sm text-gray-700">
                <MapPin className="w-3 h-3 text-gray-500" />
                1.2 km
              </div>
              <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold flex items-center gap-1 shadow-sm text-gray-800">
                <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                4.6
              </div>
            </div>
            <h4 className="font-bold text-gray-900 text-base mb-0.5 leading-tight">Sri Venkateswara Temple, Jubilee Hills</h4>
            <p className="text-xs text-gray-500 mb-4 line-clamp-1">Hindu, Telangana, Info</p>
            <button className="mt-auto w-full py-2.5 rounded-xl bg-brand-saffron text-white font-semibold text-sm shadow-sm active:scale-[0.98] transition-transform">
              Book Seva
            </button>
          </div>

          {/* Temple Card 2 */}
          <div className="min-w-[260px] max-w-[260px] bg-white rounded-2xl p-3 shadow-sm border border-gray-100 snap-center flex flex-col">
            <div className="relative w-full h-36 rounded-xl overflow-hidden mb-3 bg-gray-100">
              <img 
                src="https://images.unsplash.com/photo-1601058497548-f247dfe3398c?auto=format&fit=crop&q=80&w=400" 
                alt="Sita Rama Swamy Temple" 
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-semibold flex items-center gap-1 shadow-sm text-gray-700">
                <MapPin className="w-3 h-3 text-gray-500" />
                2.4 km
              </div>
              <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold flex items-center gap-1 shadow-sm text-gray-800">
                <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                4.8
              </div>
            </div>
            <h4 className="font-bold text-gray-900 text-base mb-0.5 leading-tight">Sita Rama Swamy Temple</h4>
            <p className="text-xs text-gray-500 mb-4 line-clamp-1">Hindu, Telangana, Info</p>
            <button className="mt-auto w-full py-2.5 rounded-xl bg-brand-saffron text-white font-semibold text-sm shadow-sm active:scale-[0.98] transition-transform">
              Book Seva
            </button>
          </div>

        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 w-full bg-white border-t border-gray-100 px-6 py-3 flex justify-between items-center pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.03)] z-50">
        <div className="flex flex-col items-center gap-1 cursor-pointer">
          <Home className="w-6 h-6 text-brand-saffron" />
          <span className="text-[10px] font-bold text-brand-saffron">Home</span>
        </div>
        <div className="flex flex-col items-center gap-1 cursor-pointer">
          <Compass className="w-6 h-6 text-gray-400" />
          <span className="text-[10px] font-medium text-gray-400">Explore</span>
        </div>
        <div className="flex flex-col items-center gap-1 cursor-pointer">
          <CalendarDays className="w-6 h-6 text-gray-400" />
          <span className="text-[10px] font-medium text-gray-400">Bookings</span>
        </div>
        <div className="flex flex-col items-center gap-1 cursor-pointer">
          <User className="w-6 h-6 text-gray-400" />
          <span className="text-[10px] font-medium text-gray-400">Profile</span>
        </div>
      </nav>

      {/* CSS to hide scrollbar for horizontal lists but keep functionality */}
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .pb-safe {
          padding-bottom: env(safe-area-inset-bottom, 12px);
        }
      `}} />
    </div>
  );
}
