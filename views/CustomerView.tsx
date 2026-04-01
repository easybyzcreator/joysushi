
import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MenuItem, CartItem, CustomerData, AppSettings, Order, Category } from '../types';
import { Logo } from '../components/Logo';
import { 
  Plus, Minus, ChevronRight, 
  Phone, MapPin, User, FileText, CheckCircle, Info, ArrowLeft,
  Cake, Send, Clock, Mail, Hash, Navigation, MessageSquare, CalendarDays, Utensils, AlertTriangle, X
} from 'lucide-react';

interface CustomerViewProps {
  menu: MenuItem[];
  categories: Category[];
  settings: AppSettings;
  onCompleteOrder: (order: Order) => void;
}

const ProgressiveImage: React.FC<{ 
  src: string; 
  alt: string; 
  className?: string;
  onInitialLoad?: () => void;
  isPriority?: boolean;
}> = ({ src, alt, className, onInitialLoad, isPriority }) => {
  const [isLoaded, setIsLoaded] = useState(false);

  const handleLoad = () => {
    if (!isLoaded) {
      setIsLoaded(true);
      if (onInitialLoad) onInitialLoad();
    }
  };

  return (
    <div className={`relative overflow-hidden ${className} bg-slate-900/50`}>
      <AnimatePresence>
        {!isLoaded && (
          <motion.div 
            key="placeholder"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10"
          >
            <div className="w-full h-full bg-slate-800 animate-pulse flex items-center justify-center">
              <Utensils className="text-slate-700/50 w-1/3 h-1/3" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.img
        src={src}
        alt={alt}
        loading={isPriority ? "eager" : "lazy"}
        onLoad={handleLoad}
        initial={{ opacity: 0 }}
        animate={{ opacity: isLoaded ? 1 : 0 }}
        transition={{ duration: 0.4 }}
        className="w-full h-full object-cover"
      />
    </div>
  );
};

const CustomerView: React.FC<CustomerViewProps> = ({ menu, categories, settings, onCompleteOrder }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [step, setStep] = useState<'menu' | 'cart' | 'checkout' | 'success'>('menu');
  const [requestModal, setRequestModal] = useState<{ isOpen: boolean, message: string }>({ isOpen: false, message: '' });
  const [menuAnimationDone, setMenuAnimationDone] = useState(false);
  const [loadedImagesCount, setLoadedImagesCount] = useState(0);
  const [isInitialLoadingDone, setIsInitialLoadingDone] = useState(false);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  
  const [customerData, setCustomerData] = useState<CustomerData>({
    fullName: '',
    phone: '',
    email: '',
    street: '',
    number: '',
    city: '',
    zipCode: '',
    reference: '',
    birthday: '',
    instructions: ''
  });

  useEffect(() => {
    const savedData = localStorage.getItem('customerData');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setCustomerData(prev => ({ ...prev, ...parsed }));
      } catch (e) {
        console.error('Error loading saved customer data:', e);
      }
    }
  }, []);

  const activeMenu = useMemo(() => menu.filter(item => item.isActive), [menu]);

  const categoriesWithItems = useMemo(() => 
    categories.filter(cat => activeMenu.some(item => item.category === cat.id)),
    [categories, activeMenu]
  );

  const targetImageCount = useMemo(() => Math.min(activeMenu.length, 3), [activeMenu]);

  const handleImageLoad = () => {
    setLoadedImagesCount(prev => prev + 1);
  };

  const loadingPercentage = useMemo(() => {
    if (activeMenu.length === 0) return 15;
    if (targetImageCount === 0) return 100;
    const progress = loadedImagesCount / targetImageCount;
    return Math.min(Math.round(15 + (progress * 85)), 100);
  }, [loadedImagesCount, targetImageCount, activeMenu.length]);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (minTimeElapsed) {
      if (menu.length > 0 && activeMenu.length === 0) {
        setIsInitialLoadingDone(true);
      } else if (targetImageCount > 0 && loadedImagesCount >= targetImageCount) {
        setIsInitialLoadingDone(true);
      }
    }
  }, [minTimeElapsed, loadedImagesCount, targetImageCount, activeMenu.length, menu.length]);

  useEffect(() => {
    // Se o menu estiver vazio (realmente vazio no banco), liberamos a animação
    if (menu.length > 0 && activeMenu.length === 0) {
      setMenuAnimationDone(true);
    }
  }, [menu, activeMenu]);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === id);
      if (existing && existing.quantity > 1) {
        return prev.map(i => i.id === id ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return prev.filter(i => i.id !== id);
    });
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const price = item.isPromo && item.promoPrice ? item.promoPrice : item.price;
      return sum + (price * item.quantity);
    }, 0);
  }, [cart]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const isEmailValid = useMemo(() => {
    if (!customerData.email) return true;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    return emailRegex.test(customerData.email);
  }, [customerData.email]);

  const isFormValid = useMemo(() => {
    const { fullName, phone, email, street, city, zipCode, birthday } = customerData;
    const phoneDigits = phone.replace(/\D/g, '');
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    const emailValid = emailRegex.test(email);
    const birthdayValid = birthday.length === 5 && birthday.includes('/');
    return (
      fullName.trim().length >= 3 &&
      phoneDigits.length === 10 &&
      emailValid &&
      street.trim().length >= 3 &&
      city.trim().length >= 2 &&
      zipCode.trim().length >= 5 &&
      birthdayValid
    );
  }, [customerData]);

  /**
   * Lógica de Formatação Inteligente
   * Se o número salvo no Admin tiver 10 dígitos, injetamos '1' (EUA) automaticamente.
   */
  const getFormattedDestinationNumber = () => {
    const raw = settings.whatsappNumber || '';
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 10) {
      return '1' + digits;
    }
    return digits;
  };

  const formatOrderMessage = () => {
    const itemsList = cart.map(i => `${i.quantity}x ${i.name} - $${((i.isPromo && i.promoPrice ? i.promoPrice : i.price) * i.quantity).toFixed(2)}`).join('\n');
    const aptPart = customerData.number ? `, Apt: ${customerData.number}` : '';
    const fullAddress = `${customerData.street}${aptPart}, ${customerData.city}, ${customerData.zipCode}${customerData.reference ? ` (Ref: ${customerData.reference})` : ''}`;
    return `Customer: ${customerData.fullName}\n` +
           `Address: ${fullAddress}\n\n` +
           `Order:\n${itemsList}\n\n` +
           `Total: $${cartTotal.toFixed(2)}`;
  };

  const sendToWhatsApp = (customMessage?: string) => {
    const message = encodeURIComponent(customMessage || formatOrderMessage());
    const digits = getFormattedDestinationNumber();
    window.open(`https://wa.me/${digits}?text=${message}`, '_blank');
  };

  const maskDate = (value: string) => {
    let v = value.replace(/\D/g, '');
    if (v.length > 4) v = v.slice(0, 4);
    if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`;
    return v;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
    setCustomerData({ ...customerData, phone: value });
  };

  const handleCheckout = async () => {
    if (!isFormValid) return;

    // Salva os dados do cliente no localStorage para uso futuro
    localStorage.setItem('customerData', JSON.stringify(customerData));

    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      customer: customerData,
      items: cart,
      total: cartTotal,
      timestamp: Date.now()
    };
    
    // Salva no Firebase Firestore
    onCompleteOrder(newOrder);

    setStep('success');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => {
      sendToWhatsApp();
    }, 500);
  };

  const openRequestModal = (baseMessage: string) => {
    let finalMsg = baseMessage;
    if (cart.length > 0) {
      const itemsList = cart.map(i => `${i.quantity}x ${i.name}`).join('\n');
      finalMsg += `\n\nResumo:\n${itemsList}\nTotal: $${cartTotal.toFixed(2)}`;
    }
    setRequestModal({ isOpen: true, message: finalMsg });
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-500 relative z-10">
        <div className="bg-green-500/20 p-6 md:p-8 rounded-[2.5rem] md:rounded-[3rem] mb-6 border border-green-500/30 shadow-[0_0_50px_rgba(34,197,94,0.2)]">
          <CheckCircle size={64} className="text-green-500 md:w-20 md:h-20" />
        </div>
        <h2 className="text-3xl md:text-4xl font-black mb-4 tracking-tight text-white uppercase leading-none">Order Sent!</h2>
        <div className="bg-slate-900/60 border border-slate-800 p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] max-w-sm mb-10 shadow-2xl">
          <p className="text-slate-200 text-base md:text-lg font-bold leading-relaxed">Thank you, {customerData.fullName.split(' ')[0]}!</p>
          <p className="text-slate-400 mt-4 text-xs font-medium leading-relaxed uppercase tracking-wider">
            Please check your message app. We will get back to you shortly with the final total and estimated delivery time.
          </p>
        </div>
        <button onClick={() => { setCart([]); setStep('menu'); }} className="bg-orange-500 px-10 md:px-12 py-4 md:py-5 rounded-[1.5rem] md:rounded-[2rem] font-black text-white shadow-xl active:scale-95 transition-all uppercase tracking-widest text-sm md:text-base">Back to Menu</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto min-h-screen relative pb-32 sm:pb-48 z-10">
      {step !== 'menu' && (
        <div className="sticky top-0 z-50 p-4 sm:p-6 bg-slate-950/95 backdrop-blur-2xl border-b border-white/5 flex items-center gap-4 sm:gap-5">
           <button onClick={() => setStep(step === 'checkout' ? 'cart' : 'menu')} className="p-3 sm:p-4 bg-slate-900 rounded-2xl text-slate-300 shadow-lg"><ArrowLeft size={20} className="sm:w-6 sm:h-6" /></button>
           <h1 className="font-black text-lg sm:text-xl tracking-tight text-white uppercase">{step === 'cart' ? 'My Order' : 'Delivery Info'}</h1>
        </div>
      )}

      {step === 'menu' && (
        <div className="pt-12 sm:pt-20 pb-12 sm:pb-16 px-6 text-center animate-in slide-in-from-top duration-1000">
          <Logo className="w-32 h-32 sm:w-48 sm:h-48" />
          <div className="mt-8 bg-slate-900/50 backdrop-blur-xl border border-white/5 p-3 sm:p-4 rounded-full inline-flex items-center gap-3 shadow-2xl">
             <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></div>
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">Taking Orders Now</span>
          </div>
          <p className="mt-6 text-xs sm:text-base font-medium text-slate-400 italic leading-relaxed max-w-xs mx-auto text-center">Authentic flavors, <br /> handcrafted with passion, <br /> made just for you.</p>
          
          <AnimatePresence>
            {!isInitialLoadingDone && (
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-6 text-xs sm:text-sm font-medium text-slate-400 italic animate-pulse"
              >
                Loading... {loadingPercentage}%
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}

      <div className="px-5 sm:px-6">
        {step === 'menu' && activeMenu.length > 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: isInitialLoadingDone ? 1 : 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-12 sm:space-y-16"
          >
            {categoriesWithItems.map((category, catIndex) => {
              const categoryItems = activeMenu.filter(item => item.category === category.id);
              return (
                <motion.div 
                  key={category.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: catIndex * 0.1 }}
                >
                  <div className="flex items-center gap-4 mb-8 sm:mb-10">
                    <h2 className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.4em] text-orange-500 whitespace-nowrap">{category.name}</h2>
                    <div className="flex-1 h-px bg-gradient-to-r from-orange-500/50 to-transparent"></div>
                  </div>
                  <div className="grid gap-8 sm:gap-10">
                    {categoryItems.map((item, itemIndex) => {
                      const isLastItem = catIndex === categoriesWithItems.length - 1 && itemIndex === categoryItems.length - 1;
                      const absoluteIndex = activeMenu.findIndex(i => i.id === item.id);
                      const isPriority = absoluteIndex < 3;
                      
                      return (
                        <motion.div 
                          key={item.id} 
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.4, delay: itemIndex * 0.05 }}
                          onAnimationComplete={() => {
                            if (isLastItem) setMenuAnimationDone(true);
                          }}
                          className="group flex items-start gap-4 sm:gap-6 relative"
                        >
                          <ProgressiveImage 
                            src={item.image} 
                            alt={item.name} 
                            className="w-24 h-24 sm:w-28 sm:h-28 rounded-[1.5rem] sm:rounded-[2rem] shadow-2xl shrink-0" 
                            onInitialLoad={isPriority ? handleImageLoad : undefined}
                            isPriority={isPriority}
                          />
                          <div className="flex-1 min-w-0 text-left">
                            <h3 className="font-black text-white text-lg sm:text-xl leading-tight mb-1 sm:mb-2 tracking-tight group-hover:text-orange-400 transition-colors">{item.name}</h3>
                            <p className="text-[10px] sm:text-xs text-slate-500 line-clamp-2 mb-3 sm:mb-4 font-bold">{item.description}</p>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-orange-400 font-black text-lg sm:text-xl tracking-tighter">$ {(item.isPromo && item.promoPrice ? item.promoPrice : item.price).toFixed(2)}</span>
                              <div className="flex items-center gap-2">
                                {cart.find(i => i.id === item.id) ? (
                                  <div className="flex items-center gap-2 sm:gap-4 bg-slate-900 border border-white/5 rounded-xl p-1 shrink-0">
                                    <button onClick={() => removeFromCart(item.id)} className="w-8 h-8 flex items-center justify-center bg-slate-800 rounded-lg text-white"><Minus size={14} /></button>
                                    <span className="font-black text-sm w-4 text-center text-white">{cart.find(i => i.id === item.id)?.quantity}</span>
                                    <button onClick={() => addToCart(item)} className="w-8 h-8 flex items-center justify-center bg-orange-500 rounded-lg text-white"><Plus size={14} /></button>
                                  </div>
                                ) : (
                                  <button onClick={() => addToCart(item)} className="h-9 sm:h-11 px-5 sm:px-7 bg-slate-900 border border-white/10 rounded-xl sm:rounded-[1.5rem] flex items-center gap-2 hover:bg-orange-500 text-white transition-all font-black text-[10px] shadow-xl"><Plus size={16} /> ADD</button>
                                )}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
            {/* Botões integrados ao fluxo do menu - Só aparecem quando a animação do menu termina */}
            <AnimatePresence>
              {menuAnimationDone && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="pt-4 space-y-3 px-1 pb-10"
                >
                  <button onClick={() => openRequestModal("Hi! I would like to request a catering quote.")} className="w-full bg-slate-900 border border-white/10 p-5 sm:p-6 rounded-2xl sm:rounded-[2.5rem] flex items-center justify-center gap-3 transition-all shadow-xl group hover:border-orange-500/50">
                    <Utensils className="text-orange-500 group-hover:scale-110 transition-transform" size={20} />
                    <span className="text-sm sm:text-lg font-black text-white uppercase tracking-tight">Catering Quote</span>
                  </button>
                  <button onClick={() => openRequestModal("Hi! I would like to schedule a sushi order.")} className="w-full bg-slate-900 border border-white/10 p-5 sm:p-6 rounded-2xl sm:rounded-[2.5rem] flex items-center justify-center gap-3 transition-all shadow-xl group hover:border-orange-500/50">
                    <CalendarDays className="text-orange-500 group-hover:scale-110 transition-transform" size={20} />
                    <span className="text-sm sm:text-lg font-black text-white uppercase tracking-tight">Schedule order</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {step === 'cart' && (
          <div className="pt-6 space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">
            {cart.map(item => (
              <div key={item.id} className="bg-slate-900/60 p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2.5rem] flex items-center gap-4 sm:gap-5 border border-white/5">
                <ProgressiveImage src={item.image} alt={item.name} className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl shrink-0" />
                <div className="flex-1 min-w-0 text-left">
                  <h4 className="font-black text-white text-base sm:text-lg uppercase tracking-tight truncate">{item.name}</h4>
                  <p className="text-[10px] sm:text-sm text-slate-500 font-bold">{item.quantity} un • $ {(item.isPromo && item.promoPrice ? item.promoPrice : item.price).toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2 bg-slate-950/50 p-1 rounded-xl shrink-0">
                   <button onClick={() => removeFromCart(item.id)} className="w-8 h-8 flex items-center justify-center text-slate-500"><Minus size={16} /></button>
                   <span className="font-black text-sm text-white">{item.quantity}</span>
                   <button onClick={() => addToCart(item)} className="w-8 h-8 flex items-center justify-center text-orange-500"><Plus size={16} /></button>
                </div>
              </div>
            ))}
            <div className="bg-slate-900/80 p-6 sm:p-8 rounded-[2rem] sm:rounded-[3rem] border border-white/5 space-y-4">
              <div className="flex justify-between items-end"><span className="text-base sm:text-xl font-black text-white uppercase tracking-tight">Grand Total</span><span className="text-3xl sm:text-4xl font-black text-orange-500 tracking-tighter leading-none">$ {cartTotal.toFixed(2)}</span></div>
            </div>
            <button onClick={() => { setStep('checkout'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="w-full bg-orange-500 py-5 sm:py-6 rounded-[1.5rem] sm:rounded-[2.5rem] font-black text-lg sm:text-xl shadow-2xl text-white uppercase">Checkout <ChevronRight size={24} className="inline ml-1" /></button>
          </div>
        )}

        {step === 'checkout' && (
          <div className="pt-6 animate-in fade-in slide-in-from-bottom-5 duration-500 pb-12">
            <div className="mb-8 bg-orange-500 p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] shadow-2xl border border-orange-400/50 overflow-hidden">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-white/20 rounded-full shrink-0"><AlertTriangle className="text-white" size={24} /></div>
                <h3 className="text-white font-black text-lg sm:text-xl uppercase tracking-tight">IMPORTANT INSTRUCTIONS</h3>
              </div>
              <p className="text-white font-bold text-xs sm:text-sm leading-relaxed text-left">
                Please fill in your details correctly. Send your order via WhatsApp or SMS and wait for our reply with the final total (including delivery fee) and estimated delivery time.
              </p>
              <div className="mt-6 pt-5 border-t border-white/20 flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0"></div>
                <p className="text-white font-black text-[9px] sm:text-[10px] uppercase tracking-widest text-left">
                  ORDER CONFIRMED ONLY AFTER MESSAGE & PAYMENT RECEIPT.
                </p>
              </div>
            </div>
            <form onSubmit={(e) => e.preventDefault()} className="space-y-4 sm:space-y-6">
              <div className="bg-slate-900/40 p-3 sm:p-4 rounded-[2rem] sm:rounded-[3.5rem] space-y-3 sm:space-y-4 border border-white/5">
                {[
                  { icon: User, placeholder: "Full Name", key: "fullName", type: "text" },
                  { icon: Phone, placeholder: "Phone (10 digits)", key: "phone", type: "tel", maxLength: 10 },
                  { icon: Mail, placeholder: "Email Address", key: "email", type: "email" },
                  { icon: Cake, placeholder: "Birthday (MM/DD)", key: "birthday", type: "text", maxLength: 5 },
                  { icon: MapPin, placeholder: "Number, Street/Ave", key: "street", type: "text" },
                ].map((input, i) => (
                  <div className="relative group" key={i}>
                    <input.icon className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 transition-colors" size={18} />
                    <input required type={input.type} placeholder={input.placeholder} maxLength={input.maxLength} className="w-full bg-slate-950 border-2 border-transparent focus:border-orange-500 rounded-2xl sm:rounded-[2rem] py-4 sm:py-5 pl-14 sm:pl-16 pr-6 sm:pr-8 outline-none text-white font-bold text-sm sm:text-base" value={(customerData as any)[input.key]} onChange={e => {
                        const val = input.key === 'birthday' ? maskDate(e.target.value) : input.key === 'phone' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value;
                        setCustomerData({...customerData, [input.key]: val});
                      }} />
                  </div>
                ))}
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {[
                    { icon: Hash, placeholder: "Apt", key: "number", optional: true },
                    { icon: Navigation, placeholder: "Zip", key: "zipCode" }
                  ].map((input, i) => (
                    <div className="relative" key={i}>
                      <input.icon className="absolute left-5 sm:left-6 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                      <input required={!input.optional} placeholder={input.placeholder} className="w-full bg-slate-950 border-2 border-transparent focus:border-orange-500 rounded-2xl py-4 sm:py-5 pl-12 sm:pl-14 pr-4 sm:pr-6 outline-none text-white font-bold text-sm sm:text-base" value={(customerData as any)[input.key]} onChange={e => setCustomerData({...customerData, [input.key]: e.target.value})} />
                    </div>
                  ))}
                </div>
                <div className="relative"><Navigation className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600" size={18} /><input required placeholder="City" className="w-full bg-slate-950 border-2 border-transparent focus:border-orange-500 rounded-2xl sm:rounded-[2rem] py-4 sm:py-5 pl-14 sm:pl-16 pr-8 outline-none text-white font-bold text-sm sm:text-base" value={customerData.city} onChange={e => setCustomerData({...customerData, city: e.target.value})} /></div>
                <div className="relative"><FileText className="absolute left-6 top-5 text-slate-600" size={18} /><textarea placeholder="Instructions (Optional)" rows={2} className="w-full bg-slate-950 border-2 border-transparent focus:border-orange-500 rounded-2xl sm:rounded-[2rem] py-4 sm:py-5 pl-14 sm:pl-16 pr-8 outline-none font-medium resize-none text-white text-sm sm:text-base" value={customerData.instructions} onChange={e => setCustomerData({...customerData, instructions: e.target.value})} /></div>
              </div>
              <div className="space-y-3 sm:space-y-4 pt-4">
                <div className="flex justify-between items-center px-4 sm:px-8"><span className="text-slate-500 font-bold uppercase text-[9px] tracking-widest">Total</span><span className="text-2xl font-black text-white leading-none">$ {cartTotal.toFixed(2)}</span></div>
                <div className="grid gap-3">
                  <button type="button" disabled={!isFormValid} onClick={() => handleCheckout()} className={`w-full py-5 rounded-[2rem] font-black text-sm sm:text-base flex items-center justify-center gap-3 uppercase transition-all ${isFormValid ? 'bg-[#22c55e] text-white shadow-lg' : 'bg-slate-800 text-slate-600 opacity-60'}`}><Send size={20} /> WhatsApp</button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>

      {step === 'menu' && cart.length > 0 && (
        <div className="fixed bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 w-[92%] max-w-md z-40 animate-in slide-in-from-bottom-10 duration-500">
           <button onClick={() => { setStep('cart'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="w-full bg-orange-500 p-4 sm:p-5 rounded-2xl sm:rounded-[2.5rem] flex items-center justify-between shadow-2xl text-white active:scale-95 transition-all">
             <div className="flex items-center gap-3 sm:gap-4"><div className="bg-white/20 w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center font-black text-base sm:text-lg">{cartCount}</div><p className="text-white font-black text-sm sm:text-lg uppercase tracking-tight">View Order</p></div>
             <p className="text-white font-black text-xl sm:text-2xl tracking-tighter leading-none">$ {cartTotal.toFixed(2)}</p>
           </button>
        </div>
      )}

      {requestModal.isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-slate-900/90 backdrop-blur-md w-full max-w-sm rounded-[2.5rem] border border-white/10 p-8 shadow-2xl relative animate-in zoom-in duration-300">
            <button onClick={() => setRequestModal({ ...requestModal, isOpen: false })} className="absolute top-6 right-6 p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white"><X size={18} /></button>
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-orange-500/20 rounded-2xl flex items-center justify-center mx-auto text-orange-500"><Send size={32} /></div>
              <div><h2 className="text-2xl font-black text-white uppercase tracking-tight">Send Request</h2><p className="text-slate-400 text-sm font-bold mt-2">How do you prefer to send?</p></div>
              <div className="grid gap-4">
                <button onClick={() => { sendToWhatsApp(requestModal.message); setRequestModal({ ...requestModal, isOpen: false }); }} className="w-full bg-[#22c55e] py-5 rounded-2xl font-black text-white flex items-center justify-center gap-3 transition-all shadow-xl uppercase tracking-widest text-sm"><Send size={20} /> WhatsApp</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerView;
