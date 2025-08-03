# Building Real-World React Applications

## Introduction

Building real-world React applications involves more than just understanding React concepts. It requires knowledge of project structure, architecture patterns, state management, testing, deployment, and many other aspects of modern web development.

### What Makes a Real-World App?

Real-world applications typically include:
- **Complex State Management**: Multiple data sources and user interactions
- **Routing**: Navigation between different views
- **API Integration**: Backend communication and data fetching
- **Authentication**: User management and security
- **Performance Optimization**: Code splitting, caching, and optimization
- **Testing**: Unit, integration, and end-to-end tests
- **Deployment**: CI/CD pipelines and production deployment
- **Error Handling**: Graceful error management and user feedback

## Project Structure

### Recommended Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── common/          # Shared components (Button, Input, etc.)
│   ├── layout/          # Layout components (Header, Sidebar, etc.)
│   └── features/        # Feature-specific components
├── pages/               # Page components (route components)
├── hooks/               # Custom hooks
├── services/            # API services and external integrations
├── utils/               # Utility functions and helpers
├── constants/           # Application constants
├── types/               # TypeScript type definitions
├── styles/              # Global styles and theme
├── assets/              # Static assets (images, icons, etc.)
├── store/               # State management (Redux, Zustand, etc.)
├── context/             # React Context providers
└── tests/               # Test files
```

### Example Project Structure

```jsx
// src/components/common/Button.jsx
import React from 'react';
import PropTypes from 'prop-types';
import './Button.css';

function Button({ 
  children, 
  variant = 'primary', 
  size = 'medium', 
  disabled = false,
  onClick,
  ...props 
}) {
  return (
    <button
      className={`btn btn-${variant} btn-${size}`}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}

Button.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['primary', 'secondary', 'danger']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  disabled: PropTypes.bool,
  onClick: PropTypes.func
};

export default Button;
```

```jsx
// src/pages/Dashboard.jsx
import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useUsers } from '../hooks/useUsers';
import DashboardLayout from '../components/layout/DashboardLayout';
import UserList from '../components/features/UserList';
import StatsCard from '../components/features/StatsCard';

function Dashboard() {
  const { user } = useAuth();
  const { users, loading, error } = useUsers();

  if (loading) return <div>Loading dashboard...</div>;
  if (error) return <div>Error loading dashboard: {error}</div>;

  return (
    <DashboardLayout>
      <h1>Welcome back, {user.name}!</h1>
      
      <div className="stats-grid">
        <StatsCard title="Total Users" value={users.length} />
        <StatsCard title="Active Users" value={users.filter(u => u.active).length} />
        <StatsCard title="New Users" value={users.filter(u => u.isNew).length} />
      </div>
      
      <UserList users={users} />
    </DashboardLayout>
  );
}

export default Dashboard;
```

## Application Architecture

### 1. Feature-Based Architecture

Organize code by features rather than technical concerns.

```
src/
├── features/
│   ├── auth/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── types/
│   ├── users/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── types/
│   └── dashboard/
│       ├── components/
│       ├── hooks/
│       ├── services/
│       └── types/
```

### 2. Layered Architecture

```jsx
// Presentation Layer (Components)
function UserList({ users, onUserClick }) {
  return (
    <div>
      {users.map(user => (
        <UserCard key={user.id} user={user} onClick={() => onUserClick(user)} />
      ))}
    </div>
  );
}

// Business Logic Layer (Hooks)
function useUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    userService.getUsers()
      .then(setUsers)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  return { users, loading, error };
}

// Data Access Layer (Services)
class UserService {
  async getUsers() {
    const response = await fetch('/api/users');
    if (!response.ok) throw new Error('Failed to fetch users');
    return response.json();
  }

  async createUser(userData) {
    const response = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    if (!response.ok) throw new Error('Failed to create user');
    return response.json();
  }
}

export const userService = new UserService();
```

## State Management

### 1. Local State with Context

```jsx
// src/context/AuthContext.jsx
import React, { createContext, useContext, useReducer } from 'react';

const AuthContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload }
      };
    default:
      return state;
  }
};

function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: !!localStorage.getItem('token')
  });

  const login = async (credentials) => {
    try {
      const response = await authService.login(credentials);
      const { user, token } = response;
      
      localStorage.setItem('token', token);
      dispatch({ type: 'LOGIN', payload: { user, token } });
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    dispatch({ type: 'LOGOUT' });
  };

  const updateUser = (userData) => {
    dispatch({ type: 'UPDATE_USER', payload: userData });
  };

  return (
    <AuthContext.Provider value={{
      ...state,
      login,
      logout,
      updateUser
    }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export { AuthProvider, useAuth };
```

### 2. Redux Toolkit for Complex State

```jsx
// src/store/slices/userSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { userService } from '../../services/userService';

export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await userService.getUsers();
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createUser = createAsyncThunk(
  'users/createUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await userService.createUser(userData);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const userSlice = createSlice({
  name: 'users',
  initialState: {
    users: [],
    loading: false,
    error: null,
    selectedUser: null
  },
  reducers: {
    setSelectedUser: (state, action) => {
      state.selectedUser = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.users.push(action.payload);
      });
  }
});

export const { setSelectedUser, clearError } = userSlice.actions;
export default userSlice.reducer;
```

## Routing and Navigation

### 1. React Router Setup

```jsx
// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Provider } from 'react-redux';
import { store } from './store';
import ProtectedRoute from './components/common/ProtectedRoute';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import UserDetail from './pages/UserDetail';
import NotFound from './pages/NotFound';

function App() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route path="/" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="users" element={<Users />} />
              <Route path="users/:id" element={<UserDetail />} />
            </Route>
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </Provider>
  );
}

export default App;
```

### 2. Protected Routes

```jsx
// src/components/common/ProtectedRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export default ProtectedRoute;
```

## API Integration

### 1. API Service Layer

```jsx
// src/services/api.js
class ApiService {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem('token');

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers
      },
      ...options
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  get(endpoint) {
    return this.request(endpoint);
  }

  post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE'
    });
  }
}

export const apiService = new ApiService(process.env.REACT_APP_API_URL);
```

### 2. Custom Hooks for API Calls

```jsx
// src/hooks/useApi.js
import { useState, useEffect, useCallback } from 'react';

function useApi(apiCall, dependencies = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await apiCall(...args);
      setData(result);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiCall]);

  useEffect(() => {
    execute();
  }, dependencies);

  return { data, loading, error, execute };
}

