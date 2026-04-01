
import React, { useState, useRef, useMemo } from 'react';
import { MenuItem, AppSettings, Order, Category } from '../types';
import { 
  Plus, Settings, Trash2, Eye, EyeOff, 
  Tag, ExternalLink, Search, Filter, Image as ImageIcon,
  Wallet, Phone as PhoneIcon, Users, Calendar, Mail, MapPin,
  User, ShoppingCart, X, Edit3, CreditCard, BarChart3, List, Cake,
  ChevronUp, ChevronDown, Copy, Check, Clock, FileText, ChevronRight, Send, Key, LogOut, Save, AlertTriangle
} from 'lucide-react';

interface AdminViewProps {
  menu: MenuItem[];
  categories: Category[];
  settings: AppSettings;
  orders: Order[];
  toggleItemStatus: (id: string) => void;
  updateItem: (item: MenuItem) => void;
  addItem: (item: MenuItem) => void;
  deleteItem: (id: string) => void;
  deleteOrder: (id: string) => void;
  addCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
  updateCategory: (category: Category) => void;
  reorderCategories: (categories: Category[]) => void;
  updateSettings: (settings: AppSettings) => void;
  onOpenSalesLink: () => void;
  adminPassword?: string;
  onUpdatePassword: (newPass: string) => void;
  onLogout: () => void;
}

