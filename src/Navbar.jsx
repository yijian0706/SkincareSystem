// Navbar.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, ShieldCheck, Clock, LogOut } from 'lucide-react';

// ⭐ 1. 让组件能够接收外部传进来的 theme 参数（默认为 dark 确保首页不受影响）
export default function Navbar({ cart, setIsCartOpen, theme = 'dark' }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const loggedInUser = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ⭐ 2. 核心动态样式计算：
  // 如果滚动了，全站统一变回暗黑色半透明底 + 白色字
  // 如果在最顶部没滚动：
  //    - theme 为 light 时：变透明底 + 高奢暗黑色文字 text-[#1a1510]
  //    - theme 为 dark 时：变透明底 + 白色文字 text-gray-300
  const navBgClass = isScrolled 
    ? "bg-[#0a0a0a]/85 backdrop-blur-xl shadow-2xl" 
    : "bg-transparent";

  const textClass = isScrolled
    ? "text-gray-300 hover:text-[#c5a059]"
    : theme === 'light'
      ? "text-[#1a1510] hover:text-[#c5a059] font-medium" 
      : "text-gray-300 hover:text-[#c5a059]";

  const cartTextClass = isScrolled
    ? "text-gray-400 group-hover:text-[#c5a059]"
    : theme === 'light'
      ? "text-[#1a1510]/80 group-hover:text-[#c5a059] font-medium"
      : "text-gray-400 group-hover:text-[#c5a059]";

  const loginTextClass = isScrolled
    ? "text-gray-400 hover:text-white"
    : theme === 'light'
      ? "text-[#1a1510]/80 hover:text-black font-medium"
      : "text-gray-400 hover:text-white";

  const profileLabelClass = isScrolled
    ? "text-gray-500 group-hover:text-white"
    : theme === 'light'
      ? "text-[#1a1510]/60 group-hover:text-black"
      : "text-gray-500 group-hover:text-white";

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] w-full h-20 transition-all duration-500 ease-in-out px-6 md:px-12 flex items-center justify-between ${navBgClass}`}>
      {/* 左侧 Logo */}
      <div className="flex items-center gap-2">
        <Link to="/">
          <div className="w-8 h-8 bg-gradient-to-tr from-orange-400 to-emerald-400 rounded-full opacity-80" />
        </Link>
      </div>
      
      {/* 中间菜单 */}
      <div className="hidden md:flex space-x-10 text-[11px] uppercase tracking-[0.2em] font-light">
        <a href="/#about" className={`transition-colors duration-300 ${textClass}`}>About</a>
        <a href="/#ingredients" className={`transition-colors duration-300 ${textClass}`}>Ingredients</a>
        <a href="/#ritual" className={`transition-colors duration-300 ${textClass}`}>Ritual</a>
        <Link to="/shop" className={`transition-colors duration-300 ${textClass}`}>Collection</Link>
      </div>

      {/* 右侧交互区域 */}
      <div className="flex gap-6 items-center">
        
        {/* 1. 购物车按钮 */}
        <button onClick={() => setIsCartOpen(true)} className="relative mr-2 group">
          <span className={`text-[10px] uppercase tracking-[0.2em] transition-colors ${cartTextClass}`}>
            Cart
          </span>
          {cart.length > 0 && (
            <span className="absolute -top-3 -right-3 bg-[#c5a059] text-black text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          )}
        </button>

        {/* 2. 用户状态逻辑 */}
        {loggedInUser ? (
          <div className="relative flex items-center gap-4 animate-fadeIn">
            <div 
              className="flex flex-col items-end cursor-pointer group"
              onClick={() => setIsProfileOpen(!isProfileOpen)}
            >
              <span className={`text-[9px] uppercase tracking-[0.2em] font-light transition-colors ${profileLabelClass}`}>The Ritual of</span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#c5a059] font-bold group-hover:text-white transition-colors">
                  {loggedInUser.username}
                </span>
                <ChevronDown size={10} className={`text-[#c5a059] transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`} />
              </div>
            </div>

            {isProfileOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)}></div>
                <div className="absolute top-12 right-0 w-52 bg-[#111] border border-white/5 rounded-xl shadow-2xl py-3 z-20 animate-fadeInUp overflow-hidden text-white">
                  {loggedInUser.role === 'admin' && (
                    <Link 
                      to="/admin" 
                      className="flex items-center gap-3 px-5 py-3 text-[10px] uppercase tracking-widest text-[#c5a059] hover:bg-[#c5a059]/10 transition-all font-bold border-b border-white/5"
                    >
                      <ShieldCheck size={12} /> Admin Dashboard
                    </Link>
                  )}
                  <Link 
                    to="/order-history" 
                    className="flex items-center gap-3 px-5 py-3 text-[10px] uppercase tracking-widest text-gray-400 hover:bg-white/5 hover:text-[#c5a059] transition-all"
                  >
                    <Clock size={12} /> Order History
                  </Link>
                  <div className="h-[1px] bg-white/5 my-2 mx-4" />
                  <button 
                    onClick={() => { 
                      localStorage.removeItem('user'); 
                      navigate('/'); 
                    }}
                    className="w-full flex items-center gap-3 px-5 py-3 text-[10px] uppercase tracking-widest text-gray-500 hover:text-red-400 transition-all"
                  >
                    <LogOut size={12} /> Exit Ritual
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-6">
            <Link to="/login" className={`text-[10px] uppercase tracking-[0.2em] transition-colors ${loginTextClass}`}>
              Login
            </Link>
            
            {/* 顶部的 Shop Now 按钮动态变化边框色 */}
            <Link 
              to="/shop" 
              className={`px-8 py-2 text-[10px] uppercase tracking-[0.2em] rounded-full transition-all duration-500 border ${
                isScrolled 
                  ? "bg-[#c5a059] border-[#c5a059] text-black font-bold shadow-lg shadow-[#c5a059]/20" 
                  : theme === 'light'
                    ? "border-[#1a1510]/30 text-[#1a1510] hover:bg-[#1a1510] hover:text-white"
                    : "bg-white/10 border-white/20 text-white hover:bg-white hover:text-black"
              }`}
            >
              Shop Now
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}