// Usage
function UserList() {
  const { data: users, loading, error, execute: refetch } = useApi(
    () => userService.getUsers(),
    []
  );

  if (loading) return <div>Loading users...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <button onClick={refetch}>Refresh</button>
      {users.map(user => (
        <UserCard key={user.id} user={user} />
      ))}
    </div>
  );
}
```

## Error Handling

### 1. Global Error Boundary

```jsx
// src/components/common/ErrorBoundary.jsx
import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });

    // Log error to external service
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>Something went wrong.</h2>
          <p>We're sorry, but something unexpected happened.</p>
          <button onClick={() => window.location.reload()}>
            Reload Page
          </button>
          {process.env.NODE_ENV === 'development' && (
            <details>
              <summary>Error Details</summary>
              <pre>{this.state.error && this.state.error.toString()}</pre>
              <pre>{this.state.errorInfo.componentStack}</pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
```

### 2. API Error Handling

```jsx
// src/hooks/useErrorHandler.js
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

function useErrorHandler() {
  const navigate = useNavigate();

  const handleError = useCallback((error) => {
    if (error.status === 401) {
      // Unauthorized - redirect to login
      navigate('/login');
    } else if (error.status === 403) {
      // Forbidden - show access denied
      console.error('Access denied:', error);
    } else if (error.status >= 500) {
      // Server error - show generic error
      console.error('Server error:', error);
    } else {
      // Other errors - show specific error
      console.error('Error:', error);
    }
  }, [navigate]);

  return handleError;
}

export default useErrorHandler;
```

## Performance Optimization

### 1. Code Splitting

```jsx
// src/App.jsx
import React, { Suspense, lazy } from 'react';
import LoadingSpinner from './components/common/LoadingSpinner';

// Lazy load pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Users = lazy(() => import('./pages/Users'));
const UserDetail = lazy(() => import('./pages/UserDetail'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/users" element={<Users />} />
        <Route path="/users/:id" element={<UserDetail />} />
      </Routes>
    </Suspense>
  );
}
```

### 2. Memoization

```jsx
// src/components/features/UserList.jsx
import React, { useMemo, useCallback } from 'react';

const UserList = React.memo(function UserList({ users, onUserClick, searchTerm }) {
  const filteredUsers = useMemo(() => {
    return users.filter(user => 
      user.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  const handleUserClick = useCallback((user) => {
    onUserClick(user);
  }, [onUserClick]);

  return (
    <div>
      {filteredUsers.map(user => (
        <UserCard 
          key={user.id} 
          user={user} 
          onClick={handleUserClick}
        />
      ))}
    </div>
  );
});
```

## Testing

### 1. Component Testing

```jsx
// src/components/common/Button.test.jsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Button from './Button';

describe('Button', () => {
  it('renders with children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies correct variant class', () => {
    render(<Button variant="secondary">Click me</Button>);
    expect(screen.getByText('Click me')).toHaveClass('btn-secondary');
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Click me</Button>);
    expect(screen.getByText('Click me')).toBeDisabled();
  });
});
```

### 2. Custom Hook Testing

```jsx
// src/hooks/useApi.test.js
import { renderHook, act } from '@testing-library/react';
import useApi from './useApi';

describe('useApi', () => {
  it('should handle successful API call', async () => {
    const mockApiCall = jest.fn().mockResolvedValue({ data: 'test' });
    
    const { result } = renderHook(() => useApi(mockApiCall));
    
    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBe(null);
    expect(result.current.error).toBe(null);
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });
    
    expect(result.current.loading).toBe(false);
    expect(result.current.data).toEqual({ data: 'test' });
    expect(result.current.error).toBe(null);
  });

  it('should handle API error', async () => {
    const mockApiCall = jest.fn().mockRejectedValue(new Error('API Error'));
    
    const { result } = renderHook(() => useApi(mockApiCall));
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });
    
    expect(result.current.loading).toBe(false);
    expect(result.current.data).toBe(null);
    expect(result.current.error).toBe('API Error');
  });
});
```

## Deployment

### 1. Environment Configuration

```jsx
// .env.development
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_ENVIRONMENT=development
REACT_APP_DEBUG=true

// .env.production
REACT_APP_API_URL=https://api.yourapp.com
REACT_APP_ENVIRONMENT=production
REACT_APP_DEBUG=false
```

### 2. Build Configuration

```jsx
// package.json
{
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "build:staging": "env-cmd -f .env.staging react-scripts build",
    "build:production": "env-cmd -f .env.production react-scripts build",
    "test": "react-scripts test",
    "test:coverage": "react-scripts test --coverage --watchAll=false",
    "eject": "react-scripts eject"
  }
}
```

## Real-World Example: E-commerce App

### 1. Product Catalog

```jsx
// src/features/products/components/ProductList.jsx
import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchProducts } from '../store/productSlice';
import ProductCard from './ProductCard';
import ProductFilters from './ProductFilters';
import ProductSort from './ProductSort';