const AdminView: React.FC<AdminViewProps> = ({ 
  menu, categories, settings, orders, toggleItemStatus, updateItem, addItem, deleteItem, deleteOrder,
  addCategory, deleteCategory, updateCategory, reorderCategories, updateSettings, onOpenSalesLink,
  adminPassword, onUpdatePassword, onLogout
}) => {
  const [tab, setTab] = useState<'menu' | 'customers'>('menu');
  const [customerSubTab, setCustomerSubTab] = useState<'customers' | 'items' | 'birthdays'>('customers');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [copyingLink, setCopyingLink] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState(false);
  const [orderIdToConfirmDelete, setOrderIdToConfirmDelete] = useState<string | null>(null);

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [isConfirmingCatDelete, setIsConfirmingCatDelete] = useState(false);
  const [isConfirmingItemDelete, setIsConfirmingItemDelete] = useState(false);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' });
  const [passwordError, setPasswordError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const filteredMenu = menu.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const moveCategory = (index: number, direction: 'up' | 'down') => {
    const newCategories = [...categories];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newCategories.length) {
      [newCategories[index], newCategories[targetIndex]] = [newCategories[targetIndex], newCategories[index]];
      reorderCategories(newCategories);
    }
  };

  const isBirthdayThisWeek = (birthdayStr: string) => {
    if (!birthdayStr || !birthdayStr.includes('/')) return false;
    const [m, d] = birthdayStr.split('/').map(Number);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    const bdayThisYear = new Date(today.getFullYear(), m - 1, d);
    const bdayNextYear = new Date(today.getFullYear() + 1, m - 1, d);
    return (bdayThisYear >= today && bdayThisYear <= nextWeek) || 
           (bdayNextYear >= today && bdayNextYear <= nextWeek);
  };

  const birthdayCustomers = useMemo(() => {
    const unique = new Map<string, Order['customer']>();
    orders.forEach(order => {
      if (isBirthdayThisWeek(order.customer.birthday)) {
        unique.set(order.customer.phone, order.customer);
      }
    });
    return Array.from(unique.values()).filter(c => 
      c.fullName.toLowerCase().includes(historySearchTerm.toLowerCase()) ||
      c.phone.includes(historySearchTerm)
    );
  }, [orders, historySearchTerm]);

  const filteredOrders = useMemo(() => {
    return orders.filter(order => 
      order.customer.fullName.toLowerCase().includes(historySearchTerm.toLowerCase()) ||
      order.customer.phone.includes(historySearchTerm)
    );
  }, [orders, historySearchTerm]);

  const itemAnalytics = useMemo(() => {
    const stats: Record<string, { id: string, name: string, quantity: number, totalValue: number, image: string }> = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!stats[item.id]) {
          stats[item.id] = { id: item.id, name: item.name, quantity: 0, totalValue: 0, image: item.image };
        }
        stats[item.id].quantity += item.quantity;
        const price = item.isPromo && item.promoPrice ? item.promoPrice : item.price;
        stats[item.id].totalValue += price * item.quantity;
      });
    });
    return Object.values(stats)
      .filter(stat => stat.name.toLowerCase().includes(historySearchTerm.toLowerCase()))
      .sort((a, b) => b.quantity - a.quantity);
  }, [orders, historySearchTerm]);

  const handleCopySalesLink = () => {
    const salesUrl = `${window.location.origin}/order/joy-unit`;
    navigator.clipboard.writeText(salesUrl);
    setCopyingLink(true);
    setTimeout(() => setCopyingLink(false), 2000);
  };

  const handleSaveContactSettings = () => {
    updateSettings(settings);
    setSaveFeedback(true);
    setTimeout(() => setSaveFeedback(false), 2000);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.current !== adminPassword) {
      setPasswordError('Senha atual incorreta');
      return;
    }
    if (passwordForm.new.length < 4) {
      setPasswordError('Mínimo 4 caracteres');
      return;
    }
    if (passwordForm.new !== passwordForm.confirm) {
      setPasswordError('Senhas não coincidem');
      return;
    }
    onUpdatePassword(passwordForm.new);
    setShowPasswordModal(false);
    setPasswordForm({ current: '', new: '', confirm: '' });
    setPasswordError('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const itemData: any = {
      id: editingItem?.id || Math.random().toString(36).substr(2, 9),
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      price: Number(formData.get('price')),
      category: formData.get('category') as string,
      image: previewImage || editingItem?.image || 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400',
      isActive: editingItem ? editingItem.isActive : true,
      isPromo: formData.get('isPromo') === 'on',
      promoPrice: formData.get('promoPrice') ? Number(formData.get('promoPrice')) : null,
    };
    if (editingItem) updateItem(itemData);
    else addItem(itemData);
    closeModal();
  };

  const closeModal = () => {
    setEditingItem(null);
    setPreviewImage(null);
    setShowModal(false);
    setIsConfirmingItemDelete(false);
  };

  const toggleOrderExpansion = (id: string) => {
    setExpandedOrderId(prev => prev === id ? null : id);
    setOrderIdToConfirmDelete(null);
  };

  const handleCategoryDelete = () => {
    if (editingCategory) {
      deleteCategory(editingCategory.id);
      setShowCategoryModal(false);
      setEditingCategory(null);
      setIsConfirmingCatDelete(false);
    }
  };

  const handleItemDelete = () => {
    if (editingItem) {
      deleteItem(editingItem.id);
      closeModal();
    }
  };

  const handleConfirmDeleteOrder = (id: string) => {
    deleteOrder(id);
    setExpandedOrderId(null);
    setOrderIdToConfirmDelete(null);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-3 md:p-8 animate-in fade-in duration-500 pb-24 text-white">
      <header className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-4 md:p-6 rounded-[1.5rem] md:rounded-[2.5rem] shadow-2xl">
          <div className="flex items-center gap-3 md:gap-4 min-w-0">
            <div className="bg-orange-500 p-1 rounded-xl shadow-lg shadow-orange-500/20 w-12 h-12 md:w-16 md:h-16 flex items-center justify-center overflow-hidden shrink-0">
              <img src="https://i.ibb.co/RTvGXT8R/Logo-B-6.png" alt="Logo Joy Sushi" className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0 overflow-hidden text-left">
              <h1 className="text-lg md:text-2xl font-bold text-white tracking-tight truncate uppercase">Joy Admin</h1>
              <div className="flex gap-3 md:gap-4 mt-1">
                <button type="button" onClick={() => setTab('menu')} className={`text-[10px] md:text-xs font-bold uppercase tracking-widest transition-colors ${tab === 'menu' ? 'text-orange-500 underline decoration-2 underline-offset-4' : 'text-slate-500 hover:text-slate-300'}`}>Menu</button>
                <button type="button" onClick={() => setTab('customers')} className={`text-[10px] md:text-xs font-bold uppercase tracking-widest transition-colors ${tab === 'customers' ? 'text-orange-500 underline decoration-2 underline-offset-4' : 'text-slate-500 hover:text-slate-300'}`}>Pedidos</button>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <div className="flex gap-2 shrink-0">
              <button type="button" onClick={() => setShowPasswordModal(true)} className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-orange-500 rounded-xl transition-all border border-slate-700 shadow-lg"><Key size={18} /></button>
              <button type="button" onClick={onLogout} className="p-3 bg-slate-800 hover:bg-red-500/10 text-slate-400 hover:text-red-500 rounded-xl transition-all border border-slate-700 shadow-lg"><LogOut size={18} /></button>
            </div>
            <div className="flex flex-1 sm:flex-none bg-slate-800 rounded-xl border border-slate-700 shadow-lg overflow-hidden">
              <button type="button" onClick={onOpenSalesLink} className="flex-1 flex items-center justify-center gap-2 px-3 py-3 text-white hover:bg-slate-700 transition-all border-r border-slate-700">
                <ExternalLink size={16} className="text-orange-500" />
                <span className="text-[10px] font-black uppercase tracking-tight hidden sm:block">Link</span>
              </button>
              <button type="button" onClick={handleCopySalesLink} className={`px-4 py-3 transition-all flex items-center justify-center ${copyingLink ? 'bg-green-500 text-white' : 'hover:bg-orange-500 text-slate-400 hover:text-white'}`}>
                {copyingLink ? <Check size={16} strokeWidth={3} /> : <Copy size={16} />}
              </button>
            </div>
            {tab === 'menu' && (
              <button type="button" onClick={() => { setEditingItem(null); setPreviewImage(null); setShowModal(true); }} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-xl transition-all shadow-xl shadow-orange-500/30 font-black text-xs uppercase">
                <Plus size={18} />
                <span>Novo</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {tab === 'menu' ? (
        <div className="space-y-6">
          <section className="bg-slate-900/40 border border-slate-800 rounded-[1.5rem] md:rounded-[2.5rem] p-4 md:p-8 text-left">
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 md:mb-6 flex items-center gap-2"><Settings size={14} /> Recebimento</h2>
            <div className="grid grid-cols-1 gap-3 md:gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 ml-1 uppercase">WhatsApp</label>
                <div className="relative">
                  <PhoneIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-500" size={16} />
                  <input 
                    name="whatsappNumber" 
                    value={settings.whatsappNumber || ''} 
                    onChange={e => updateSettings({ ...settings, whatsappNumber: e.target.value })} 
                    placeholder="5551234567" 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-orange-500 text-white font-bold text-sm" 
                  />
                </div>
              </div>
              <div className="pt-2">
                <button 
                  onClick={handleSaveContactSettings}
                  className={`w-full py-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg ${saveFeedback ? 'bg-green-500 text-white' : 'bg-orange-500 hover:bg-orange-600 text-white'}`}
                >
                  {saveFeedback ? <Check size={18} strokeWidth={3} /> : <Save size={18} />}
                  <span>{saveFeedback ? 'Saved!' : 'Save Contact Settings'}</span>
                </button>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <aside className="lg:col-span-1 space-y-4">
              <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2"><Filter size={14} /> Categorias</h2>
                  <button type="button" onClick={() => {setEditingCategory(null); setNewCatName(''); setIsConfirmingCatDelete(false); setShowCategoryModal(true);}} className="p-2 bg-slate-800 hover:bg-orange-500 rounded-lg text-slate-400 hover:text-white"><Plus size={16} /></button>
                </div>
                <div className="flex flex-col gap-1.5 max-h-[40vh] overflow-y-auto no-scrollbar">
                  <button type="button" onClick={() => setActiveCategory('all')} className={`w-full text-left px-4 py-2.5 rounded-xl transition-all font-bold text-xs uppercase ${activeCategory === 'all' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-800'}`}>Todas</button>
                  {categories.map((cat, index) => (
                    <div key={cat.id} className={`group flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl transition-all ${activeCategory === cat.id ? 'bg-orange-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-800'}`}>
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="flex flex-col shrink-0">
                          <button disabled={index === 0} onClick={(e) => {e.stopPropagation(); moveCategory(index, 'up');}} className="p-0.5 hover:bg-white/20 disabled:opacity-20"><ChevronUp size={12} /></button>
                          <button disabled={index === categories.length - 1} onClick={(e) => {e.stopPropagation(); moveCategory(index, 'down');}} className="p-0.5 hover:bg-white/20 disabled:opacity-20"><ChevronDown size={12} /></button>
                        </div>
                        <button type="button" onClick={() => setActiveCategory(cat.id)} className="flex-1 text-left font-bold text-[11px] truncate uppercase">{cat.name}</button>
                      </div>
                      <button type="button" onClick={() => {setEditingCategory(cat); setNewCatName(cat.name); setIsConfirmingCatDelete(false); setShowCategoryModal(true);}} className="p-1.5 rounded-lg hover:bg-white/20"><Edit3 size={12} /></button>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
            <main className="lg:col-span-3 space-y-4">
              <div className="relative">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input type="text" placeholder="Filtrar pratos..." className="w-full bg-slate-900/40 border border-slate-800 rounded-2xl py-3.5 pl-12 pr-6 outline-none text-white text-sm text-left" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              </div>
              <div className="grid gap-3">
                {filteredMenu.map(item => (
                  <div key={item.id} className={`flex items-center gap-3 bg-slate-900/60 border ${item.isActive ? 'border-slate-800' : 'border-red-900/20 opacity-70'} p-2.5 rounded-[1.25rem] transition-all w-full max-w-full overflow-hidden text-left`}>
                    <img src={item.image} className="w-16 h-16 md:w-20 md:h-20 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <h3 className="font-black text-white text-[13px] md:text-base truncate leading-none mb-0.5">{item.name}</h3>
                      <p className="text-[10px] text-slate-500 truncate leading-relaxed">{item.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[13px] md:text-base font-black ${item.isPromo ? 'text-orange-500' : 'text-white'}`}>$ {(item.isPromo && item.promoPrice ? item.promoPrice : item.price).toFixed(2)}</span>
                        {item.isPromo && <span className="text-[8px] bg-orange-500/20 text-orange-500 px-1.5 py-0.5 rounded font-bold uppercase">Promo</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 px-1">
                      <button type="button" onClick={() => toggleItemStatus(item.id)} className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all ${item.isActive ? 'bg-green-500/10 text-green-500' : 'bg-slate-800 text-slate-600'}`}>
                        {item.isActive ? <Eye size={18} /> : <EyeOff size={18} />}
                      </button>
                      <button type="button" onClick={() => { setEditingItem(item); setPreviewImage(item.image); setShowModal(true); setIsConfirmingItemDelete(false); }} className="w-9 h-9 flex items-center justify-center bg-blue-500/10 text-blue-400 rounded-xl">
                        <Settings size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </main>
          </div>
        </div>
      ) : (
        <section className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 text-left">
          <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800">
            <div className="flex items-center gap-3 mb-4">
              <Users className="text-orange-500" size={20} />
              <h2 className="text-sm font-black text-white uppercase tracking-widest">Controle de Pedidos</h2>
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex bg-slate-950 p-1 rounded-xl gap-1 overflow-x-auto no-scrollbar shrink-0">
                {[
                  { id: 'customers', label: 'Histórico', icon: List },
                  { id: 'items', label: 'Mais Vendidos', icon: BarChart3 },
                  { id: 'birthdays', label: 'Niver', icon: Cake }
                ].map((s) => (
                  <button key={s.id} onClick={() => { setCustomerSubTab(s.id as any); setHistorySearchTerm(''); }} className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-bold text-[10px] transition-all whitespace-nowrap ${customerSubTab === s.id ? 'bg-orange-500 text-white' : 'text-slate-500'}`}>
                    <s.icon size={14} /> {s.label}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                <input type="text" placeholder="Filtrar..." className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-9 pr-4 text-xs text-white" value={historySearchTerm} onChange={e => setHistorySearchTerm(e.target.value)} />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {(customerSubTab === 'birthdays' ? birthdayCustomers : customerSubTab === 'items' ? itemAnalytics : filteredOrders).length === 0 ? (
              <div className="text-center py-20 bg-slate-900/20 rounded-2xl border border-dashed border-slate-800">
                <p className="text-slate-600 font-bold text-xs uppercase tracking-widest">Sem resultados</p>
              </div>
            ) : (
              <div className="space-y-3">
                {customerSubTab === 'customers' && filteredOrders.map(order => (
                  <div key={order.id} className={`bg-slate-900/60 border ${expandedOrderId === order.id ? 'border-orange-500/30' : 'border-slate-800'} rounded-2xl overflow-hidden`}>
                    <button onClick={() => toggleOrderExpansion(order.id)} className="w-full p-4 flex items-center justify-between text-left">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-10 h-10 shrink-0 ${isBirthdayThisWeek(order.customer.birthday) ? 'bg-pink-500/20 text-pink-500' : 'bg-orange-500/20 text-orange-500'} rounded-lg flex items-center justify-center`}>
                          {isBirthdayThisWeek(order.customer.birthday) ? <Cake size={18} /> : <User size={18} />}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-white text-[13px] uppercase truncate">{order.customer.fullName}</h3>
                          <p className="text-[10px] text-slate-500 font-bold uppercase">{formatDate(order.timestamp).split(',')[0]}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-green-400 font-black text-sm">$ {order.total.toFixed(2)}</span>
                        <ChevronRight size={16} className={`text-slate-500 transition-transform ${expandedOrderId === order.id ? 'rotate-180' : ''}`} />
                      </div>
                    </button>
                    {expandedOrderId === order.id && (
                      <div className="p-4 pt-0 border-t border-slate-800/50 space-y-4 animate-in fade-in duration-300">
                        <div className="text-[10px] text-slate-400 space-y-1.5 pt-3">
                          <p className="flex items-center gap-2 font-bold text-slate-300"><Clock size={12} className="text-orange-500" /> Order Date: {formatDate(order.timestamp)}</p>
                          <p className="flex items-center gap-2"><PhoneIcon size={12} /> {order.customer.phone}</p>
                          <p className="flex items-center gap-2"><MapPin size={12} /> {order.customer.street}, {order.customer.number}</p>
                          <p className="flex items-center gap-2"><ShoppingCart size={12} /> {order.items.length} itens</p>
                          {order.customer.birthday && (
                            <p className={`flex items-center gap-2 font-black ${isBirthdayThisWeek(order.customer.birthday) ? 'text-pink-400' : 'text-slate-500'}`}>
                              <Cake size={12} /> Birthday: {order.customer.birthday} {isBirthdayThisWeek(order.customer.birthday) && '🎂 (This week!)'}
                            </p>
                          )}
                        </div>
                        <div className="bg-slate-950/50 p-3 rounded-xl space-y-2">
                           {order.items.map((it, idx) => (
                             <div key={idx} className="flex justify-between text-[10px] font-bold">
                               <span className="text-slate-300">{it.quantity}x {it.name}</span>
                               <span className="text-orange-500">$ {((it.isPromo && it.promoPrice ? it.promoPrice : it.price) * it.quantity).toFixed(2)}</span>
                             </div>
                           ))}
                        </div>
                        
                        {/* BOTÃO DE EXCLUIR PEDIDO */}
                        <div className="pt-2">
                          {orderIdToConfirmDelete === order.id ? (
                            <div className="bg-red-500/10 p-3 rounded-xl flex items-center justify-between gap-4 animate-in slide-in-from-top-2 duration-300">
                              <span className="text-[10px] font-black text-red-500 uppercase">Excluir permanentemente?</span>
                              <div className="flex gap-2">
                                <button onClick={() => setOrderIdToConfirmDelete(null)} className="px-3 py-1.5 bg-slate-800 rounded-lg text-[10px] font-bold text-slate-400">Não</button>
                                <button onClick={() => handleConfirmDeleteOrder(order.id)} className="px-3 py-1.5 bg-red-600 rounded-lg text-[10px] font-bold text-white shadow-lg shadow-red-600/20">Sim, Excluir</button>
                              </div>
                            </div>
                          ) : (
                            <button 
                              onClick={() => setOrderIdToConfirmDelete(order.id)}
                              className="w-full py-2.5 bg-red-500/5 hover:bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-center gap-2 text-red-500/60 hover:text-red-500 transition-all text-[10px] font-black uppercase tracking-widest"
                            >
                              <Trash2 size={14} /> Excluir Registro
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                {customerSubTab === 'items' && itemAnalytics.map((stat, idx) => (
                  <div key={idx} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                    <img src={stat.image} className="w-16 h-16 rounded-xl object-cover shadow-lg" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-black text-white text-sm truncate uppercase">{stat.name}</h4>
                      <div className="flex flex-col mt-0.5">
                        <span className="text-orange-500 font-black text-xl">{stat.quantity} <span className="text-[8px] uppercase text-slate-500 tracking-widest">Unidades</span></span>
                        <span className="text-slate-500 font-bold text-[10px]">Total: $ {stat.totalValue.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {customerSubTab === 'birthdays' && birthdayCustomers.map((cust, idx) => {
                  const firstName = cust.fullName.split(' ')[0].toUpperCase();
                  const message = `Olá ${firstName}! Feliz aniversário! Preparamos um cupom especial de presente para você usar hoje na Joy Sushi. Vamos comemorar?`;
                  const encodedMessage = encodeURIComponent(message);
                  const rawPhone = cust.phone.replace(/\D/g, '');
                  const phoneWithPrefix = rawPhone.length === 10 ? '1' + rawPhone : rawPhone;
                  return (
                    <div key={idx} className="bg-slate-900/60 border border-pink-500/20 rounded-2xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-pink-500/20 rounded-lg flex items-center justify-center text-pink-500"><Cake size={18} /></div>
                        <div className="text-left">
                          <h4 className="font-bold text-white text-[13px] uppercase">{cust.fullName}</h4>
                          <p className="text-[10px] text-pink-400 font-black uppercase">Birthday (MM/DD): {cust.birthday}</p>
                          <p className="text-[9px] text-slate-500 font-bold">Phone: {cust.phone}</p>
                        </div>
                      </div>
                      <a 
                        href={`https://wa.me/${phoneWithPrefix}?text=${encodedMessage}`} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="bg-green-500/10 text-green-500 p-2.5 rounded-xl hover:bg-green-500 hover:text-white transition-all"
                      >
                        <Send size={16} />
                      </a>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}
      {/* NOVO ITEM MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in zoom-in duration-300">
          <div className="bg-[#0f172a] w-full max-w-lg rounded-[2.5rem] border border-slate-800 overflow-hidden flex flex-col max-h-[95vh] shadow-2xl">
            <div className="px-8 py-6 border-b border-slate-800/50 flex items-center justify-between">
              <div className="text-left">
                <h2 className="text-2xl font-black text-white leading-tight">{editingItem ? 'Editar Peça' : 'Nova Peça'}</h2>
                <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-0.5">Configure o cardápio</p>
              </div>
              <button type="button" onClick={closeModal} className="w-10 h-10 flex items-center justify-center bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto no-scrollbar text-left">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Nome</label>
                  <input name="name" defaultValue={editingItem?.name} required className="w-full bg-[#020617] border-none rounded-2xl px-6 py-4 outline-none text-white font-bold focus:ring-2 focus:ring-orange-500/50 transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Descrição</label>
                  <textarea name="description" defaultValue={editingItem?.description} required className="w-full bg-[#020617] border-none rounded-2xl px-6 py-4 outline-none text-white font-medium resize-none min-h-[100px] focus:ring-2 focus:ring-orange-500/50 transition-all" rows={3} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Preço ($)</label>
                    <input name="price" type="number" step="0.01" defaultValue={editingItem?.price} required className="w-full bg-[#020617] border-none rounded-2xl px-6 py-4 outline-none text-white font-black focus:ring-2 focus:ring-orange-500/50 transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Categoria</label>
                    <div className="relative">
                      <select name="category" defaultValue={editingItem?.category} className="w-full bg-[#020617] border-none rounded-2xl px-6 py-4 outline-none text-white font-bold appearance-none focus:ring-2 focus:ring-orange-500/50 transition-all">
                        {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                        <option value="">Sem Categoria</option>
                      </select>
                      <ChevronRight className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 rotate-90 pointer-events-none" size={16} />
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <ImageIcon size={12} /> Foto
                  </label>
                  <div 
                    onClick={() => fileInputRef.current?.click()} 
                    className="w-full h-44 bg-[#020617] border-2 border-dashed border-slate-800 rounded-3xl flex flex-col items-center justify-center cursor-pointer overflow-hidden relative group hover:border-orange-500/50 transition-all"
                  >
                    {previewImage ? (
                      <img src={previewImage} className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-slate-600 font-black text-[10px] uppercase tracking-[0.2em] group-hover:text-slate-400 transition-colors">
                        Selecionar Imagem
                      </div>
                    )}
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                  </div>
                </div>
                <div className="bg-orange-500/5 border border-orange-500/20 rounded-[2rem] p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Tag className="text-orange-500" size={20} />
                      <span className="font-black text-white text-base uppercase tracking-tight">Oferta Especial</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" name="isPromo" defaultChecked={editingItem?.isPromo} className="sr-only peer" />
                      <div className="w-11 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500 shadow-inner"></div>
                    </label>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Preço Promo:</span>
                    <input name="promoPrice" type="number" step="0.01" defaultValue={editingItem?.promoPrice} className="bg-[#020617] border-none rounded-xl px-4 py-2.5 w-32 outline-none text-white font-black text-sm focus:ring-2 focus:ring-orange-500/30" />
                  </div>
                </div>
                {editingItem && (
                  <div className="pt-4 border-t border-slate-800/50">
                    {!isConfirmingItemDelete ? (
                      <button 
                        type="button"
                        onClick={() => setIsConfirmingItemDelete(true)}
                        className="w-full py-3 rounded-xl font-black text-red-500/60 hover:text-red-500 text-[10px] uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                      >
                        <Trash2 size={14} />
                        Excluir Prato
                      </button>
                    ) : (
                      <div className="bg-red-500/10 p-4 rounded-xl space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="flex items-center gap-2 text-red-500">
                          <AlertTriangle size={16} />
                          <span className="text-[10px] font-black uppercase tracking-tight">Tem certeza?</span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-medium leading-tight">Isso removerá o prato permanentemente do cardápio.</p>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setIsConfirmingItemDelete(false)} className="flex-1 py-2 bg-slate-800 rounded-lg text-white font-black text-[9px] uppercase">Não</button>
                          <button type="button" onClick={handleItemDelete} className="flex-1 py-2 bg-red-600 rounded-lg text-white font-black text-[9px] uppercase shadow-lg shadow-red-600/20">Sim, Excluir</button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={closeModal} 
                  className="flex-1 bg-slate-800/80 hover:bg-slate-700 py-4 rounded-2xl font-black text-slate-400 text-sm uppercase tracking-widest transition-all"
                >
                  Descartar
                </button>
                <button 
                  type="submit" 
                  className="flex-[1.5] bg-orange-500 hover:bg-orange-600 py-4 rounded-2xl font-black text-lg text-white uppercase tracking-widest shadow-xl shadow-orange-500/20 transition-all active:scale-95"
                >
                  Aplicar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* CATEGORIA MODAL */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in zoom-in duration-300">
          <div className="bg-[#0f172a] w-full max-w-sm rounded-[2rem] border border-slate-800 p-6 space-y-6 text-left shadow-2xl">
            <h2 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
              <Filter size={18} className="text-orange-500" />
              Categoria
            </h2>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Nome</label>
              <input autoFocus value={newCatName} onChange={e => {setNewCatName(e.target.value); setIsConfirmingCatDelete(false);}} placeholder="Ex: Bebidas" className="w-full bg-[#020617] border-none rounded-xl px-4 py-3 text-white font-bold focus:ring-2 focus:ring-orange-500/50" />
            </div>
            <div className="space-y-3 pt-2">
              <div className="flex gap-3">
                <button onClick={() => {setShowCategoryModal(false); setIsConfirmingCatDelete(false);}} className="flex-1 py-3 text-slate-500 text-[10px] font-black uppercase tracking-widest bg-slate-800/30 rounded-xl">Cancelar</button>
                <button 
                  onClick={() => { 
                    if(editingCategory) updateCategory({...editingCategory, name: newCatName}); 
                    else addCategory({id: Math.random().toString(36), name: newCatName}); 
                    setShowCategoryModal(false); 
                    setIsConfirmingCatDelete(false);
                  }} 
                  className="flex-1 bg-orange-500 py-3 rounded-xl font-black text-white text-[10px] uppercase tracking-widest shadow-lg shadow-orange-500/20"
                >
                  Salvar
                </button>
              </div>
              {editingCategory && (
                <div className="pt-2 border-t border-slate-800/50">
                  {!isConfirmingCatDelete ? (
                    <button 
                      type="button"
                      onClick={() => setIsConfirmingCatDelete(true)}
                      className="w-full py-3 rounded-xl font-black text-red-500/60 hover:text-red-500 text-[10px] uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                    >
                      <Trash2 size={14} />
                      Excluir Categoria
                    </button>
                  ) : (
                    <div className="bg-red-500/10 p-4 rounded-xl space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="flex items-center gap-2 text-red-500">
                        <AlertTriangle size={16} />
                        <span className="text-[10px] font-black uppercase tracking-tight">Tem certeza?</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-medium leading-tight">Isso removerá a categoria. Pratos vinculados ficarão sem categoria.</p>
                      <div className="flex gap-2">
                        <button onClick={() => setIsConfirmingCatDelete(false)} className="flex-1 py-2 bg-slate-800 rounded-lg text-white font-black text-[9px] uppercase">Não</button>
                        <button onClick={handleCategoryDelete} className="flex-1 py-2 bg-red-600 rounded-lg text-white font-black text-[9px] uppercase shadow-lg shadow-red-600/20">Sim, Excluir</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* SENHA MODAL */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in zoom-in duration-300">
          <div className="bg-slate-900 w-full max-w-xs rounded-[2rem] border border-slate-800 p-6 space-y-5 text-center">
            <h2 className="text-sm font-black text-white uppercase tracking-tight">Segurança</h2>
            <div className="space-y-3">
              <input type="password" placeholder="Senha Atual" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none text-white text-center tracking-[0.3em] text-xs" value={passwordForm.current} onChange={(e) => setPasswordForm({...passwordForm, current: e.target.value})} />
              <input type="password" placeholder="Nova Senha" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none text-white text-center tracking-[0.3em] text-xs" value={passwordForm.new} onChange={(e) => setPasswordForm({...passwordForm, new: e.target.value})} />
              <input type="password" placeholder="Confirmar" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none text-white text-center tracking-[0.3em] text-xs" value={passwordForm.confirm} onChange={(e) => setPasswordForm({...passwordForm, confirm: e.target.value})} />
            </div>
            {passwordError && <p className="text-red-500 text-[10px] font-bold">{passwordError}</p>}
            <div className="flex gap-2">
              <button onClick={() => setShowPasswordModal(false)} className="flex-1 py-3 text-slate-500 text-[10px] font-black uppercase">Sair</button>
              <button onClick={handlePasswordSubmit} className="flex-1 bg-orange-500 py-3 rounded-xl font-black text-white text-[10px] uppercase">Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminView;
