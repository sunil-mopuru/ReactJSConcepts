# React State Management - Complete Guide

## Table of Contents
1. [What is State Management?](#what-is-state-management)
2. [Local State vs Global State](#local-state-vs-global-state)
3. [React Context API](#react-context-api)
4. [State Management Libraries](#state-management-libraries)
5. [State Management Patterns](#state-management-patterns)
6. [Performance Considerations](#performance-considerations)
7. [Best Practices](#best-practices)
8. [Choosing the Right Solution](#choosing-the-right-solution)

## What is State Management?

State management is the process of managing and sharing data across components in a React application. It involves storing, updating, and accessing application state in a predictable and efficient manner.

### Why State Management Matters

- **Data Sharing**: Share data between components that aren't directly related
- **Predictable Updates**: Ensure state changes happen in a controlled way
- **Performance**: Optimize re-renders and data flow
- **Debugging**: Make it easier to track state changes and debug issues
- **Scalability**: Handle complex applications with many components

## Local State vs Global State

### Local State

Local state is managed within a single component using `useState` or `useReducer`.

```jsx
// Local state example
function Counter() {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  
  return (
    <div>
      {isVisible && <p>Count: {count}</p>}
      <button onClick={() => setCount(count + 1)}>Increment</button>
      <button onClick={() => setIsVisible(!isVisible)}>Toggle</button>
    </div>
  );
}
```

**When to use Local State:**
- Data only needed by the component itself
- Form inputs and temporary UI state
- Component-specific animations or interactions
- Data that doesn't need to be shared

### Global State

Global state is shared across multiple components and can be accessed from anywhere in the component tree.

```jsx
// Global state example using Context
const UserContext = createContext();

function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  const login = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
  };
  
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
  };
  
  return (
    <UserContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}
```

**When to use Global State:**
- User authentication status
- Application theme or language preferences
- Shopping cart data
- Application-wide notifications
- Data that needs to be accessed by many components

## React Context API

The Context API is React's built-in solution for sharing state across components without prop drilling.

### Basic Context Setup

```jsx
import React, { createContext, useContext, useState } from 'react';

// 1. Create the context
const ThemeContext = createContext();

// 2. Create a provider component
function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  
  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };
  
  const value = {
    theme,
    toggleTheme,
    colors: theme === 'light' 
      ? { background: '#fff', text: '#333' }
      : { background: '#333', text: '#fff' }
  };
  
  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

// 3. Create a custom hook for using the context
function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// 4. Use the context in components
function App() {
  return (
    <ThemeProvider>
      <Header />
      <MainContent />
      <Footer />
    </ThemeProvider>
  );
}

function Header() {
  const { theme, toggleTheme } = useTheme();
  
  return (
    <header>
      <h1>My App</h1>
      <button onClick={toggleTheme}>
        Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
      </button>
    </header>
  );
}

function MainContent() {
  const { colors } = useTheme();
  
  return (
    <main style={{ backgroundColor: colors.background, color: colors.text }}>
      <p>This content adapts to the theme!</p>
    </main>
  );
}
```

### Multiple Contexts

```jsx
// User Context
const UserContext = createContext();

function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const login = async (credentials) => {
    setLoading(true);
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      const userData = await response.json();
      setUser(userData);
    } catch (error) {
      console.error('Login failed:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const logout = () => {
    setUser(null);
  };
  
  return (
    <UserContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

// Cart Context
const CartContext = createContext();

function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  
  const addItem = (product) => {
    setItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      if (existingItem) {
        return prevItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevItems, { ...product, quantity: 1 }];
    });
  };
  
  const removeItem = (productId) => {
    setItems(prevItems => prevItems.filter(item => item.id !== productId));
  };
  
  const updateQuantity = (productId, quantity) => {
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };
  
  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, total }}>
      {children}
    </CartContext.Provider>
  );
}

// Combined App
function App() {
  return (
    <ThemeProvider>
      <UserProvider>
        <CartProvider>
          <MainApp />
        </CartProvider>
      </UserProvider>
    </ThemeProvider>
  );
}

// Custom hooks
function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}

function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
```

### Context with useReducer

For complex state logic, combine Context with `useReducer`:

```jsx
// Action types
const ACTIONS = {
  ADD_ITEM: 'ADD_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_CART: 'CLEAR_CART'
};

// Reducer function
function cartReducer(state, action) {
  switch (action.type) {
    case ACTIONS.ADD_ITEM: {
      const existingItem = state.items.find(item => item.id === action.payload.id);
      if (existingItem) {
        return {
          ...state,
          items: state.items.map(item =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        };
      }
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: 1 }]
      };
    }
    
    case ACTIONS.REMOVE_ITEM:
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload)
      };
    
    case ACTIONS.UPDATE_QUANTITY:
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        )
      };
    
    case ACTIONS.CLEAR_CART:
      return {
        ...state,
        items: []
      };
    
    default:
      return state;
  }
}

// Context with useReducer
const CartContext = createContext();

function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  
  const addItem = (product) => {
    dispatch({ type: ACTIONS.ADD_ITEM, payload: product });
  };
  
  const removeItem = (productId) => {
    dispatch({ type: ACTIONS.REMOVE_ITEM, payload: productId });
  };
  
  const updateQuantity = (productId, quantity) => {
    dispatch({ 
      type: ACTIONS.UPDATE_QUANTITY, 
      payload: { id: productId, quantity } 
    });
  };
  
  const clearCart = () => {
    dispatch({ type: ACTIONS.CLEAR_CART });
  };
  
  const total = state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  const value = {
    items: state.items,
    total,
    addItem,
    removeItem,
    updateQuantity,
    clearCart
  };
  
  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}
```

## State Management Libraries

### Redux Toolkit (RTK)

Redux Toolkit is the official, opinionated way to write Redux logic.

```jsx
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { Provider, useSelector, useDispatch } from 'react-redux';

// Create a slice
const userSlice = createSlice({
  name: 'user',
  initialState: {
    user: null,
    loading: false,
    error: null
  },
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.error = null;
    }
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    total: 0
  },
  reducers: {
    addItem: (state, action) => {
      const existingItem = state.items.find(item => item.id === action.payload.id);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({ ...action.payload, quantity: 1 });
      }
      state.total = state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    removeItem: (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload);
      state.total = state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find(item => item.id === id);
      if (item) {
        item.quantity = quantity;
        state.total = state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      }
    }
  }
});

// Configure store
const store = configureStore({
  reducer: {
    user: userSlice.reducer,
    cart: cartSlice.reducer
  }
});

// Export actions
export const { setUser, setLoading, setError, logout } = userSlice.actions;
export const { addItem, removeItem, updateQuantity } = cartSlice.actions;

// App setup
function App() {
  return (
    <Provider store={store}>
      <MainApp />
    </Provider>
  );
}

// Using Redux in components
function UserProfile() {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector(state => state.user);
  
  const handleLogin = async (credentials) => {
    dispatch(setLoading(true));
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      const userData = await response.json();
      dispatch(setUser(userData));
    } catch (error) {
      dispatch(setError(error.message));
    } finally {
      dispatch(setLoading(false));
    }
  };
  
  const handleLogout = () => {
    dispatch(logout());
  };
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <div>
      {user ? (
        <div>
          <h2>Welcome, {user.name}!</h2>
          <button onClick={handleLogout}>Logout</button>
        </div>
      ) : (
        <button onClick={() => handleLogin({ email: 'test@example.com', password: 'password' })}>
          Login
        </button>
      )}
    </div>
  );
}

function ShoppingCart() {
  const dispatch = useDispatch();
  const { items, total } = useSelector(state => state.cart);
  
  const handleAddItem = (product) => {
    dispatch(addItem(product));
  };
  
  const handleRemoveItem = (productId) => {
    dispatch(removeItem(productId));
  };
  
  const handleUpdateQuantity = (productId, quantity) => {
    dispatch(updateQuantity({ id: productId, quantity }));
  };
  
  return (
    <div>
      <h2>Shopping Cart</h2>
      {items.map(item => (
        <div key={item.id}>
          <h3>{item.name}</h3>
          <p>Price: ${item.price}</p>
          <input
            type="number"
            value={item.quantity}
            onChange={(e) => handleUpdateQuantity(item.id, parseInt(e.target.value))}
            min="1"
          />
          <button onClick={() => handleRemoveItem(item.id)}>Remove</button>
        </div>
      ))}
      <h3>Total: ${total}</h3>
    </div>
  );
}
```

### Zustand

Zustand is a lightweight state management library with a simple API.

```jsx
import { create } from 'zustand';

// Create store
const useStore = create((set, get) => ({
  // User state
  user: null,
  loading: false,
  error: null,
  
  // User actions
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  logout: () => set({ user: null, error: null }),
  
  // Login action
  login: async (credentials) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      const userData = await response.json();
      set({ user: userData, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },
  
  // Cart state
  cart: {
    items: [],
    total: 0
  },
  
  // Cart actions
  addToCart: (product) => {
    const { cart } = get();
    const existingItem = cart.items.find(item => item.id === product.id);
    
    if (existingItem) {
      const updatedItems = cart.items.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
      const total = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      set({ cart: { items: updatedItems, total } });
    } else {
      const newItems = [...cart.items, { ...product, quantity: 1 }];
      const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      set({ cart: { items: newItems, total } });
    }
  },
  
  removeFromCart: (productId) => {
    const { cart } = get();
    const updatedItems = cart.items.filter(item => item.id !== productId);
    const total = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    set({ cart: { items: updatedItems, total } });
  },
  
  updateQuantity: (productId, quantity) => {
    const { cart } = get();
    const updatedItems = cart.items.map(item =>
      item.id === productId ? { ...item, quantity } : item
    );
    const total = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    set({ cart: { items: updatedItems, total } });
  }
}));

// Using Zustand in components
function UserProfile() {
  const { user, loading, error, login, logout } = useStore();
  
  const handleLogin = () => {
    login({ email: 'test@example.com', password: 'password' });
  };
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <div>
      {user ? (
        <div>
          <h2>Welcome, {user.name}!</h2>
          <button onClick={logout}>Logout</button>
        </div>
      ) : (
        <button onClick={handleLogin}>Login</button>
      )}
    </div>
  );
}

function ShoppingCart() {
  const { cart, addToCart, removeFromCart, updateQuantity } = useStore();
  
  return (
    <div>
      <h2>Shopping Cart</h2>
      {cart.items.map(item => (
        <div key={item.id}>
          <h3>{item.name}</h3>
          <p>Price: ${item.price}</p>
          <input
            type="number"
            value={item.quantity}
            onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
            min="1"
          />
          <button onClick={() => removeFromCart(item.id)}>Remove</button>
        </div>
      ))}
      <h3>Total: ${cart.total}</h3>
    </div>
  );
}
```

### Recoil

Recoil is Facebook's experimental state management library for React.

```jsx
import { RecoilRoot, atom, selector, useRecoilState, useRecoilValue } from 'recoil';

// Atoms (individual pieces of state)
const userState = atom({
  key: 'userState',
  default: null
});

const cartItemsState = atom({
  key: 'cartItemsState',
  default: []
});

// Selectors (derived state)
const cartTotalState = selector({
  key: 'cartTotalState',
  get: ({ get }) => {
    const items = get(cartItemsState);
    return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }
});

const cartItemCountState = selector({
  key: 'cartItemCountState',
  get: ({ get }) => {
    const items = get(cartItemsState);
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }
});

// App setup
function App() {
  return (
    <RecoilRoot>
      <MainApp />
    </RecoilRoot>
  );
}

// Using Recoil in components
function UserProfile() {
  const [user, setUser] = useRecoilState(userState);
  
  const login = async (credentials) => {
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      const userData = await response.json();
      setUser(userData);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };
  
  const logout = () => {
    setUser(null);
  };
  
  return (
    <div>
      {user ? (
        <div>
          <h2>Welcome, {user.name}!</h2>
          <button onClick={logout}>Logout</button>
        </div>
      ) : (
        <button onClick={() => login({ email: 'test@example.com', password: 'password' })}>
          Login
        </button>
      )}
    </div>
  );
}

function ShoppingCart() {
  const [cartItems, setCartItems] = useRecoilState(cartItemsState);
  const cartTotal = useRecoilValue(cartTotalState);
  const itemCount = useRecoilValue(cartItemCountState);
  
  const addToCart = (product) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      if (existingItem) {
        return prevItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevItems, { ...product, quantity: 1 }];
    });
  };
  
  const removeFromCart = (productId) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
  };
  
  const updateQuantity = (productId, quantity) => {
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };
  
  return (
    <div>
      <h2>Shopping Cart ({itemCount} items)</h2>
      {cartItems.map(item => (
        <div key={item.id}>
          <h3>{item.name}</h3>
          <p>Price: ${item.price}</p>
          <input
            type="number"
            value={item.quantity}
            onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
            min="1"
          />
          <button onClick={() => removeFromCart(item.id)}>Remove</button>
        </div>
      ))}
      <h3>Total: ${cartTotal}</h3>
    </div>
  );
}
```

## State Management Patterns

### Flux Pattern

The Flux pattern is a unidirectional data flow architecture.

```jsx
// Actions
const ACTIONS = {
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
  CART_ADD_ITEM: 'CART_ADD_ITEM',
  CART_REMOVE_ITEM: 'CART_REMOVE_ITEM'
};

// Action creators
const actionCreators = {
  login: (userData) => ({
    type: ACTIONS.USER_LOGIN,
    payload: userData
  }),
  
  logout: () => ({
    type: ACTIONS.USER_LOGOUT
  }),
  
  addToCart: (product) => ({
    type: ACTIONS.CART_ADD_ITEM,
    payload: product
  }),
  
  removeFromCart: (productId) => ({
    type: ACTIONS.CART_REMOVE_ITEM,
    payload: productId
  })
};

// Store
class Store {
  constructor() {
    this.state = {
      user: null,
      cart: {
        items: [],
        total: 0
      }
    };
    this.listeners = [];
  }
  
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
  
  dispatch(action) {
    this.state = this.reducer(this.state, action);
    this.listeners.forEach(listener => listener(this.state));
  }
  
  reducer(state, action) {
    switch (action.type) {
      case ACTIONS.USER_LOGIN:
        return { ...state, user: action.payload };
      
      case ACTIONS.USER_LOGOUT:
        return { ...state, user: null };
      
      case ACTIONS.CART_ADD_ITEM: {
        const existingItem = state.cart.items.find(item => item.id === action.payload.id);
        let newItems;
        
        if (existingItem) {
          newItems = state.cart.items.map(item =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        } else {
          newItems = [...state.cart.items, { ...action.payload, quantity: 1 }];
        }
        
        const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        return { ...state, cart: { items: newItems, total } };
      }
      
      case ACTIONS.CART_REMOVE_ITEM: {
        const newItems = state.cart.items.filter(item => item.id !== action.payload);
        const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        return { ...state, cart: { items: newItems, total } };
      }
      
      default:
        return state;
    }
  }
  
  getState() {
    return this.state;
  }
}

// Create store instance
const store = new Store();

// Hook to use store
function useStore() {
  const [state, setState] = useState(store.getState());
  
  useEffect(() => {
    const unsubscribe = store.subscribe(setState);
    return unsubscribe;
  }, []);
  
  return [state, store.dispatch.bind(store)];
}
```

### Observer Pattern

The Observer pattern allows components to subscribe to state changes.

```jsx
class Observable {
  constructor() {
    this.observers = new Map();
  }
  
  subscribe(key, callback) {
    if (!this.observers.has(key)) {
      this.observers.set(key, new Set());
    }
    this.observers.get(key).add(callback);
    
    return () => {
      const callbacks = this.observers.get(key);
      if (callbacks) {
        callbacks.delete(callback);
      }
    };
  }
  
  notify(key, data) {
    const callbacks = this.observers.get(key);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }
}

class StateManager extends Observable {
  constructor() {
    super();
    this.state = {
      user: null,
      cart: { items: [], total: 0 }
    };
  }
  
  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.notify('state', this.state);
  }
  
  updateUser(user) {
    this.setState({ user });
    this.notify('user', user);
  }
  
  updateCart(cart) {
    this.setState({ cart });
    this.notify('cart', cart);
  }
  
  getState() {
    return this.state;
  }
}

const stateManager = new StateManager();

function useObservable(key) {
  const [value, setValue] = useState(() => {
    if (key === 'state') return stateManager.getState();
    if (key === 'user') return stateManager.getState().user;
    if (key === 'cart') return stateManager.getState().cart;
    return null;
  });
  
  useEffect(() => {
    const unsubscribe = stateManager.subscribe(key, setValue);
    return unsubscribe;
  }, [key]);
  
  return value;
}
```

## Performance Considerations

### Memoization

```jsx
import React, { useMemo, useCallback } from 'react';

function ExpensiveComponent({ items, filter }) {
  // Memoize expensive calculations
  const filteredItems = useMemo(() => {
    return items.filter(item => item.name.includes(filter));
  }, [items, filter]);
  
  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredItems]);
  
  // Memoize callbacks
  const handleItemClick = useCallback((itemId) => {
    console.log('Item clicked:', itemId);
  }, []);
  
  return (
    <div>
      {sortedItems.map(item => (
        <div key={item.id} onClick={() => handleItemClick(item.id)}>
          {item.name}
        </div>
      ))}
    </div>
  );
}
```

### Selective Re-renders

```jsx
// Split state to avoid unnecessary re-renders
function UserDashboard() {
  const [user, setUser] = useState(null);
  const [preferences, setPreferences] = useState({});
  const [notifications, setNotifications] = useState([]);
  
  return (
    <div>
      <UserProfile user={user} onUpdate={setUser} />
      <UserPreferences preferences={preferences} onUpdate={setPreferences} />
      <NotificationList notifications={notifications} />
    </div>
  );
}

// Use React.memo for expensive components
const ExpensiveList = React.memo(function ExpensiveList({ items, onItemClick }) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id} onClick={() => onItemClick(item.id)}>
          {item.name}
        </li>
      ))}
    </ul>
  );
});
```

## Best Practices

### 1. **Keep State Normalized**

```jsx
// ❌ Bad - Nested state
const state = {
  users: [
    {
      id: 1,
      name: 'Alice',
      posts: [
        { id: 1, title: 'Post 1', comments: [...] },
        { id: 2, title: 'Post 2', comments: [...] }
      ]
    }
  ]
};

// ✅ Good - Normalized state
const state = {
  users: {
    1: { id: 1, name: 'Alice' },
    2: { id: 2, name: 'Bob' }
  },
  posts: {
    1: { id: 1, userId: 1, title: 'Post 1' },
    2: { id: 2, userId: 1, title: 'Post 2' }
  },
  comments: {
    1: { id: 1, postId: 1, text: 'Comment 1' },
    2: { id: 2, postId: 1, text: 'Comment 2' }
  }
};
```

### 2. **Use Immutable Updates**

```jsx
// ❌ Bad - Mutating state
const updateUser = (userId, updates) => {
  const user = state.users.find(u => u.id === userId);
  Object.assign(user, updates); // Mutates original object
};

// ✅ Good - Immutable updates
const updateUser = (userId, updates) => {
  setUsers(prevUsers =>
    prevUsers.map(user =>
      user.id === userId ? { ...user, ...updates } : user
    )
  );
};
```

### 3. **Separate Concerns**

```jsx
// Separate different types of state
function App() {
  // UI state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState('home');
  
  // Business logic state
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  
  return (
    <div>
      <Header 
        user={user}
        selectedTab={selectedTab}
        onTabChange={setSelectedTab}
      />
      <MainContent 
        products={products}
        isModalOpen={isModalOpen}
        onModalToggle={setIsModalOpen}
      />
    </div>
  );
}
```

## Choosing the Right Solution

### When to Use Each Solution

**Local State (`useState`/`useReducer`):**
- Component-specific data
- Form inputs
- UI state (modals, dropdowns)
- Temporary data

**Context API:**
- Simple global state
- Theme/language preferences
- User authentication
- Small to medium applications

**Redux Toolkit:**
- Complex state logic
- Large applications
- Need for time-travel debugging
- Team familiarity with Redux

**Zustand:**
- Simple global state
- Want minimal boilerplate
- Lightweight solution
- Quick prototyping

**Recoil:**
- Experimental features
- Fine-grained subscriptions
- Async state management
- Facebook ecosystem

### Decision Matrix

| Factor | Local State | Context | Redux | Zustand | Recoil |
|--------|-------------|---------|-------|---------|--------|
| Learning Curve | Low | Low | Medium | Low | Medium |
| Boilerplate | None | Low | High | Low | Medium |
| Performance | Good | Good | Good | Good | Excellent |
| DevTools | Basic | Basic | Excellent | Good | Good |
| Bundle Size | None | Small | Large | Small | Medium |
| Ecosystem | React | React | Large | Growing | Small |

---

This comprehensive guide covers all aspects of React state management. Choose the solution that best fits your application's needs and team's expertise! 