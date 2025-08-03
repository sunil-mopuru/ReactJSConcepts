# React Context API

## Table of Contents

1. [Introduction](#introduction)
2. [Basic Usage](#basic-usage)
3. [Context with Hooks](#context-with-hooks)
4. [Best Practices](#best-practices)
5. [Real Examples](#real-examples)
6. [Exercises](#exercises)

## Introduction

Context API solves "prop drilling" by allowing data sharing across components without passing props through every level.

### Prop Drilling Problem

```jsx
// ❌ Bad - Prop drilling
function App() {
  const [user] = useState({ name: "John" });
  return <Header user={user} />; // Header doesn't use user
}

function Header({ user }) {
  return <Navigation user={user} />; // Navigation doesn't use user
}

function Navigation({ user }) {
  return <UserProfile user={user} />; // Finally uses user
}
```

## Basic Usage

### Creating Context

```jsx
import React, { createContext, useContext, useState } from "react";

const ThemeContext = createContext();

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
```

### Using Context

```jsx
function App() {
  return (
    <ThemeProvider>
      <Header />
      <Main />
    </ThemeProvider>
  );
}

function Header() {
  const { theme, setTheme } = useTheme();
  return (
    <header>
      <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
        Toggle Theme
      </button>
    </header>
  );
}
```

## Context with Hooks

### Multiple Contexts

```jsx
const ThemeContext = createContext();
const UserContext = createContext();

function AppProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const [user, setUser] = useState(null);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <UserContext.Provider value={{ user, setUser }}>
        {children}
      </UserContext.Provider>
    </ThemeContext.Provider>
  );
}
```

### Context with useReducer

```jsx
const CartContext = createContext();

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM":
      return { ...state, cart: [...state.cart, action.payload] };
    case "REMOVE_ITEM":
      return {
        ...state,
        cart: state.cart.filter((item) => item.id !== action.payload),
      };
    default:
      return state;
  }
}

function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, { cart: [] });

  const addItem = (item) => dispatch({ type: "ADD_ITEM", payload: item });
  const removeItem = (id) => dispatch({ type: "REMOVE_ITEM", payload: id });

  return (
    <CartContext.Provider value={{ ...state, addItem, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}
```

## Best Practices

### 1. Split Contexts by Domain

```jsx
// ✅ Good
const ThemeContext = createContext();
const UserContext = createContext();
const CartContext = createContext();

// ❌ Bad
const AppContext = createContext({
  theme: "light",
  user: null,
  cart: [],
  settings: {},
  // ... many properties
});
```

### 2. Use Custom Hooks

```jsx
// ✅ Good
function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}

// ❌ Bad
function Component() {
  const theme = useContext(ThemeContext); // No error handling
  return <div>{theme}</div>;
}
```

### 3. Memoize Context Values

```jsx
function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      isDark: theme === "dark",
    }),
    [theme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
```

## Real Examples

### Authentication Context

```jsx
const AuthContext = createContext();

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const login = async (credentials) => {
    setLoading(true);
    try {
      // API call
      const userData = await loginAPI(credentials);
      setUser(userData);
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
```

### Shopping Cart Context

```jsx
const CartContext = createContext();

function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{ cart, addToCart, removeFromCart, cartTotal }}
    >
      {children}
    </CartContext.Provider>
  );
}
```

## Exercises

### Exercise 1: Theme Context

Create a theme context that manages light/dark theme with localStorage persistence.

### Exercise 2: User Context

Create a user context that handles authentication state and user profile.

### Exercise 3: Cart Context

Create a shopping cart context with add/remove/update functionality.

### Exercise 4: Language Context

Create a multi-language context with translation support.

### Exercise 5: Settings Context

Create a settings context for user preferences.

## Summary

Context API is perfect for:

- Global state management
- Eliminating prop drilling
- Cross-cutting concerns
- App-wide configuration

Remember to:

- Split contexts by domain
- Use custom hooks with error handling
- Memoize context values
- Avoid over-engineering
