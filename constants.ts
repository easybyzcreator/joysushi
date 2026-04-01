
import { MenuItem, Category } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'uramaki', name: 'Uramaki (8pcs)' },
  { id: 'uramaki-especial', name: 'Special Uramaki (8pcs)' },
  { id: 'hot-rolls', name: 'Hot Rolls (8pcs)' },
  { id: 'dog-holl', name: 'Dog Holl (1pc)' },
  { id: 'joy', name: 'Joy (8pcs)' },
  { id: 'sashimi', name: 'Sashimi (6pcs)' },
  { id: 'temaki', name: 'Temaki (1pc)' },
  { id: 'niguiri', name: 'Niguiri (6pcs)' },
  { id: 'sweet-hot', name: 'Sweet Hot Rolls (8pcs)' },
  { id: 'drinks', name: 'Drinks' },
];

export const INITIAL_MENU: MenuItem[] = [
  // Uramaki
  { id: 'u1', name: 'Philadelphia', description: 'Salmon with cream cheese', price: 13, category: 'uramaki', isActive: true, image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400' },
  { id: 'u2', name: 'Ebi Fry', description: 'Breaded shrimp with cream cheese', price: 13, category: 'uramaki', isActive: true, image: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400' },
  { id: 'u3', name: 'Ebi Salmon', description: 'Salmon, shrimp and cream cheese', price: 15, category: 'uramaki', isActive: true, image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=400' },
  { id: 'u4', name: 'Tuna Phili', description: 'Tuna with cream cheese', price: 14, category: 'uramaki', isActive: true, image: 'https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=400' },
  
  // Uramaki Especial
  { id: 'ue1', name: 'Special Ebi Fry', description: 'Breaded shrimp with seared salmon slices on top', price: 17, category: 'uramaki-especial', isActive: true, image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=400' },
  { id: 'ue2', name: 'Special Ebi Salmon', description: 'Salmon with breaded shrimp + seared salmon slices', price: 18, category: 'uramaki-especial', isActive: true, image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400' },
  
  // Hot Rolls
  { id: 'hr1', name: 'Classic', description: 'Salmon with cream cheese', price: 16, category: 'hot-rolls', isActive: true, image: 'https://images.unsplash.com/photo-1615361413105-8e48ee19c004?w=400' },
  { id: 'hr2', name: 'Ebi', description: 'Breaded shrimp with cream cheese', price: 16, category: 'hot-rolls', isActive: true, image: 'https://images.unsplash.com/photo-1559466273-d95e72debaf8?w=400' },
  
  // Dog Holl
  { id: 'dh1', name: 'Salmon Dog Holl', description: 'Salmon with cream cheese, chives and sesame', price: 22, category: 'dog-holl', isActive: true, image: 'https://images.unsplash.com/photo-1563612116625-3012372fccce?w=400' },
  
  // Joy
  { id: 'j1', name: 'Joy Philadelphia', description: 'Salmon, cream cheese and chives', price: 17, category: 'joy', isActive: true, image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400' },
  { id: 'j2', name: 'OMG! Shrimp', description: 'Salmon with cream cheese and garlic shrimp', price: 18, category: 'joy', isActive: true, image: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400' },
  
  // Sashimi
  { id: 's1', name: 'Salmon', description: 'Salmon sashimi', price: 16, category: 'sashimi', isActive: true, image: 'https://images.unsplash.com/photo-1534422298391-e4f8c170db06?w=400' },
  { id: 's2', name: 'Tuna', description: 'Tuna sashimi', price: 17, category: 'sashimi', isActive: true, image: 'https://images.unsplash.com/photo-1534604973900-c41ab4c94f75?w=400' },

  // Temaki
  { id: 't1', name: 'Philadelphia', description: 'Salmon with cream cheese and chives', price: 16, category: 'temaki', isActive: true, image: 'https://images.unsplash.com/photo-1617196034183-421b4917c92d?w=400' },
  
  // Bebidas
  { id: 'b1', name: 'Soda', description: 'Can 12oz', price: 4, category: 'drinks', isActive: true, image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400' },
];
