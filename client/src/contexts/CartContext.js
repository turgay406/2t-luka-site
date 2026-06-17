import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const FREE_SHIPPING_THRESHOLD = 2500;
export const TAX_RATE = 0.18;
export const SHIPPING_COST = 79;

const initialState = {
  items: [],
  total: 0,
  subtotal: 0,
  tax: 0,
  shipping: 0,
  discount: 0,
  appliedCoupons: [],
  loading: false
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'LOAD_CART':
      return {
        ...state,
        ...action.payload
      };
    
    case 'ADD_ITEM': {
      const existingItem = state.items.find(
        item => item.product._id === action.payload.product._id && 
                item.variant === action.payload.variant
      );

      let newItems;
      if (existingItem) {
        newItems = state.items.map(item =>
          item.product._id === action.payload.product._id && item.variant === action.payload.variant
            ? { ...item, quantity: item.quantity + action.payload.quantity }
            : item
        );
      } else {
        newItems = [...state.items, action.payload];
      }

      return {
        ...state,
        items: newItems
      };
    }

    case 'UPDATE_QUANTITY': {
      const newItems = state.items.map(item =>
        item.product._id === action.payload.productId && item.variant === action.payload.variant
          ? { ...item, quantity: action.payload.quantity }
          : item
      ).filter(item => item.quantity > 0);

      return {
        ...state,
        items: newItems
      };
    }

    case 'REMOVE_ITEM': {
      const newItems = state.items.filter(
        item => !(item.product._id === action.payload.productId && item.variant === action.payload.variant)
      );

      return {
        ...state,
        items: newItems
      };
    }

    case 'CLEAR_CART':
      return {
        ...initialState
      };

    case 'APPLY_COUPON':
      return {
        ...state,
        appliedCoupons: [...state.appliedCoupons, action.payload],
        discount: state.discount + action.payload.discountAmount
      };

    case 'REMOVE_COUPON':
      return {
        ...state,
        appliedCoupons: state.appliedCoupons.filter(coupon => coupon.code !== action.payload.code),
        discount: state.discount - action.payload.discountAmount
      };

    case 'UPDATE_TOTALS':
      return {
        ...state,
        subtotal: action.payload.subtotal,
        tax: action.payload.tax,
        shipping: action.payload.shipping,
        total: action.payload.total
      };

    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };

    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { user } = useAuth();

  // Ürün için nihai fiyat hesapla (dealer indirimi dahil)
  const getFinalPrice = (product) => {
    let finalPrice = product.salePrice || product.price;
    if (user && user.role === 'dealer' && user.dealerInfo) {
      const specialPrice = user.dealerInfo.specialPrices?.find(
        sp => sp.product === product._id
      );
      if (specialPrice) {
        finalPrice = specialPrice.price;
      } else if (user.dealerInfo.discountRate > 0) {
        finalPrice = finalPrice * (1 - user.dealerInfo.discountRate / 100);
      }
    }
    return finalPrice;
  };

  // Sepet toplamlarını yeniden hesapla
  const updateTotals = () => {
    const subtotal = state.items.reduce((sum, item) => {
      const price = item.product.finalPrice ?? (item.product.salePrice || item.product.price);
      return sum + price * item.quantity;
    }, 0);

    const tax = subtotal * TAX_RATE;
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
    const total = subtotal + tax + shipping - state.discount;

    dispatch({
      type: 'UPDATE_TOTALS',
      payload: {
        subtotal,
        tax,
        shipping,
        total
      }
    });
  };

  // Local storage'dan sepeti yükle
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const cartData = JSON.parse(savedCart);
        dispatch({ type: 'LOAD_CART', payload: cartData });
      } catch (error) {
        console.error('Cart loading error:', error);
      }
    }
  }, []);

  // Sepet değişikliklerini local storage'a kaydet ve toplamları güncelle
  useEffect(() => {
    updateTotals();
    localStorage.setItem('cart', JSON.stringify({
      items: state.items,
      appliedCoupons: state.appliedCoupons,
      discount: state.discount
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.items, state.appliedCoupons, state.discount]);

  // Kullanıcı (dealer) değiştiğinde fiyatları ve toplamları güncelle
  useEffect(() => {
    if (state.items.length === 0) return;
    const updatedItems = state.items.map(item => ({
      ...item,
      product: {
        ...item.product,
        finalPrice: getFinalPrice(item.product)
      }
    }));
    dispatch({ type: 'LOAD_CART', payload: { items: updatedItems } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Sepete ürün ekle
  const addToCart = (product, quantity = 1, variant = null) => {
    // Stok kontrolü
    if (product.stock < quantity) {
      return { success: false, message: 'Yetersiz stok' };
    }

    const currentItem = state.items.find(
      item => item.product._id === product._id && item.variant === variant
    );
    
    const currentQuantity = currentItem ? currentItem.quantity : 0;
    
    if (currentQuantity + quantity > product.stock) {
      return { success: false, message: 'Stok miktarı aşıldı' };
    }

    const finalPrice = getFinalPrice(product);

    dispatch({
      type: 'ADD_ITEM',
      payload: {
        product: { ...product, finalPrice },
        quantity,
        variant,
        addedAt: new Date()
      }
    });

    return { success: true, message: 'Ürün sepete eklendi' };
  };

  // Ürün miktarını güncelle
  const updateQuantity = (productId, variant, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId, variant);
      return;
    }

    const item = state.items.find(
      item => item.product._id === productId && item.variant === variant
    );

    if (item && quantity > item.product.stock) {
      return { success: false, message: 'Stok miktarı aşıldı' };
    }

    dispatch({
      type: 'UPDATE_QUANTITY',
      payload: { productId, variant, quantity }
    });

    return { success: true };
  };

  // Sepetten ürün çıkar
  const removeFromCart = (productId, variant = null) => {
    dispatch({
      type: 'REMOVE_ITEM',
      payload: { productId, variant }
    });
  };

  // Sepeti temizle
  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  // Kupon uygula
  const applyCoupon = async (couponCode) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    const API_BASE_URL = process.env.REACT_APP_API_URL || '';
    try {
      const normalizedCode = String(couponCode || '').trim().toUpperCase();
      if (!normalizedCode) {
        return { success: false, message: 'Kupon kodu zorunlu' };
      }
      if (state.appliedCoupons.some((coupon) => coupon.code === normalizedCode)) {
        return { success: false, message: 'Bu kupon zaten uygulanmis' };
      }
      // API'den kupon doğrulama
      const response = await fetch(`${API_BASE_URL}/api/marketing/coupons/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ 
          code: normalizedCode, 
          cartTotal: state.subtotal,
          items: state.items 
        })
      });

      const result = await response.json();

      if (result.valid) {
        dispatch({
          type: 'APPLY_COUPON',
          payload: {
            code: normalizedCode,
            discountAmount: Number(result.discountAmount || 0),
            type: result.type || 'amount'
          }
        });
        return { success: true, message: 'Kupon başarıyla uygulandı' };
      } else {
        return { success: false, message: result.message || 'Geçersiz kupon' };
      }
    } catch (error) {
      return { success: false, message: 'Kupon doğrulanamadı' };
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Kupon kaldır
  const removeCoupon = (couponCode) => {
    const coupon = state.appliedCoupons.find(c => c.code === couponCode);
    if (coupon) {
      dispatch({
        type: 'REMOVE_COUPON',
        payload: coupon
      });
    }
  };

  // Sepet özeti
  const getCartSummary = () => ({
    itemCount: state.items.reduce((total, item) => total + item.quantity, 0),
    uniqueItemCount: state.items.length,
    subtotal: state.subtotal,
    tax: state.tax,
    shipping: state.shipping,
    discount: state.discount,
    total: state.total,
    appliedCoupons: state.appliedCoupons
  });

  // Terkedilmiş sepet bildirimi
  useEffect(() => {
    if (state.items.length > 0) {
      const timer = setTimeout(() => {
        // Socket ile sepet terkedildi bildirimi gönder
        if (window.socket) {
          window.socket.emit('cart_abandoned', {
            items: state.items,
            total: state.total,
            userId: user?._id
          });
        }
      }, 30 * 60 * 1000); // 30 dakika

      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.items, user]);

  return (
    <CartContext.Provider
      value={{
        ...state,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        getCartSummary,
        updateTotals,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}; 
