"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
} from "react";

export interface CartItem {
  id: number;
  name: string;
  price: number;
  duration: number;
  isOffer?: boolean;
  offerId?: number;
  offerPrice?: number;
  imageUrl?: string;
  offerDescription?: string;
}

export const getCartItemPrice = (item: CartItem): number =>
  item.isOffer ? item.offerPrice ?? item.price : item.price;

type CartItemsByBusiness = Map<string, CartItem[]>;

const mapToObject = (map: CartItemsByBusiness): Record<string, CartItem[]> =>
  Object.fromEntries(map);

const objectToMap = (obj: Record<string, CartItem[]>): CartItemsByBusiness =>
  new Map(Object.entries(obj));

interface CartContextType {
  activeBizSlug: string | null;
  setActiveBizSlug: (slug: string | null, options?: { clearIfDifferent?: boolean }) => void;

  items: CartItem[];
  allItems: CartItemsByBusiness;
  itemCount: number;

  addItem: (item: CartItem, bizSlug?: string) => void;
  addMultipleItems: (newItems: CartItem[], bizSlug?: string) => void;
  removeItem: (itemId: number) => void;
  clearCurrentCart: () => void;
  clearAllCarts: () => void;

  isSelected: (itemId: number) => boolean;
  hasItemsInCurrentCart: () => boolean;

  getCurrentTotalPrice: () => number;
  getCurrentTotalDuration: () => number;

