# React Router - Complete Navigation Guide

## Table of Contents
1. [What is React Router?](#what-is-react-router)
2. [Setting Up React Router](#setting-up-react-router)
3. [Basic Routing](#basic-routing)
4. [Dynamic Routes](#dynamic-routes)
5. [Nested Routes](#nested-routes)
6. [Route Parameters](#route-parameters)
7. [Query Parameters](#query-parameters)
8. [Navigation](#navigation)
9. [Protected Routes](#protected-routes)
10. [Route Guards](#route-guards)
11. [Lazy Loading](#lazy-loading)
12. [Best Practices](#best-practices)

## What is React Router?

React Router is the standard routing library for React applications. It enables navigation between different components while maintaining the single-page application (SPA) behavior.

### Key Features:
- **Client-side routing**: No page refreshes
- **Dynamic routing**: Routes based on data
- **Nested routes**: Hierarchical routing structure
- **Route parameters**: Dynamic segments in URLs
- **Query parameters**: URL search parameters
- **History management**: Browser history integration

## Setting Up React Router

### Installation

```bash
# Using npm
npm install react-router-dom

# Using yarn
yarn add react-router-dom
```

### Basic Setup

```jsx
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import About from './components/About';
import Contact from './components/Contact';
import NotFound from './components/NotFound';

function App() {
  return (
    <BrowserRouter>
      <div className="App">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
```

## Basic Routing

### Simple Routes

```jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

// Page Components
function Home() {
  return (
    <div>
      <h1>Home Page</h1>
      <p>Welcome to our application!</p>
    </div>
  );
}

function About() {
  return (
    <div>
      <h1>About Page</h1>
      <p>Learn more about our company.</p>
    </div>
  );
}

function Contact() {
  return (
    <div>
      <h1>Contact Page</h1>
      <p>Get in touch with us.</p>
    </div>
  );
}

function NotFound() {
  return (
    <div>
      <h1>404 - Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
    </div>
  );
}

// Navigation Component
function Navigation() {
  return (
    <nav>
      <ul>
        <li><Link to="/">Home</Link></li>
        <li><Link to="/about">About</Link></li>
        <li><Link to="/contact">Contact</Link></li>
      </ul>
    </nav>
  );
}

// Main App Component
function App() {
  return (
    <BrowserRouter>
      <div className="App">
        <Navigation />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
```

### Route with Layout

```jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';

// Layout Component
function Layout() {
  return (
    <div className="layout">
      <header>
        <h1>My Application</h1>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </header>
      
      <main>
        <Outlet />
      </main>
      
      <footer>
        <p>&copy; 2024 My Application. All rights reserved.</p>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

## Dynamic Routes

### Route Parameters

```jsx
import React from 'react';
import { BrowserRouter, Routes, Route, useParams, Link } from 'react-router-dom';

// User List Component
function UserList() {
  const users = [
    { id: 1, name: 'Alice Johnson', email: 'alice@example.com' },
    { id: 2, name: 'Bob Smith', email: 'bob@example.com' },
    { id: 3, name: 'Charlie Brown', email: 'charlie@example.com' }
  ];

  return (
    <div>
      <h1>Users</h1>
      <ul>
        {users.map(user => (
          <li key={user.id}>
            <Link to={`/users/${user.id}`}>{user.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// User Detail Component
function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const users = [
        { id: 1, name: 'Alice Johnson', email: 'alice@example.com', bio: 'Software Engineer' },
        { id: 2, name: 'Bob Smith', email: 'bob@example.com', bio: 'Product Manager' },
        { id: 3, name: 'Charlie Brown', email: 'charlie@example.com', bio: 'Designer' }
      ];
      const foundUser = users.find(u => u.id === parseInt(userId));
      setUser(foundUser);
      setLoading(false);
    }, 1000);
  }, [userId]);

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>User not found</div>;

  return (
    <div>
      <h1>{user.name}</h1>
      <p>Email: {user.email}</p>
      <p>Bio: {user.bio}</p>
      <Link to="/users">Back to Users</Link>
    </div>
  );
}

// Product Routes
function ProductList() {
  const products = [
    { id: 1, name: 'Laptop', category: 'electronics' },
    { id: 2, name: 'Phone', category: 'electronics' },
    { id: 3, name: 'Book', category: 'books' },
    { id: 4, name: 'Shirt', category: 'clothing' }
  ];

  return (
    <div>
      <h1>Products</h1>
      <ul>
        {products.map(product => (
          <li key={product.id}>
            <Link to={`/products/${product.category}/${product.id}`}>
              {product.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProductDetail() {
  const { category, productId } = useParams();
  
  return (
    <div>
      <h1>Product Detail</h1>
      <p>Category: {category}</p>
      <p>Product ID: {productId}</p>
      <Link to="/products">Back to Products</Link>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="users" element={<UserList />} />
          <Route path="users/:userId" element={<UserDetail />} />
          <Route path="products" element={<ProductList />} />
          <Route path="products/:category/:productId" element={<ProductDetail />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

## Nested Routes

### Complex Nested Structure

```jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Outlet, Link, useParams } from 'react-router-dom';

// Dashboard Layout
function DashboardLayout() {
  return (
    <div className="dashboard">
      <aside className="sidebar">
        <nav>
          <Link to="/dashboard">Overview</Link>
          <Link to="/dashboard/profile">Profile</Link>
          <Link to="/dashboard/settings">Settings</Link>
          <Link to="/dashboard/orders">Orders</Link>
        </nav>
      </aside>
      
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}

// Dashboard Pages
function DashboardOverview() {
  return (
    <div>
      <h1>Dashboard Overview</h1>
      <p>Welcome to your dashboard!</p>
    </div>
  );
}

function Profile() {
  return (
    <div>
      <h1>Profile</h1>
      <p>Manage your profile information.</p>
    </div>
  );
}

function Settings() {
  return (
    <div>
      <h1>Settings</h1>
      <p>Configure your account settings.</p>
    </div>
  );
}

// Orders with nested routes
function Orders() {
  return (
    <div>
      <h1>Orders</h1>
      <nav>
        <Link to="/dashboard/orders">All Orders</Link>
        <Link to="/dashboard/orders/pending">Pending</Link>
        <Link to="/dashboard/orders/completed">Completed</Link>
      </nav>
      <Outlet />
    </div>
  );
}

function AllOrders() {
  return <p>All your orders will appear here.</p>;
}

function PendingOrders() {
  return <p>Your pending orders.</p>;
}

function CompletedOrders() {
  return <p>Your completed orders.</p>;
}

// Blog with nested routes
function Blog() {
  return (
    <div>
      <h1>Blog</h1>
      <nav>
        <Link to="/blog">All Posts</Link>
        <Link to="/blog/categories">Categories</Link>
      </nav>
      <Outlet />
    </div>
  );
}

function BlogPosts() {
  const posts = [
    { id: 1, title: 'Getting Started with React', category: 'tutorial' },
    { id: 2, title: 'Advanced React Patterns', category: 'advanced' },
    { id: 3, title: 'React Performance Tips', category: 'performance' }
  ];

  return (
    <div>
      <h2>All Posts</h2>
      <ul>
        {posts.map(post => (
          <li key={post.id}>
            <Link to={`/blog/post/${post.id}`}>{post.title}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BlogCategories() {
  const categories = ['tutorial', 'advanced', 'performance'];

  return (
    <div>
      <h2>Categories</h2>
      <ul>
        {categories.map(category => (
          <li key={category}>
            <Link to={`/blog/category/${category}`}>{category}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BlogPost() {
  const { postId } = useParams();
  
  return (
    <div>
      <h2>Blog Post {postId}</h2>
      <p>This is the content of blog post {postId}.</p>
      <Link to="/blog">Back to Blog</Link>
    </div>
  );
}

function BlogCategory() {
  const { category } = useParams();
  
  return (
    <div>
      <h2>Category: {category}</h2>
      <p>Posts in the {category} category.</p>
      <Link to="/blog">Back to Blog</Link>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          
          {/* Dashboard Routes */}
          <Route path="dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardOverview />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
            <Route path="orders" element={<Orders />}>
              <Route index element={<AllOrders />} />
              <Route path="pending" element={<PendingOrders />} />
              <Route path="completed" element={<CompletedOrders />} />
            </Route>
          </Route>
          
          {/* Blog Routes */}
          <Route path="blog" element={<Blog />}>
            <Route index element={<BlogPosts />} />
            <Route path="categories" element={<BlogCategories />} />
            <Route path="post/:postId" element={<BlogPost />} />
            <Route path="category/:category" element={<BlogCategory />} />
          </Route>
          
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

## Route Parameters

### Multiple Parameters

```jsx
import React from 'react';
import { useParams, useSearchParams } from 'react-router-dom';

function ProductDetail() {
  const { category, productId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const color = searchParams.get('color');
  const size = searchParams.get('size');
  
  const updateSearchParams = (newParams) => {
    setSearchParams(newParams);
  };
  
  return (
    <div>
      <h1>Product Detail</h1>
      <p>Category: {category}</p>
      <p>Product ID: {productId}</p>
      <p>Color: {color || 'Not selected'}</p>
      <p>Size: {size || 'Not selected'}</p>
      
      <div>
        <h3>Select Color:</h3>
        <button onClick={() => updateSearchParams({ color: 'red', size })}>
          Red
        </button>
        <button onClick={() => updateSearchParams({ color: 'blue', size })}>
          Blue
        </button>
        <button onClick={() => updateSearchParams({ color: 'green', size })}>
          Green
        </button>
      </div>
      
      <div>
        <h3>Select Size:</h3>
        <button onClick={() => updateSearchParams({ color, size: 'small' })}>
          Small
        </button>
        <button onClick={() => updateSearchParams({ color, size: 'medium' })}>
          Medium
        </button>
        <button onClick={() => updateSearchParams({ color, size: 'large' })}>
          Large
        </button>
      </div>
    </div>
  );
}
```

### Optional Parameters

```jsx
import React from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router-dom';

function UserProfile() {
  const { userId, tab } = useParams();
  
  return (
    <div>
      <h1>User Profile</h1>
      <p>User ID: {userId}</p>
      <p>Active Tab: {tab || 'overview'}</p>
      
      {tab === 'posts' && <UserPosts userId={userId} />}
      {tab === 'photos' && <UserPhotos userId={userId} />}
      {(!tab || tab === 'overview') && <UserOverview userId={userId} />}
    </div>
  );
}

function UserPosts({ userId }) {
  return <div>Posts for user {userId}</div>;
}

function UserPhotos({ userId }) {
  return <div>Photos for user {userId}</div>;
}

function UserOverview({ userId }) {
  return <div>Overview for user {userId}</div>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route path="user/:userId" element={<UserProfile />} />
          <Route path="user/:userId/:tab" element={<UserProfile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

## Query Parameters

### Working with Query Strings

```jsx
import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';

function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const category = searchParams.get('category');
  const sortBy = searchParams.get('sortBy') || 'name';
  const page = parseInt(searchParams.get('page')) || 1;
  
  const products = [
    { id: 1, name: 'Laptop', category: 'electronics', price: 999 },
    { id: 2, name: 'Phone', category: 'electronics', price: 699 },
    { id: 3, name: 'Book', category: 'books', price: 19 },
    { id: 4, name: 'Shirt', category: 'clothing', price: 29 }
  ];
  
  // Filter products
  let filteredProducts = products;
  if (category) {
    filteredProducts = products.filter(product => product.category === category);
  }
  
  // Sort products
  filteredProducts.sort((a, b) => {
    if (sortBy === 'price') {
      return a.price - b.price;
    }
    return a.name.localeCompare(b.name);
  });
  
  const updateFilters = (newFilters) => {
    setSearchParams(newFilters);
  };
  
  return (
    <div>
      <h1>Products</h1>
      
      {/* Filters */}
      <div>
        <h3>Category:</h3>
        <button onClick={() => updateFilters({ category: '', sortBy, page: 1 })}>
          All
        </button>
        <button onClick={() => updateFilters({ category: 'electronics', sortBy, page: 1 })}>
          Electronics
        </button>
        <button onClick={() => updateFilters({ category: 'books', sortBy, page: 1 })}>
          Books
        </button>
        <button onClick={() => updateFilters({ category: 'clothing', sortBy, page: 1 })}>
          Clothing
        </button>
      </div>
      
      <div>
        <h3>Sort By:</h3>
        <button onClick={() => updateFilters({ category, sortBy: 'name', page: 1 })}>
          Name
        </button>
        <button onClick={() => updateFilters({ category, sortBy: 'price', page: 1 })}>
          Price
        </button>
      </div>
      
      {/* Products */}
      <div>
        {filteredProducts.map(product => (
          <div key={product.id}>
            <h3>{product.name}</h3>
            <p>Category: {product.category}</p>
            <p>Price: ${product.price}</p>
            <Link to={`/products/${product.id}?category=${category}&sortBy=${sortBy}`}>
              View Details
            </Link>
          </div>
        ))}
      </div>
      
      {/* Pagination */}
      <div>
        <button 
          disabled={page === 1}
          onClick={() => updateFilters({ category, sortBy, page: page - 1 })}
        >
          Previous
        </button>
        <span>Page {page}</span>
        <button 
          onClick={() => updateFilters({ category, sortBy, page: page + 1 })}
        >
          Next
        </button>
      </div>
    </div>
  );
}
```

## Navigation

### Programmatic Navigation

```jsx
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [credentials, setCredentials] = React.useState({
    email: '',
    password: ''
  });
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Simulate login
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      
      if (response.ok) {
        // Navigate to the page they were trying to access, or dashboard
        const from = location.state?.from?.pathname || '/dashboard';
        navigate(from, { replace: true });
      }
    } catch (error) {
      console.error('Login failed:', error);
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        placeholder="Email"
        value={credentials.email}
        onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
      />
      <input
        type="password"
        placeholder="Password"
        value={credentials.password}
        onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
      />
      <button type="submit">Login</button>
    </form>
  );
}

function ProtectedPage() {
  const navigate = useNavigate();
  
  const handleLogout = () => {
    // Clear authentication
    localStorage.removeItem('token');
    navigate('/login');
  };
  
  return (
    <div>
      <h1>Protected Page</h1>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

// Navigation with state
function ProductCard({ product }) {
  const navigate = useNavigate();
  
  const handleViewDetails = () => {
    navigate(`/products/${product.id}`, {
      state: { 
        product,
        from: window.location.pathname 
      }
    });
  };
  
  return (
    <div>
      <h3>{product.name}</h3>
      <p>${product.price}</p>
      <button onClick={handleViewDetails}>View Details</button>
    </div>
  );
}

function ProductDetail() {
  const location = useLocation();
  const { product, from } = location.state || {};
  
  return (
    <div>
      <h1>{product?.name || 'Product Details'}</h1>
      {product && (
        <>
          <p>Price: ${product.price}</p>
          <p>Category: {product.category}</p>
        </>
      )}
      {from && <Link to={from}>Back to Products</Link>}
    </div>
  );
}
```

## Protected Routes

### Authentication Guards

```jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// Protected Route Component
function ProtectedRoute({ children, isAuthenticated }) {
  const location = useLocation();
  
  if (!isAuthenticated) {
    // Redirect to login with the current location
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  return children;
}

// Role-based Protected Route
function RoleProtectedRoute({ children, isAuthenticated, requiredRole, userRole }) {
  const location = useLocation();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  if (userRole !== requiredRole) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return children;
}

// App with Authentication
function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [userRole, setUserRole] = React.useState(null);
  
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<LoginForm />} />
          
          {/* Protected Routes */}
          <Route 
            path="dashboard" 
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardOverview />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          
          {/* Admin Routes */}
          <Route 
            path="admin" 
            element={
              <RoleProtectedRoute 
                isAuthenticated={isAuthenticated}
                requiredRole="admin"
                userRole={userRole}
              >
                <AdminLayout />
              </RoleProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
          
          <Route path="unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

function Unauthorized() {
  return (
    <div>
      <h1>Unauthorized</h1>
      <p>You don't have permission to access this page.</p>
      <Link to="/">Go Home</Link>
    </div>
  );
}
```

## Route Guards

### Advanced Route Protection

```jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// Route Guard Hook
function useAuth() {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  
  React.useEffect(() => {
    // Check authentication status
    const token = localStorage.getItem('token');
    if (token) {
      // Verify token with server
      fetch('/api/verify-token', {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(response => response.json())
      .then(userData => {
        setUser(userData);
        setLoading(false);
      })
      .catch(() => {
        localStorage.removeItem('token');
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, []);
  
  return { user, loading, isAuthenticated: !!user };
}

// Permission-based Guard
function PermissionGuard({ children, requiredPermissions }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  const hasPermission = requiredPermissions.every(permission =>
    user.permissions.includes(permission)
  );
  
  if (!hasPermission) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return children;
}

// Feature Flag Guard
function FeatureFlagGuard({ children, featureFlag }) {
  const [isEnabled, setIsEnabled] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  
  React.useEffect(() => {
    // Check if feature is enabled
    fetch(`/api/features/${featureFlag}`)
      .then(response => response.json())
      .then(data => {
        setIsEnabled(data.enabled);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [featureFlag]);
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  if (!isEnabled) {
    return <Navigate to="/feature-disabled" replace />;
  }
  
  return children;
}

// Usage in App
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          
          {/* Permission-based routes */}
          <Route 
            path="admin/users" 
            element={
              <PermissionGuard requiredPermissions={['user:read', 'user:write']}>
                <UserManagement />
              </PermissionGuard>
            } 
          />
          
          {/* Feature flag routes */}
          <Route 
            path="beta-features" 
            element={
              <FeatureFlagGuard featureFlag="beta-features">
                <BetaFeatures />
              </FeatureFlagGuard>
            } 
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

## Lazy Loading

### Code Splitting with React Router

```jsx
import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Lazy load components
const Home = React.lazy(() => import('./components/Home'));
const About = React.lazy(() => import('./components/About'));
const Contact = React.lazy(() => import('./components/Contact'));
const Dashboard = React.lazy(() => import('./components/Dashboard'));
const Admin = React.lazy(() => import('./components/Admin'));

// Loading component
function LoadingSpinner() {
  return (
    <div className="loading">
      <div className="spinner"></div>
      <p>Loading...</p>
    </div>
  );
}

// Error boundary for lazy components
function ErrorBoundary({ children }) {
  const [hasError, setHasError] = React.useState(false);
  
  React.useEffect(() => {
    const handleError = (error) => {
      console.error('Error loading component:', error);
      setHasError(true);
    };
    
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);
  
  if (hasError) {
    return (
      <div>
        <h1>Something went wrong</h1>
        <button onClick={() => window.location.reload()}>
          Reload Page
        </button>
      </div>
    );
  }
  
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="admin" element={<Admin />} />
            </Route>
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
```

## Best Practices

### 1. **Organize Routes**

```jsx
// routes/index.js
import { createBrowserRouter } from 'react-router-dom';
import Layout from '../components/Layout';
import Home from '../pages/Home';
import About from '../pages/About';
import Contact from '../pages/Contact';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', element: <About /> },
      { path: 'contact', element: <Contact /> }
    ]
  }
]);

// App.js
import { RouterProvider } from 'react-router-dom';
import { router } from './routes';

function App() {
  return <RouterProvider router={router} />;
}
```

### 2. **Use Custom Hooks**

```jsx
// hooks/useNavigation.js
import { useNavigate, useLocation } from 'react-router-dom';

export function useNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const goBack = () => {
    navigate(-1);
  };
  
  const goHome = () => {
    navigate('/');
  };
  
  const goTo = (path, options = {}) => {
    navigate(path, options);
  };
  
  const isActive = (path) => {
    return location.pathname === path;
  };
  
  return { goBack, goHome, goTo, isActive, location };
}

// hooks/useRouteParams.js
import { useParams, useSearchParams } from 'react-router-dom';

export function useRouteParams() {
  const params = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const getParam = (key) => params[key];
  const getSearchParam = (key) => searchParams.get(key);
  const setSearchParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set(key, value);
    setSearchParams(newParams);
  };
  
  return { getParam, getSearchParam, setSearchParam, params, searchParams };
}
```

### 3. **Error Handling**

```jsx
// components/ErrorBoundary.js
import React from 'react';
import { useRouteError } from 'react-router-dom';

function ErrorBoundary() {
  const error = useRouteError();
  
  return (
    <div className="error-page">
      <h1>Oops!</h1>
      <p>Sorry, an unexpected error has occurred.</p>
      <p>{error.statusText || error.message}</p>
    </div>
  );
}

// App.js
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorBoundary />,
    children: [
      // routes...
    ]
  }
]);
```

### 4. **SEO-Friendly Routes**

```jsx
// components/SEOHead.js
import { Helmet } from 'react-helmet';

function SEOHead({ title, description, keywords }) {
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
    </Helmet>
  );
}

// pages/Home.js
function Home() {
  return (
    <>
      <SEOHead 
        title="Home - My App"
        description="Welcome to our application"
        keywords="react, app, home"
      />
      <div>
        <h1>Welcome</h1>
        <p>This is the home page.</p>
      </div>
    </>
  );
}
```

---

This comprehensive guide covers all aspects of React Router. Practice building applications with different routing patterns to master client-side navigation in React! 