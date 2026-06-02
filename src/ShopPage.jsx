// ShopPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, X, ArrowLeft, Minus } from 'lucide-react'; 
import Navbar from './Navbar'; 
import toast from 'react-hot-toast';

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false); 
  const navigate = useNavigate();

  // 页面初始化：加载商品数据与同步本地购物车状态
  useEffect(() => {
    const savedCartRaw = localStorage.getItem('cart');
    const savedCart = savedCartRaw ? JSON.parse(savedCartRaw) : [];
    setCart(savedCart);

    const fetchProducts = async () => {
      try {
        const response = await fetch('http://localhost:8082/api/skincare/products');
        const data = await response.json();
        setProducts(data);
      } catch (error) {
        console.error("无法加载产品仪式:", error);
        toast.error("Failed to connect to the Maison server.");
      }
    };

    fetchProducts();
  }, []);

  // 核心业务：加入购物车函数
  const addToCart = (product) => {
    const userRaw = localStorage.getItem('user');
    const user = userRaw ? JSON.parse(userRaw) : null;
    
    const ritualToast = {
      style: {
        background: '#111',
        color: '#c5a059',
        border: '1px solid rgba(197, 160, 89, 0.3)',
        fontSize: '12px',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        borderRadius: '12px',
        padding: '16px',
      },
      iconTheme: { primary: '#c5a059', secondary: '#111' },
    };

    if (!user) {
      toast.error("Please log in to your account to begin your exclusive LUMIÈRE experience. ✨", ritualToast);
      setTimeout(() => navigate('/login'), 2000);
      return;
    }

    let updatedCart;
    const isExist = cart.find(item => item.id === product.id);
    
    if (isExist) {
      updatedCart = cart.map(item => 
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      updatedCart = [...cart, { ...product, quantity: 1 }];
    }

    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart)); 
    toast.success(`${product.name} added to your ritual.`, ritualToast);
    setIsCartOpen(true);
  };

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

  const removeFromCart = (productId) => {
    const updatedCart = cart.filter(item => item.id !== productId);
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  return (
    <div className="min-h-screen bg-[#f5f2ed] text-black font-sans selection:bg-[#c5a059] selection:text-black scroll-smooth relative overflow-hidden">
      
      {/* 氛围灯光晕 */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-orange-400/5 blur-[150px] rounded-full pointer-events-none select-none z-0" />

      {/* 背景巨型艺术字 */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 pointer-events-none select-none z-0">
        <h2 className="text-[15vw] font-serif text-[#1a1510]/5 leading-none uppercase tracking-widest">
          Collection
        </h2>
      </div>

      {/* 挂载公共导航栏 */}
      <Navbar cart={cart} setIsCartOpen={setIsCartOpen} theme="light" />

      {/* 主体内容 */}
      <div className="max-w-[1600px] mx-auto p-6 md:p-17 pt-28 md:pt-32 relative z-10">
        
        {/* --- PAGE HEADER --- */}
        <div className="mb-16 text-[#1a1a1a]">
          <div className="inline-block border border-[#c5a059]/60 px-4 py-1 rounded-full mb-4 bg-white/40 backdrop-blur-sm">
            <span className="text-[9px] uppercase tracking-[0.4em] text-[#c5a059] font-bold">
              The Complete Catalogue
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-serif text-[#1a1510] tracking-tight">
            Shop The Collection
          </h1>
          <p className="text-gray-500 text-sm mt-4 font-light max-w-xl leading-relaxed">
            Each product in the LUMIÈRE collection is a complete ritual in itself — engineered with 24K gold micro-particles and premium active ingredients to transform your skin.
          </p>
        </div>

        {/* --- PRODUCTS GRID --- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-12">
          {products.map((product) => {
            const isOutOfStock = product.stock <= 0;

            return (
              /* ⭐ 修改点 1：把原本的 rounded-sm 改成了 rounded-2xl（大弧度圆角），配合 overflow-hidden 裁切内部内容 */
              <div 
                key={product.id} 
                className="group bg-white flex flex-col h-full relative border border-black/5 shadow-sm hover:shadow-2xl transition-all duration-500 text-[#1a1a1a] rounded-2xl overflow-hidden"
              >
                {/* 图片容器区域 */}
                {/* ⭐ 修改点 2：去掉了原本的 p-6 内边距，让图片能百分百贴边充满，并移除了 bg-gray-50 保持纯净感 */}
                <div className="relative aspect-square overflow-hidden flex items-center justify-center">
                  <img 
                    src={product.image_url || product.img} 
                    alt={product.name}
                    /* ⭐ 修改点 3：把 object-contain 换成了 object-cover，保证图片完美满铺填满容器 */
                    className={`w-full h-full object-cover transition-transform duration-700 ${
                      isOutOfStock ? 'blur-sm grayscale opacity-60' : 'group-hover:scale-110'
                    }`} 
                  />

                  {/* 右上角售罄标签 */}
                  {isOutOfStock && (
                    <div className="absolute top-4 right-4 bg-black/80 text-[#c5a059] px-3 py-1 rounded-sm shadow-xl z-20">
                      <span className="text-[9px] uppercase tracking-[0.2em] font-bold">
                        Out of Stock
                      </span>
                    </div>
                  )}
                </div>

                {/* 产品详细信息描述区域 */}
                <div className="p-6 flex-grow flex flex-col bg-white">
                  <span className="text-[9px] uppercase tracking-[0.2em] text-[#c5a059] block mb-2 font-medium">
                    {product.category}
                  </span>
                  <h3 className="text-lg font-serif leading-snug tracking-wide text-[#1a1510] min-h-[56px] line-clamp-2">
                    {product.name}
                  </h3>
                  
                  {/* 价格与加购物车控制栏 */}
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                    <span className={`text-lg font-serif ${isOutOfStock ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                      {product.price && product.price.toString().startsWith('$') ? product.price : `$${product.price}`}
                    </span>
                    
                    <button 
                      onClick={() => !isOutOfStock && addToCart(product)} 
                      disabled={isOutOfStock}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
                        isOutOfStock 
                          ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                          : 'bg-[#1a1510] text-white hover:bg-[#c5a059] hover:text-black shadow-md active:scale-95'
                      }`}
                    >
                      {isOutOfStock ? <X size={14} /> : <Plus size={16} />}
                    </button>
                  </div>
                  
                  {/* 低库存动态闪烁提醒 */}
                  {!isOutOfStock && product.stock < 10 && (
                    <p className="text-[9px] text-red-500 uppercase mt-3 tracking-widest font-semibold animate-pulse">
                      Only {product.stock} left in ritual
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* --- EMPTY STATE CONTAINER --- */}
        {products.length === 0 && (
          <div className="text-center py-24 border border-black/5 rounded-xl bg-white/50 mt-8 backdrop-blur-sm">
            <p className="text-gray-500 italic text-sm">Preparing the skincare formulas. Please wait...</p>
          </div>
        )}
        
      </div>

      {/* 购物车侧边栏 */}
      <div className={`fixed inset-y-0 right-0 w-full md:w-[400px] bg-[#0a0a0a] z-[200] shadow-2xl transform transition-transform duration-500 ease-in-out border-l border-white/5 ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-full flex flex-col p-8 text-white">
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
                <div key={item.id} className="group bg-white/5 flex gap-5 items-center p-3 rounded-xl border border-white/5 animate-fadeIn text-white">
                  <div className="relative w-20 h-20 bg-white rounded-lg overflow-hidden flex-shrink-0 p-1">
                    <img src={item.image_url || item.img} className="w-full h-full object-contain" alt={item.name} />
                  </div>

                  <div className="flex-grow flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-serif text-white tracking-wide max-w-[150px] leading-relaxed">{item.name}</h4>
                      <button onClick={() => removeFromCart(item.id)} className="text-gray-600 hover:text-red-400 transition-colors">
                        <X size={12} />
                      </button>
                    </div>
                    
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-[#c5a059] font-serif text-sm">
                        ${(parseFloat(item.price.toString().replace('$', '')) * item.quantity).toFixed(2)}
                      </span>

                      <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-full px-3 py-1 scale-90 origin-right">
                        <button onClick={() => updateQuantity(item.id, -1)} className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-[#c5a059] transition-colors">
                          <Minus size={12} />
                        </button>
                        <span className="text-[10px] font-bold text-white w-4 text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-[#c5a059] transition-colors">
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
                <span className="text-[#c5a059] font-serif">${cart.reduce((total, item) => total + (parseInt(item.price.toString().replace('$', '')) * item.quantity), 0)}</span>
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

      {/* 遮罩层 */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[150]" onClick={() => setIsCartOpen(false)} />
      )}

    </div>
  );
}