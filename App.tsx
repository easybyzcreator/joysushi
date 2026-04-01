
import React, { useState, useEffect } from 'react';
import { MenuItem, AppSettings, Order, Category } from './types';
import AdminView from './views/AdminView';
import CustomerView from './views/CustomerView';
import { Logo } from './components/Logo';
import { Lock, LogIn, AlertCircle } from 'lucide-react';
import { db } from './firebase';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  addDoc, 
  deleteDoc, 
  updateDoc,
  query,
  orderBy
} from 'firebase/firestore';

const App: React.FC = () => {
  const [menu, setMenu] = useState<MenuItem[]>(() => {
    try {
      const saved = localStorage.getItem('cachedMenu');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem('cachedCategories');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [settings, setSettings] = useState<AppSettings>({ zelleInfo: '', venmoInfo: '', whatsappNumber: '' });
  const [orders, setOrders] = useState<Order[]>([]);
  const [adminPassword, setAdminPassword] = useState<string>('1234');
  
  // Detecção de rota inicial: Prioriza /admin-app, depois /order/, senão padrão sales
  const [currentView, setCurrentView] = useState<'admin' | 'sales'>(() => {
    const path = window.location.pathname;
    if (path === '/admin-app' || path.startsWith('/admin-app/')) return 'admin';
    if (path.includes('/order/')) return 'sales';
    return 'sales';
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState(false);

  useEffect(() => {
    const unsubMenu = onSnapshot(collection(db, 'menu'), (snapshot) => {
      const items = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as MenuItem));
      setMenu(items);
      localStorage.setItem('cachedMenu', JSON.stringify(items));
    });

    const unsubCats = onSnapshot(query(collection(db, 'categories'), orderBy('order', 'asc')), (snapshot) => {
      const cats = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Category));
      setCategories(cats);
      localStorage.setItem('cachedCategories', JSON.stringify(cats));
    });

    const unsubSettings = onSnapshot(doc(db, 'settings', 'global'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setSettings({
          zelleInfo: data.zelleInfo || '',
          venmoInfo: data.venmoInfo || '',
          whatsappNumber: data.whatsappNumber || ''
        });
      }
    });

    const unsubAdmin = onSnapshot(doc(db, 'settings', 'admin'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.password) {
          setAdminPassword(data.password);
        }
      }
    });

    const unsubOrders = onSnapshot(query(collection(db, 'orders'), orderBy('timestamp', 'desc')), (snapshot) => {
      const ords = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Order));
      setOrders(ords);
    });

    return () => {
      unsubMenu();
      unsubCats();
      unsubSettings();
      unsubAdmin();
      unsubOrders();
    };
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginPass === adminPassword) {
      setIsAuthenticated(true);
      setLoginError(false);
      setLoginPass('');
    } else {
      setLoginError(true);
      setLoginPass('');
    }
  };

  const navigateToSales = () => {
    window.history.pushState({}, '', '/order/joy-unit');
    setCurrentView('sales');
    window.location.reload();
  };

  const navigateToAdmin = () => {
    window.history.pushState({}, '', '/admin-app');
    setCurrentView('admin');
    window.location.reload();
  };

  const toggleItemStatus = async (id: string) => {
    const item = menu.find(i => i.id === id);
    if (item) {
      await updateDoc(doc(db, 'menu', id), { isActive: !item.isActive });
    }
  };

  const updateItem = async (updatedItem: MenuItem) => {
    const { id, ...data } = updatedItem;
    const cleanData = {
      ...data,
      promoPrice: data.promoPrice !== undefined ? data.promoPrice : null
    };
    await setDoc(doc(db, 'menu', id), cleanData);
  };

  const addItem = async (newItem: MenuItem) => {
    const { id, ...data } = newItem;
    const cleanData = {
      ...data,
      promoPrice: data.promoPrice !== undefined ? data.promoPrice : null
    };
    await setDoc(doc(db, 'menu', id), cleanData);
  };

  const deleteItem = async (id: string) => {
    await deleteDoc(doc(db, 'menu', id));
  };

  const deleteOrder = async (id: string) => {
    await deleteDoc(doc(db, 'orders', id));
  };

  const updateSettings = async (newSettings: AppSettings) => {
    const cleanSettings = {
      zelleInfo: newSettings.zelleInfo || '',
      venmoInfo: newSettings.venmoInfo || '',
      whatsappNumber: (newSettings.whatsappNumber || '').replace(/\D/g, '')
    };
    await setDoc(doc(db, 'settings', 'global'), cleanSettings);
  };

  const saveOrder = async (order: Order) => {
    await addDoc(collection(db, 'orders'), order);
  };

  const addCategory = async (category: Category) => {
    const newOrder = categories.length;
    await setDoc(doc(db, 'categories', category.id), { ...category, order: newOrder });
  };

  const deleteCategory = async (id: string) => {
    await deleteDoc(doc(db, 'categories', id));
  };

  const updateCategory = async (updatedCategory: Category) => {
    await updateDoc(doc(db, 'categories', updatedCategory.id), { name: updatedCategory.name });
  };

  const reorderCategories = async (newCategories: Category[]) => {
    for (let i = 0; i < newCategories.length; i++) {
      await updateDoc(doc(db, 'categories', newCategories[i].id), { order: i });
    }
  };

  const onUpdatePassword = async (newPass: string) => {
    await setDoc(doc(db, 'settings', 'admin'), { password: newPass });
    setAdminPassword(newPass);
  };

  if (currentView === 'sales') {
    return (
      <div className="min-h-screen sushi-bg text-slate-100 selection:bg-orange-500 flex flex-col">
        <div className="flex-1 animate-in fade-in duration-500">
          <CustomerView menu={menu} categories={categories} settings={settings} onCompleteOrder={saveOrder} />
        </div>
        <footer className="w-full py-12 flex flex-col items-center justify-center gap-3 mt-auto bg-gradient-to-t from-black/40 to-transparent">
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Developed by</span>
          <a href="https://easybyzcreator-easymenu.vercel.app/" target="_blank" rel="noopener noreferrer" className="block w-28 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-700 active:scale-95 group">
            <img src="https://i.ibb.co/dJxcF76F/patitour-97.png" alt="Developer Logo" className="w-full h-auto object-contain drop-shadow-xl group-hover:drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]" />
          </a>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen sushi-bg text-slate-100 selection:bg-orange-500 flex flex-col">
      <div className="flex-1">
        {!isAuthenticated ? (
          <div className="min-h-screen flex flex-col items-center justify-center p-6 text-white">
            <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-2xl border border-slate-800 p-10 rounded-[3rem] shadow-2xl animate-in zoom-in duration-500">
              <Logo className="w-40 h-40 mb-8" />
              <h2 className="text-2xl font-black text-center mb-2 uppercase tracking-tight">Acesso Restrito</h2>
              <p className="text-slate-400 text-center text-sm font-bold mb-8 italic">Painel Administrativo Joy Sushi</p>
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="relative group">
                  <Lock className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors ${loginError ? 'text-red-500' : 'text-slate-500 group-focus-within:text-orange-500'}`} size={20} />
                  <input autoFocus type="password" placeholder="Digite a Senha" className={`w-full bg-slate-950 border-2 rounded-2xl py-5 pl-14 pr-6 outline-none text-white font-black text-center tracking-[0.5em] transition-all ${loginError ? 'border-red-500/50 ring-4 ring-red-500/10' : 'border-slate-800 focus:border-orange-500'}`} value={loginPass} onChange={(e) => {setLoginPass(e.target.value); if (loginError) setLoginError(false);}} />
                </div>
                {loginError && <div className="flex items-center gap-2 text-red-500 text-xs font-black uppercase justify-center animate-in slide-in-from-top-2"><AlertCircle size={14} /> Senha Incorreta</div>}
                <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 py-5 rounded-2xl font-black text-white text-lg shadow-xl shadow-orange-500/20 transition-all active:scale-95 flex items-center justify-center gap-3"><LogIn size={22} /> Entrar no Painel</button>
              </form>
              <button onClick={navigateToSales} className="w-full mt-6 text-slate-500 hover:text-slate-300 font-bold text-xs uppercase tracking-widest transition-colors">← Voltar ao Cardápio Público</button>
            </div>
          </div>
        ) : (
          <AdminView 
            menu={menu} 
            categories={categories}
            settings={settings}
            orders={orders}
            toggleItemStatus={toggleItemStatus}
            updateItem={updateItem}
            addItem={addItem}
            deleteItem={deleteItem}
            deleteOrder={deleteOrder}
            addCategory={addCategory}
            deleteCategory={deleteCategory}
            updateCategory={updateCategory}
            reorderCategories={reorderCategories}
            updateSettings={updateSettings}
            onOpenSalesLink={navigateToSales}
            adminPassword={adminPassword}
            onUpdatePassword={onUpdatePassword}
            onLogout={() => setIsAuthenticated(false)}
          />
        )}
      </div>
      <footer className="w-full py-12 flex flex-col items-center justify-center gap-3 mt-auto bg-gradient-to-t from-black/40 to-transparent">
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Developed by</span>
        <a href="https://easybyzcreator-easymenu.vercel.app/" target="_blank" rel="noopener noreferrer" className="block w-28 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-700 active:scale-95 group">
          <img src="https://i.ibb.co/dJxcF76F/patitour-97.png" alt="Developer Logo" className="w-full h-auto object-contain drop-shadow-xl group-hover:drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]" />
        </a>
      </footer>
    </div>
  );
};

export default App;
