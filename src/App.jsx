// App.jsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Plus, Minus, X, Check } from 'lucide-react';
import Register from './Register';
import Login from './Login';
import Checkout from './Checkout';
import OrderSuccess from './OrderSuccess';
import OrderHistory from './OrderHistory';
import AdminDashboard from './AdminDashboard';
import FormulaPage from './FormulaPage';
import ShopPage from './ShopPage'; 
import Navbar from './Navbar'; // ⭐ 引入你刚抽离出来的公用导航栏组件
import { Toaster } from 'react-hot-toast';

// =========================================================================
// --- LANDING PAGE COMPONENT (首页组件) ---
// =========================================================================
const LandingPage = () => {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // 首页初始化：同步本地的购物车数据
    const savedCartRaw = localStorage.getItem('cart');
    const savedCart = savedCartRaw ? JSON.parse(savedCartRaw) : [];
    setCart(savedCart);
  }, []);

  // 购物车内数量调整逻辑
  const updateQuantity = (productId, delta) => {
    let updatedCart = cart.map(item => {
      if (item.id === productId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean);

    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  // 购物车内移除商品逻辑
  const removeFromCart = (productId) => {
    const updatedCart = cart.filter(item => item.id !== productId);
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  return (
    <div className="bg-[#0a0a0a] text-white font-sans selection:bg-[#c5a059] selection:text-black scroll-smooth">
      
      {/* ⭐ 核心改变：原本长长的一坨 Navbar 死代码，现在被这一行高复用组件完美取代 */}
      <Navbar cart={cart} setIsCartOpen={setIsCartOpen} />

      {/* --- SECTION 1: HERO --- */}
      <header className="min-h-screen flex flex-col">
        <main className="flex-grow flex items-center">
          <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-32 items-center relative py-16">
            <div className="z-10">
              <div className="inline-block border border-[#c5a059]/30 px-4 py-1 rounded-full mb-8">
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#c5a059]">Best Seller — New Formula</span>
              </div>
              <h1 className="mb-8">
                <span className="block text-4xl md:text-5xl italic font-serif text-[#c5a059] mb-2">Radiance</span>
                <span className="block text-6xl md:text-8xl font-medium tracking-tight">Redefined</span>
              </h1>
              <p className="max-w-md text-gray-400 text-sm leading-relaxed mb-10 font-light">
                A breakthrough 30ml serum infused with 24K gold micro-particles and tri-peptide complex. 
                Visibly lifts, firms, and illuminates in just 7 days.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Link to="/shop" className="bg-[#c5a059] text-black px-8 py-4 rounded-full text-[11px] uppercase font-bold tracking-widest hover:bg-[#d4b475] transition">
                  Discover Now
                </Link>
                <button className="border border-gray-700 px-8 py-4 rounded-full text-[11px] uppercase tracking-widest hover:border-white transition">Learn More</button>
              </div>
              <div className="mt-20 pt-8 flex gap-8 md:gap-12">
                {[{ label: 'Volume', val: '30ml' }, { label: 'Visible Results', val: '7 Days' }, { label: 'Satisfaction', val: '98%' }].map((stat, i) => (
                  <div key={i}>
                    <div className="text-xl font-medium">{stat.val}</div>
                    <div className="text-[10px] uppercase tracking-tighter text-gray-500">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-md aspect-[4/5] overflow-hidden rounded-sm shadow-2xl">
                <img src="/SkincareSystem/112.png" alt="Radiance Serum" className="w-full h-full object-cover" />
                <div className="absolute top-10 -right-4 bg-[#1a1a1a]/90 backdrop-blur-md border border-gray-800 p-4 rounded-lg text-center">
                  <div className="text-[9px] uppercase tracking-widest text-gray-500 mb-1">Starting At</div>
                  <div className="text-2xl font-serif text-[#c5a059]">$148</div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </header>

      {/* --- SECTION 2: ABOUT / MOISTURE --- */}
      <section id="about" className="py-32 px-6 md:px-12 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          <div className="relative group order-2 lg:order-1">
            <div className="relative aspect-square overflow-hidden rounded-sm bg-[#1a1a1a]">
              <img src="https://readdy.ai/api/search-image?query=luxury%20white%20cream%20jar%20with%20gold%20lid%20skincare%20moisturizer%20product%20on%20warm%20beige%20background%2C%20elegant%20beauty%20photography%2C%20soft%20diffused%20lighting%20highlighting%20cream%20texture%2C%20premium%20cosmetics%20branding%20still%20life%2C%20minimalist%20aesthetic%20with%20rose%20petals%20and%20botanical%20elements&width=600&height=700&seq=showcase_moisturizer_01&orientation=portrait" alt="Hydration Formula" className="w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-[#c5a059] px-6 py-2 rounded-full shadow-xl text-black text-xs font-bold tracking-widest">
                $98
              </div>
            </div>
          </div>
          <div className="flex flex-col items-start order-1 lg:order-2">
            <div className="inline-block border border-[#c5a059]/40 px-4 py-1 rounded-full mb-6">
              <span className="text-[9px] uppercase tracking-[0.4em] text-[#c5a059]">Deep Hydration</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-serif leading-tight mb-8">
              24-Hour <br /> <span className="italic text-[#c5a059]">Luminous</span> Moisture
            </h2>
            <ul className="space-y-4 mb-12">
              {["Restores moisture barrier", "Plumps fine lines", "Balances skin tone", "Non-comedogenic"].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-[13px] text-gray-300 tracking-wide font-light">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#c5a059]" /> {item}
                </li>
              ))}
            </ul>
            <button className="flex items-center gap-4 group">
              <Link to="/formula" className="flex items-center gap-4 group cursor-pointer">
                <span className="text-[10px] uppercase tracking-[0.3em] font-bold border-b border-transparent group-hover:border-[#c5a059] transition-all text-white">
                  Explore Formula
                </span>
                <div className="w-10 h-10 rounded-full border border-gray-700 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all">
                  <ArrowRight size={16} />
                </div>
              </Link>
            </button>
          </div>
        </div>
      </section>

      {/* --- SECTION 3: INGREDIENTS --- */}
      <section id="ingredients" className="relative py-32 px-6 md:px-12 bg-gradient-to-b from-[#0a0a0a] via-[#1a1a1a] to-[#f5f2ed]">
        <div className="text-center mb-20">
          <div className="inline-block border border-[#c5a059]/40 px-4 py-1 rounded-full mb-6">
            <span className="text-[9px] uppercase tracking-[0.4em] text-[#c5a059]">Award-Winning</span>
          </div>
          <h2 className="text-5xl md:text-7xl font-serif text-white tracking-tight">The Signature Formula</h2>
        </div>
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="relative flex justify-center">
            <div className="relative z-10 w-full max-w-sm overflow-hidden rounded-sm">
              <img src="/SkincareSystem/112.png" alt="Signature Serum" className="w-full h-full object-cover" />
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-orange-500/10 blur-[120px] rounded-full" />
          </div>
          <div>
            <h3 className="text-4xl md:text-5xl font-serif text-white/90 mb-6">Radiance Revival Serum</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-10">
              {["24K Gold Particles", "Tri-Peptide Complex", "Bakuchiol Extract", "Marine Collagen"].map((active, i) => (
                <div key={i} className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-3 rounded-md backdrop-blur-sm text-xs text-gray-300">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#c5a059]" /> {active}
                </div>
              ))}
            </div>
            <div className="flex gap-12 mb-10 items-end text-white">
              <div>
                <span className="text-[9px] uppercase tracking-widest text-gray-500 block mb-2">Price</span>
                <span className="text-2xl font-serif text-[#c5a059]">$148</span>
              </div>
            </div>
            <Link to="/shop" className="bg-[#111] border border-gray-800 text-white px-10 py-4 rounded-full text-[11px] uppercase font-bold tracking-[0.3em] hover:bg-[#c5a059] hover:text-black transition-all duration-500 flex items-center gap-3 w-fit inline-flex">
              Explore Store <Plus size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* --- SECTION 4: RITUAL / PACKAGING --- */}
      <section id="ritual" className="bg-[#f5f2ed] text-[#1a1a1a] py-32 px-6 md:px-12 relative overflow-hidden">
        <div className="max-w-3xl mx-auto text-center mb-24">
          <div className="inline-block border border-[#c5a059]/40 px-4 py-1 rounded-full mb-6">
            <span className="text-[9px] uppercase tracking-[0.4em] text-[#c5a059] font-bold">Signature Packaging</span>
          </div>
          <h2 className="text-5xl md:text-7xl font-serif mb-6 tracking-tight text-[#1a1510]">Crafted to Unwrap</h2>
          <p className="text-gray-600 text-sm leading-relaxed max-w-xl mx-auto font-light">
            Every bottle is hand-placed into our iconic matte-black signature box, adorned with gold foil embossing.
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-32 items-center">
          <div className="relative flex justify-center lg:justify-start pt-1 lg:translate-x-50 transition-transform duration-700">
            <div className="relative w-72 h-96 bg-[#1a1510] rounded-t-3xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center p-8">
               <span className="text-[#c5a059] font-serif text-3xl tracking-[0.2em] select-none">UMIÈRE</span>
               <span className="text-[#c5a059]/60 text-[8px] tracking-[0.4em] mt-2 select-none">PARIS</span>
               <div className="absolute -left-12 top-1/2 -translate-y-1/2 w-48 h-55 drop-shadow-2xl hover:scale-105 transition-transform duration-500">
                  <img src="/SkincareSystem/112.png" alt="Packaging Preview" className="w-full h-full object-cover" />
               </div>
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[#c5a059]/5 blur-[100px] rounded-full" />
          </div>

          <div className="flex flex-col items-start text-[#1a1a1a] z-10">
            <h3 className="text-4xl md:text-5xl font-serif mb-6 leading-tight">
              The Gift of <br /> <span className="italic text-[#c5a059]">Luminous Skin</span>
            </h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-10 max-w-md font-light">
              Wrapped in our signature matte black box with 24K gold foil embossing, our products arrive as a gift, ensuring your ritual begins the moment you receive it.
            </p>
            
            <div className="flex flex-wrap gap-x-8 gap-y-4 mb-12">
               <Link to="/shop" className="bg-[#1a1510] text-white px-8 py-4 rounded-full text-[10px] uppercase font-bold tracking-widest hover:bg-[#c5a059] transition-all shadow-lg active:scale-95">
                  Shop the collection
               </Link>
               <button className="text-[9px] uppercase tracking-[0.2em] font-bold border-b border-gray-300 hover:border-[#c5a059] transition-all pb-1">
                  Gift options
               </button>
            </div>
            
            <div className="grid grid-cols-2 gap-x-12 gap-y-6 w-full pt-8 border-t border-black/5">
              {["Eco-Friendly Box", "Gold Foil Emboss", "Satin Ribbon", "Personal Note"].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-[10px] text-gray-500 uppercase tracking-widest font-medium">
                  <Check size={14} className="text-[#c5a059]" /> {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --- SECTION 5: INTRO TO CATALOGUE --- */}
      <section id="collection" className="bg-[#f5f2ed] py-32 px-6 md:px-12 relative overflow-hidden text-center">
        <div className="max-w-3xl mx-auto relative z-10 text-[#1a1a1a]">
          <div className="inline-block border border-[#c5a059]/40 px-4 py-1 rounded-full mb-6">
            <span className="text-[9px] uppercase tracking-[0.4em] text-[#c5a059] font-bold">The Full Catalog</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-serif leading-tight mb-6">
            Experience The Entire <br /> LUMIÈRE Line
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed max-w-md mx-auto mb-10 font-light">
            Discover formulas dedicated to hyper-pigmentation, deep texturing, and age-defying luxury.
          </p>
          <Link to="/shop" className="bg-[#1a1510] text-white px-12 py-4 rounded-full text-[11px] uppercase font-bold tracking-[0.2em] hover:bg-[#c5a059] hover:text-black transition-all">
            Enter The Boutique
          </Link>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-[#050505] text-white pt-24 pb-12 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-16 mb-20">
            <div className="lg:col-span-4">
              <div className="w-10 h-10 bg-gradient-to-tr from-orange-400 to-emerald-400 rounded-full opacity-80 mb-8" />
              <p className="text-gray-400 text-sm leading-relaxed max-w-sm mb-10 font-light">
                Born in Grasse, France. Crafted with science, infused with nature. LUMIÈRE redefines luxury skincare for the modern ritual.
              </p>
            </div>

            <div className="lg:col-span-2 text-gray-500">
              <h4 className="text-[10px] uppercase tracking-[0.3em] text-[#c5a059] font-bold mb-8">Ritual</h4>
              <ul className="space-y-4 text-sm font-light">
                {["Morning Routine", "Evening Routine", "Weekly Treatment", "Gift Sets"].map(item => (
                  <li key={item}><a href="#" className="hover:text-white transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2 text-gray-500">
              <h4 className="text-[10px] uppercase tracking-[0.3em] text-[#c5a059] font-bold mb-8">The House</h4>
              <ul className="space-y-4 text-sm font-light">
                {["Our Story", "Ingredients", "Sustainability", "Press"].map(item => (
                  <li key={item}><a href="#" className="hover:text-white transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4">
              <h4 className="text-[10px] uppercase tracking-[0.3em] text-[#c5a059] font-bold mb-8">Join the Ritual</h4>
              <p className="text-gray-400 text-sm mb-8 font-light">Receive exclusive skincare rituals, early access to launches, and members-only offers.</p>
              <div className="flex flex-col gap-3">
                <input 
                  type="email" 
                  placeholder="Your email address" 
                  className="bg-white/5 border border-white/10 rounded-full px-6 py-4 text-sm focus:outline-none focus:border-[#c5a059] transition-all"
                />
                <button className="bg-[#c5a059] text-black text-[10px] uppercase font-bold tracking-[0.2em] py-4 rounded-full hover:bg-white transition-all duration-500">
                  Subscribe
                </button>
              </div>
            </div>
          </div>

          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] uppercase tracking-widest text-gray-600">
            <p>© 2026 LUMIÈRE Skincare. All rights reserved.</p>
            <div className="flex gap-8">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Cookie Settings</a>
            </div>
          </div>
        </div>
      </footer>

      {/* --- CART DRAWER --- */}
      <div className={`fixed inset-y-0 right-0 w-full md:w-[400px] bg-[#0a0a0a] z-[200] shadow-2xl transform transition-transform duration-500 ease-in-out border-l border-white/5 ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-full flex flex-col p-8">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-xl font-serif text-[#c5a059] italic">Your Ritual Cart</h2>
            <button onClick={() => setIsCartOpen(false)} className="text-gray-500 hover:text-white">Close</button>
          </div>

          <div className="flex-grow overflow-y-auto space-y-8 pr-2 custom-scrollbar">
            {cart.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-center">
                <p className="text-gray-600 text-sm italic mb-4">Your ritual is empty.</p>
                <button onClick={() => setIsCartOpen(false)} className="text-[10px] uppercase tracking-widest text-[#c5a059] border-b border-[#c5a059]/30 pb-1">Start Exploring</button>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="flex gap-5 items-center group animate-fadeIn">
                  <div className="relative w-20 h-20 bg-white/5 rounded-xl overflow-hidden flex-shrink-0 border border-white/5">
                    <img src={item.image_url || item.img} className="w-full h-full object-contain p-2" alt={item.name} />
                  </div>

                  <div className="flex-grow flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-serif text-white tracking-wide max-w-[150px] leading-relaxed">{item.name}</h4>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-gray-600 hover:text-red-400 transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </div>
                    
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-[#c5a059] font-serif text-sm">
                        ${(parseFloat(item.price.toString().replace('$', '')) * item.quantity).toFixed(2)}
                      </span>

                      <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-full px-3 py-1 scale-90 origin-right">
                        <button 
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-[#c5a059] transition-colors"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-[10px] font-bold text-white w-4 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-[#c5a059] transition-colors"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="pt-8 border-t border-white/10 mt-auto">
              <div className="flex justify-between mb-6">
                <span className="text-[10px] uppercase tracking-widest text-gray-400">Total Ritual</span>
                <span className="text-[#c5a059] font-serif">
                  ${cart.reduce((total, item) => total + (parseInt(item.price.replace('$', '')) * item.quantity), 0)}
                </span>
              </div>
              <button 
                onClick={() => {
                  localStorage.setItem('cart', JSON.stringify(cart)); 
                  setIsCartOpen(false);
                  navigate('/checkout');
                }}
                className="w-full bg-[#c5a059] text-black py-4 rounded-full text-[10px] uppercase font-bold tracking-widest hover:bg-white transition-all"
              >
                Proceed to Checkout
              </button>
            </div>
          )}
        </div>
      </div>

      {isCartOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[150]" onClick={() => setIsCartOpen(false)} />
      )}
    </div>
  );
};

// =========================================================================
// --- MAIN APP COMPONENT WITH ROUTING (系统主路由配置) ---
// =========================================================================
function App() {
  return (
    <Router basename="/SkincareSystem">
      <Toaster 
        position="top-center" 
        toastOptions={{
          duration: 3000,
          style: {
            background: '#111',
            color: '#c5a059',
            border: '1px solid rgba(197, 160, 89, 0.3)',
          }
        }} 
      />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/order-history" element={<OrderHistory />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/formula" element={<FormulaPage />} />
        <Route path="/shop" element={<ShopPage />} /> 
      </Routes>
    </Router>
  );
}

export default App;