  roiId: string | undefined;
  setroiId: (id?: string) => void;
  formatItemsWithLimit: (items: CartItem[], limit: number) => string;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = "multi_business_cart_v1";

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [itemsByBiz, setItemsByBiz] = useState<CartItemsByBusiness>(new Map());
  const [activeBizSlug, _setActiveBizSlug] = useState<string | null>(null);
  const [roiId, _setroiId] = useState<string | undefined>(undefined);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);

        if (parsed.itemsByBiz) {
          const loadedMap = objectToMap(parsed.itemsByBiz);
          setItemsByBiz(loadedMap);
        }

        if (parsed.activeBizSlug) {
          _setActiveBizSlug(parsed.activeBizSlug);
        }

        if (parsed.roiId !== undefined) {
          _setroiId(parsed.roiId);
        }

        console.log("[CartProvider] Loaded cart from localStorage");
      }
    } catch (err) {
      console.error("[CartProvider] Failed to load cart from localStorage:", err);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    try {
      const dataToSave = {
        itemsByBiz: mapToObject(itemsByBiz),
        activeBizSlug,
        roiId,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      console.log("[CartProvider] Cart saved to localStorage");
    } catch (err) {
      console.error("[CartProvider] Failed to save cart to localStorage:", err);
    }
  }, [itemsByBiz, activeBizSlug, roiId]);

  useEffect(() => {
    console.log(
      `%c[CartProvider] activeBizSlug CHANGED → ${activeBizSlug ?? "null"}`,
      "background: #222; color: #bada55; font-weight: bold; padding: 2px 6px;"
    );
  }, [activeBizSlug]);

  const setActiveBizSlug = useCallback(
    (slug: string | null, options: { clearIfDifferent?: boolean } = {}) => {
      _setActiveBizSlug((prev) => {
        if (slug === prev) return prev;

        if (options.clearIfDifferent && prev !== null && prev !== slug) {
          setItemsByBiz((map) => {
            const newMap = new Map(map);
            newMap.delete(prev);
            return newMap;
          });
        }

        return slug;
      });
    },
    []
  );

  const setroiId = useCallback((id?: string) => {
    _setroiId(id);
  }, []);

  const currentItems = useMemo(
    () => (activeBizSlug ? itemsByBiz.get(activeBizSlug) ?? [] : []),
    [itemsByBiz, activeBizSlug]
  );

  const itemCount = currentItems.length;

  const addItem = useCallback(
    (item: CartItem, bizSlug?: string) => {
      const targetSlug = bizSlug ?? activeBizSlug;

      if (!targetSlug) {
        throw new Error(
          "[addItem] Cannot add item: No business slug provided and no active business selected."
        );
      }

      setItemsByBiz((prev) => {
        const newMap = new Map(prev);
        const existing = newMap.get(targetSlug) ?? [];

        const updatedItems = existing.some((i) => i.id === item.id)
          ? existing.map((i) => (i.id === item.id ? { ...i, ...item } : i))
          : [...existing, item];

        newMap.set(targetSlug, updatedItems);

        if (activeBizSlug !== targetSlug) {
          setActiveBizSlug(targetSlug, { clearIfDifferent: false });
        }

        return newMap;
      });
    },
    [activeBizSlug, setActiveBizSlug]
  );

  const addMultipleItems = useCallback(
    (newItems: CartItem[], bizSlug?: string) => {
      const targetSlug = bizSlug ?? activeBizSlug;

      if (!targetSlug) {
        throw new Error(
          "[addMultipleItems] Cannot add items: No business slug provided and no active business selected."
        );
      }

      setItemsByBiz((prev) => {
        const newMap = new Map(prev);
        const existing = newMap.get(targetSlug) ?? [];

        const merged = [...existing];
        newItems.forEach((item) => {
          const idx = merged.findIndex((i) => i.id === item.id);
          if (idx >= 0) {
            merged[idx] = { ...merged[idx], ...item };
          } else {
            merged.push(item);
          }
        });

        newMap.set(targetSlug, merged);

        if (activeBizSlug !== targetSlug) {
          setActiveBizSlug(targetSlug, { clearIfDifferent: false });
        }

        return newMap;
      });
    },
    [activeBizSlug, setActiveBizSlug]
  );

  const removeItem = useCallback(
    (itemId: number) => {
      if (!activeBizSlug) return;

      setItemsByBiz((prev) => {
        const newMap = new Map(prev);
        const items = newMap.get(activeBizSlug);
        if (!items) return prev;

        const filtered = items.filter((i) => i.id !== itemId);

        if (filtered.length === 0) {
          newMap.delete(activeBizSlug);
        } else {
          newMap.set(activeBizSlug, filtered);
        }

        return newMap;
      });
    },
    [activeBizSlug]
  );

  const clearCurrentCart = useCallback(() => {
    if (!activeBizSlug) return;
    setroiId(undefined);
    setItemsByBiz((prev) => {
      const newMap = new Map(prev);
      newMap.delete(activeBizSlug);
      return newMap;
    });
  }, [activeBizSlug, setActiveBizSlug]);

  const clearAllCarts = useCallback(() => {
    setItemsByBiz(new Map());
    setActiveBizSlug(null);
    setroiId(undefined);
  }, [setActiveBizSlug]);

  const isSelected = useCallback(
    (id: number) => currentItems.some((i) => i.id === id),
    [currentItems]
  );

  const hasItemsInCurrentCart = useCallback(() => itemCount > 0, [itemCount]);

  const getCurrentTotalPrice = useCallback(
    () => currentItems.reduce((sum, item) => sum + getCartItemPrice(item), 0),
    [currentItems]
  );

  const getCurrentTotalDuration = useCallback(
    () => currentItems.reduce((sum, item) => sum + item.duration, 0),
    [currentItems]
  );

  const formatItemsWithLimit = (items: CartItem[], limit: 150): string => {
  if (items.length === 0) return "";

  let result = "";
  
  for (let i = 0; i < items.length; i++) {
    const currentName = items[i].name;
    const remainingCount = items.length - (i + 1);
    const suffix = remainingCount > 0 ? `, + ${remainingCount} more` : "";
    
    const nextValue = result ? `${result}, ${currentName}` : currentName;

    if (nextValue.length + (remainingCount > 0 ? suffix.length : 0) <= limit) {
      result = nextValue;
    } else {
      const finalSuffix = ` + ${items.length - i} more`;
      return result + finalSuffix;
    }
  }

  return result;
};

  const value: CartContextType = {
    activeBizSlug,
    setActiveBizSlug,
    items: currentItems,
    allItems: itemsByBiz,
    itemCount,
    addItem,
    addMultipleItems,
    removeItem,
    clearCurrentCart,
    clearAllCarts,
    isSelected,
    hasItemsInCurrentCart,
    getCurrentTotalPrice,
    getCurrentTotalDuration,
    roiId,
    setroiId,
    formatItemsWithLimit,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};