function ProductList() {
  const dispatch = useDispatch();
  const { products, loading, error } = useSelector(state => state.products);
  const [filters, setFilters] = useState({ category: '', price: '' });
  const [sortBy, setSortBy] = useState('name');

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products;

    // Apply filters
    if (filters.category) {
      filtered = filtered.filter(product => product.category === filters.category);
    }
    if (filters.price) {
      filtered = filtered.filter(product => product.price <= filters.price);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'price') return a.price - b.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0;
    });

    return filtered;
  }, [products, filters, sortBy]);

  if (loading) return <div>Loading products...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="product-list">
      <div className="filters">
        <ProductFilters filters={filters} onFiltersChange={setFilters} />
        <ProductSort sortBy={sortBy} onSortChange={setSortBy} />
      </div>
      
      <div className="products-grid">
        {filteredAndSortedProducts.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

export default ProductList;
```

### 2. Shopping Cart

```jsx
// src/features/cart/hooks/useCart.js
import { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { addToCart, removeFromCart, updateQuantity } from '../store/cartSlice';

function useCart() {
  const dispatch = useDispatch();
  const cart = useSelector(state => state.cart);

  const addItem = useCallback((product, quantity = 1) => {
    dispatch(addToCart({ product, quantity }));
  }, [dispatch]);

  const removeItem = useCallback((productId) => {
    dispatch(removeFromCart(productId));
  }, [dispatch]);

  const updateItemQuantity = useCallback((productId, quantity) => {
    dispatch(updateQuantity({ productId, quantity }));
  }, [dispatch]);

  const getTotal = useCallback(() => {
    return cart.items.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0);
  }, [cart.items]);

  return {
    items: cart.items,
    addItem,
    removeItem,
    updateItemQuantity,
    getTotal,
    itemCount: cart.items.length
  };
}

export default useCart;
```

## Best Practices

### 1. Code Organization

- **Feature-based structure**: Organize code by features rather than technical concerns
- **Consistent naming**: Use consistent naming conventions across the project
- **Separation of concerns**: Keep components, hooks, and services separate
- **Reusable components**: Create reusable components for common UI patterns

### 2. Performance

- **Code splitting**: Use React.lazy for route-based code splitting
- **Memoization**: Use React.memo, useMemo, and useCallback appropriately
- **Virtualization**: Use virtualization for large lists
- **Bundle optimization**: Optimize bundle size with tree shaking

### 3. State Management

- **Choose the right tool**: Use local state for simple state, Context for shared state, Redux for complex state
- **Normalize data**: Keep data normalized in Redux store
- **Selectors**: Use selectors for derived state
- **Async actions**: Handle async operations with Redux Toolkit

### 4. Testing

- **Test coverage**: Aim for high test coverage
- **Test behavior**: Test component behavior, not implementation
- **Mock external dependencies**: Mock API calls and external services
- **Integration tests**: Write integration tests for critical user flows

### 5. Error Handling

- **Error boundaries**: Use error boundaries to catch component errors
- **API error handling**: Handle API errors gracefully
- **User feedback**: Provide clear error messages to users
- **Logging**: Log errors for debugging

## Exercises

### Exercise 1: Build a Task Management App

Create a task management application with the following features:
- User authentication
- CRUD operations for tasks
- Task categories and priorities
- Search and filtering
- Real-time updates

### Exercise 2: Create a Social Media Feed

Build a social media feed with:
- Infinite scrolling
- Like and comment functionality
- User profiles
- Image upload
- Real-time notifications

### Exercise 3: Build an E-commerce Dashboard

Create an e-commerce dashboard with:
- Sales analytics
- Inventory management
- Order processing
- Customer management
- Reporting features

### Exercise 4: Develop a Real-time Chat App

Build a real-time chat application with:
- User authentication
- Real-time messaging
- File sharing
- Online status
- Message history

## Summary

Building real-world React applications requires:

**Architecture & Structure:**
- Feature-based organization
- Layered architecture
- Consistent project structure

**State Management:**
- Context for simple state
- Redux for complex state
- Custom hooks for reusable logic

**Performance:**
- Code splitting
- Memoization
- Bundle optimization

**Testing:**
- Component testing
- Integration testing
- Custom hook testing

**Deployment:**
- Environment configuration
- Build optimization
- CI/CD pipelines

**Best Practices:**
- Error handling
- Performance optimization
- Code organization
- Testing strategies

Understanding these concepts and applying them consistently will help you build scalable, maintainable, and performant React applications. 