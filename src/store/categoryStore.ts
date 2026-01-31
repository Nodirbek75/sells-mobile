import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Category } from '../types';

interface CategoryState {
  categories: Category[];
  isLoading: boolean;
  selectedCategoryId: string | null;
}

interface CategoryActions {
  setCategories: (categories: Category[]) => void;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  setLoading: (isLoading: boolean) => void;
  setSelectedCategory: (categoryId: string | null) => void;
  getCategoryById: (id: string) => Category | undefined;
  reorderCategories: (categoryIds: string[]) => void;
}

const initialState: CategoryState = {
  categories: [],
  isLoading: false,
  selectedCategoryId: null,
};

export const useCategoryStore = create<CategoryState & CategoryActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      setCategories: (categories) => set({ categories }),

      addCategory: (category) =>
        set((state) => ({
          categories: [...state.categories, category],
        })),

      updateCategory: (id, updates) =>
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === id ? { ...c, ...updates, updatedAt: new Date() } : c
          ),
        })),

      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        })),

      setLoading: (isLoading) => set({ isLoading }),

      setSelectedCategory: (selectedCategoryId) => set({ selectedCategoryId }),

      getCategoryById: (id) => get().categories.find((c) => c.id === id),

      reorderCategories: (categoryIds) =>
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            order: categoryIds.indexOf(c.id),
          })).sort((a, b) => a.order - b.order),
        })),
    }),
    {
      name: 'category-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        categories: state.categories,
      }),
    }
  )
);

// Selectors
export const selectSortedCategories = (state: CategoryState) =>
  [...state.categories].sort((a, b) => a.order - b.order);
