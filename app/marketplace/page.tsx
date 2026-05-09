'use client';

import React, { useState } from 'react';
import { 
  ChevronLeft, 
  Search, 
  ShoppingBag, 
  Filter, 
  Star, 
  Heart,
  ArrowRight,
  Sparkles,
  ShoppingBasket
} from 'lucide-react';
import Link from 'next/link';

export default function MarketplacePage() {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Incense', 'Idols', 'Books', 'Rituals', 'Attire'];

  const products = [
    {
      id: 1,
      name: 'Pure Mysore Sandalwood',
      price: '₹1,250',
      rating: 4.9,
      reviews: 128,
      category: 'Incense',
      image: 'https://images.unsplash.com/photo-1606293459273-0785160868f7?auto=format&fit=crop&q=80&w=400',
      isNew: true
    },
    {
      id: 2,
      name: 'Brass Ganesh Idol',
      price: '₹3,400',
      rating: 5.0,
      reviews: 45,
      category: 'Idols',
      image: 'https://images.unsplash.com/photo-1590059223970-ebf7141503d6?auto=format&fit=crop&q=80&w=400',
      isNew: false
    },
    {
      id: 3,
      name: 'Vedic Mantra Journal',
      price: '₹450',
      rating: 4.8,
      reviews: 89,
      category: 'Books',
      image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400',
      isNew: true
    },
    {
      id: 4,
      name: 'Hand-rolled Agarbatti',
      price: '₹180',
      rating: 4.7,
      reviews: 210,
      category: 'Incense',
      image: 'https://images.unsplash.com/photo-1590731130394-77c8e9c39ac1?auto=format&fit=crop&q=80&w=400',
      isNew: false
    }
  ];

  const filteredProducts = activeCategory === 'All' 
    ? products 
    : products.filter(p => p.category === activeCategory);

  return (
    <div className="flex flex-col h-full bg-surface-bright overflow-hidden font-sans pb-24">
      
      {/* Header */}
      <header className="px-5 h-20 flex items-center justify-between sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-outline/5 shadow-sm">
        <Link href="/" className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-serif font-bold text-secondary italic">Sacred Market</h1>
        <div className="flex items-center gap-2">
           <button className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
             <Search className="w-5 h-5" />
           </button>
           <button className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary relative">
             <ShoppingBag className="w-5 h-5" />
             <span className="absolute top-2 right-2 w-2 h-2 bg-secondary rounded-full"></span>
           </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-8 space-y-8">
        
        {/* Featured Banner */}
        <section className="relative h-64 rounded-[3rem] overflow-hidden shadow-level-2 group">
           <div className="absolute inset-0 bg-gradient-to-r from-secondary/80 to-transparent z-10"></div>
           <img src="https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=800" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
           <div className="relative h-full flex flex-col justify-center px-10 space-y-3 z-20">
              <span className="text-[9px] font-black text-white/60 uppercase tracking-[0.3em]">Curated Collection</span>
              <h2 className="text-3xl font-serif font-bold text-white leading-tight max-w-[200px]">Festive Ritual Kits</h2>
              <button className="w-fit px-6 py-2.5 bg-white text-secondary rounded-full font-black text-[9px] uppercase tracking-widest shadow-level-1 hover:bg-surface transition-colors flex items-center gap-2">
                 Shop Now <ArrowRight className="w-3 h-3" />
              </button>
           </div>
        </section>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
          {categories.map((cat) => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-6 py-2.5 rounded-full font-black text-[9px] uppercase tracking-widest border transition-all ${activeCategory === cat ? 'bg-secondary text-on-secondary border-secondary shadow-level-1' : 'bg-white text-on-surface-variant/40 border-outline/5'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 pb-12">
          {filteredProducts.map((product) => (
            <div key={product.id} className="space-y-3 group">
               <div className="relative aspect-[4/5] rounded-[2.2rem] overflow-hidden bg-surface-dim/30 border border-outline/5 shadow-sm group-hover:shadow-level-2 transition-all">
                  <img src={product.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                  <button className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-on-surface-variant/40 hover:text-secondary transition-colors">
                     <Heart className="w-4 h-4" />
                  </button>
                  {product.isNew && (
                    <div className="absolute bottom-4 left-4 bg-primary text-on-primary px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest shadow-sm">New</div>
                  )}
               </div>
               <div className="px-1 space-y-1">
                  <div className="flex justify-between items-start">
                     <h3 className="text-sm font-serif font-bold text-secondary leading-tight truncate">{product.name}</h3>
                     <span className="text-[10px] font-black text-on-surface-variant/40">{product.price}</span>
                  </div>
                  <div className="flex items-center gap-1">
                     <Star className="w-2.5 h-2.5 text-primary fill-primary" />
                     <span className="text-[9px] font-bold text-on-surface-variant/40">{product.rating} ({product.reviews})</span>
                  </div>
               </div>
            </div>
          ))}
        </div>

      </main>

      {/* The Offering Bar (Sticky Bottom) */}
      <div className="fixed bottom-24 left-6 right-6 z-40">
         <div className="bg-secondary rounded-full p-1.5 shadow-level-3 flex items-center justify-between border border-white/10 group active:scale-95 transition-all">
            <div className="flex items-center gap-3 px-4">
               <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white">
                  <Sparkles className="w-4 h-4" />
               </div>
               <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Quick Offering</span>
            </div>
            <button className="px-6 py-2.5 bg-white text-secondary rounded-full font-black text-[9px] uppercase tracking-widest">
               Send Bhog
            </button>
         </div>
      </div>
    </div>
  );
}
