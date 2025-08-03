# Code Splitting in React

## Table of Contents
1. [Introduction to Code Splitting](#introduction-to-code-splitting)
2. [React.lazy and Suspense](#reactlazy-and-suspense)
3. [Dynamic Imports](#dynamic-imports)
4. [Route-based Code Splitting](#route-based-code-splitting)
5. [Component-based Code Splitting](#component-based-code-splitting)
6. [Library Splitting](#library-splitting)
7. [Preloading and Prefetching](#preloading-and-prefetching)
8. [Error Boundaries with Code Splitting](#error-boundaries-with-code-splitting)
9. [Best Practices](#best-practices)
10. [Real-world Examples](#real-world-examples)
11. [Exercises](#exercises)

## Introduction to Code Splitting

Code splitting is a technique that allows you to split your JavaScript bundle into smaller chunks that can be loaded on demand. This improves initial load time and overall performance of your React application.

### Why Code Splitting Matters
- **Faster Initial Load**: Smaller initial bundle size
- **Better Performance**: Load code only when needed
- **Improved User Experience**: Reduced time to interactive
- **Bandwidth Optimization**: Users download only what they need
- **Better Caching**: Smaller chunks can be cached more effectively

### How Code Splitting Works
1. **Bundle Analysis**: Identify large dependencies and components
2. **Split Points**: Determine where to split the code
3. **Dynamic Loading**: Load chunks when needed
4. **Caching**: Cache loaded chunks for future use

## React.lazy and Suspense

`React.lazy` is a built-in function that enables dynamic imports for React components. It works with `Suspense` to provide a loading state while the component is being loaded.

### Basic Usage
```jsx
import React, { Suspense, lazy } from 'react';

// Lazy load a component
const LazyComponent = lazy(() => import('./LazyComponent'));

function App() {
  return (
    <div>
      <h1>My App</h1>
      <Suspense fallback={<div>Loading...</div>}>
        <LazyComponent />
      </Suspense>
    </div>
  );
}
```

### Multiple Lazy Components
```jsx
import React, { Suspense, lazy } from 'react';

const Dashboard = lazy(() => import('./Dashboard'));
const Profile = lazy(() => import('./Profile'));
const Settings = lazy(() => import('./Settings'));

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'profile':
        return <Profile />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div>
      <nav>
        <button onClick={() => setCurrentPage('dashboard')}>Dashboard</button>
        <button onClick={() => setCurrentPage('profile')}>Profile</button>
        <button onClick={() => setCurrentPage('settings')}>Settings</button>
      </nav>
      
      <Suspense fallback={<div>Loading page...</div>}>
        {renderPage()}
      </Suspense>
    </div>
  );
}
```

### Nested Suspense Boundaries
```jsx
import React, { Suspense, lazy } from 'react';

const Header = lazy(() => import('./Header'));
const Sidebar = lazy(() => import('./Sidebar'));
const MainContent = lazy(() => import('./MainContent'));

function App() {
  return (
    <div>
      <Suspense fallback={<div>Loading header...</div>}>
        <Header />
      </Suspense>
      
      <div style={{ display: 'flex' }}>
        <Suspense fallback={<div>Loading sidebar...</div>}>
          <Sidebar />
        </Suspense>
        
        <main>
          <Suspense fallback={<div>Loading content...</div>}>
            <MainContent />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
```

## Dynamic Imports

Dynamic imports allow you to load modules on demand using the `import()` function.

### Basic Dynamic Import
```jsx
import React, { useState, useEffect } from 'react';

function DynamicComponent() {
  const [Component, setComponent] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadComponent = async () => {
    setLoading(true);
    try {
      const module = await import('./HeavyComponent');
      setComponent(() => module.default);
    } catch (error) {
      console.error('Failed to load component:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={loadComponent} disabled={loading}>
        {loading ? 'Loading...' : 'Load Heavy Component'}
      </button>
      
      {Component && <Component />}
    </div>
  );
}
```

### Dynamic Import with Error Handling
```jsx
import React, { useState, useEffect } from 'react';

function SafeDynamicImport() {
  const [Component, setComponent] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadComponent = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const module = await import('./HeavyComponent');
      setComponent(() => module.default);
    } catch (err) {
      setError(err.message);
      console.error('Component loading failed:', err);
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return (
      <div>
        <p>Error loading component: {error}</p>
        <button onClick={loadComponent}>Retry</button>
      </div>
    );
  }

  return (
    <div>
      <button onClick={loadComponent} disabled={loading}>
        {loading ? 'Loading...' : 'Load Component'}
      </button>
      
      {Component && <Component />}
    </div>
  );
}
```

### Conditional Dynamic Imports
```jsx
import React, { useState, useEffect } from 'react';

function ConditionalLoader({ condition, componentPath }) {
  const [Component, setComponent] = useState(null);

  useEffect(() => {
    if (condition) {
      import(componentPath)
        .then(module => setComponent(() => module.default))
        .catch(error => console.error('Failed to load:', error));
    }
  }, [condition, componentPath]);

  if (!condition) {
    return <div>Condition not met</div>;
  }

  if (!Component) {
    return <div>Loading...</div>;
  }

  return <Component />;
}

// Usage
function App() {
  const [showChart, setShowChart] = useState(false);
  const [showTable, setShowTable] = useState(false);

  return (
    <div>
      <button onClick={() => setShowChart(!showChart)}>
        Toggle Chart
      </button>
      <button onClick={() => setShowTable(!showTable)}>
        Toggle Table
      </button>

      <ConditionalLoader 
        condition={showChart} 
        componentPath="./ChartComponent" 
      />
      <ConditionalLoader 
        condition={showTable} 
        componentPath="./TableComponent" 
      />
    </div>
  );
}
```

## Route-based Code Splitting

Route-based code splitting is one of the most common and effective strategies for splitting your application code.

### Basic Route Splitting
```jsx
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Lazy load route components
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Dashboard = lazy(() => import('./pages/Dashboard'));

function App() {
  return (
    <Router>
      <div>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/dashboard">Dashboard</Link>
        </nav>

        <Suspense fallback={<div>Loading page...</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </Suspense>
      </div>
    </Router>
  );
}
```

### Nested Route Splitting
```jsx
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const DashboardOverview = lazy(() => import('./pages/DashboardOverview'));
const DashboardAnalytics = lazy(() => import('./pages/DashboardAnalytics'));
const DashboardSettings = lazy(() => import('./pages/DashboardSettings'));

function App() {
  return (
    <Router>
      <Suspense fallback={<div>Loading...</div>}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />}>
            <Route index element={<DashboardOverview />} />
            <Route path="analytics" element={<DashboardAnalytics />} />
            <Route path="settings" element={<DashboardSettings />} />
          </Route>
        </Routes>
      </Suspense>
    </Router>
  );
}
```

### Route-based Splitting with Loading States
```jsx
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Lazy components
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));

// Loading components
const PageLoader = () => (
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '100vh' 
  }}>
    <div>Loading page...</div>
  </div>
);

const DashboardLoader = () => (
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '50vh' 
  }}>
    <div>Loading dashboard...</div>
  </div>
);

function App() {
  return (
    <Router>
      <div>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>

        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </Suspense>
      </div>
    </Router>
  );
}
```

## Component-based Code Splitting

Component-based code splitting allows you to split individual components that are not immediately needed.

### Modal Component Splitting
```jsx
import React, { useState, Suspense, lazy } from 'react';

const Modal = lazy(() => import('./Modal'));

function App() {
  const [showModal, setShowModal] = useState(false);

  return (
    <div>
      <button onClick={() => setShowModal(true)}>
        Open Modal
      </button>

      {showModal && (
        <Suspense fallback={<div>Loading modal...</div>}>
          <Modal onClose={() => setShowModal(false)}>
            <h2>Modal Content</h2>
            <p>This modal was loaded dynamically!</p>
          </Modal>
        </Suspense>
      )}
    </div>
  );
}
```

### Feature-based Splitting
```jsx
import React, { useState, Suspense, lazy } from 'react';

const ChartComponent = lazy(() => import('./ChartComponent'));
const TableComponent = lazy(() => import('./TableComponent'));
const MapComponent = lazy(() => import('./MapComponent'));

function Dashboard() {
  const [activeFeature, setActiveFeature] = useState('chart');

  const renderFeature = () => {
    switch (activeFeature) {
      case 'chart':
        return <ChartComponent />;
      case 'table':
        return <TableComponent />;
      case 'map':
        return <MapComponent />;
      default:
        return <ChartComponent />;
    }
  };

  return (
    <div>
      <div>
        <button onClick={() => setActiveFeature('chart')}>Chart</button>
        <button onClick={() => setActiveFeature('table')}>Table</button>
        <button onClick={() => setActiveFeature('map')}>Map</button>
      </div>

      <Suspense fallback={<div>Loading feature...</div>}>
        {renderFeature()}
      </Suspense>
    </div>
  );
}
```

### Conditional Component Loading
```jsx
import React, { useState, useEffect, Suspense, lazy } from 'react';

const AdminPanel = lazy(() => import('./AdminPanel'));
const UserPanel = lazy(() => import('./UserPanel'));

function ConditionalPanel({ userRole }) {
  const [Panel, setPanel] = useState(null);

  useEffect(() => {
    if (userRole === 'admin') {
      import('./AdminPanel').then(module => {
        setPanel(() => module.default);
      });
    } else {
      import('./UserPanel').then(module => {
        setPanel(() => module.default);
      });
    }
  }, [userRole]);

  if (!Panel) {
    return <div>Loading panel...</div>;
  }

  return (
    <Suspense fallback={<div>Loading panel...</div>}>
      <Panel />
    </Suspense>
  );
}

function App() {
  const [userRole, setUserRole] = useState('user');

  return (
    <div>
      <button onClick={() => setUserRole(userRole === 'user' ? 'admin' : 'user')}>
        Toggle Role
      </button>
      
      <ConditionalPanel userRole={userRole} />
    </div>
  );
}
```

## Library Splitting

Library splitting involves separating third-party libraries into their own chunks.

### Vendor Splitting
```jsx
// webpack.config.js
module.exports = {
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all',
        },
        react: {
          test: /[\\/]node_modules[\\/](react|react-dom)[\\/]/,
          name: 'react',
          chunks: 'all',
        },
        lodash: {
          test: /[\\/]node_modules[\\/]lodash[\\/]/,
          name: 'lodash',
          chunks: 'all',
        },
      },
    },
  },
};
```

### Dynamic Library Loading
```jsx
import React, { useState, useEffect } from 'react';

function DynamicLibraryLoader() {
  const [library, setLibrary] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadLodash = async () => {
    setLoading(true);
    try {
      const _ = await import('lodash');
      setLibrary(_);
    } catch (error) {
      console.error('Failed to load lodash:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMoment = async () => {
    setLoading(true);
    try {
      const moment = await import('moment');
      setLibrary(moment);
    } catch (error) {
      console.error('Failed to load moment:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={loadLodash} disabled={loading}>
        Load Lodash
      </button>
      <button onClick={loadMoment} disabled={loading}>
        Load Moment
      </button>

      {loading && <div>Loading library...</div>}
      
      {library && (
        <div>
          <h3>Library loaded successfully!</h3>
          <pre>{JSON.stringify(library, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
```

## Preloading and Prefetching

Preloading and prefetching allow you to load chunks before they're needed.

### Preloading with React.lazy
```jsx
import React, { Suspense, lazy } from 'react';

const LazyComponent = lazy(() => import('./LazyComponent'));

function App() {
  const preloadComponent = () => {
    // Preload the component
    import('./LazyComponent');
  };

  return (
    <div>
      <button onMouseEnter={preloadComponent}>
        Hover to preload
      </button>
      
      <Suspense fallback={<div>Loading...</div>}>
        <LazyComponent />
      </Suspense>
    </div>
  );
}
```

### Prefetching with Link
```jsx
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));

function App() {
  const preloadAbout = () => {
    import('./pages/About');
  };

  const preloadContact = () => {
    import('./pages/Contact');
  };

  return (
    <Router>
      <nav>
        <Link to="/" onMouseEnter={preloadAbout}>About</Link>
        <Link to="/contact" onMouseEnter={preloadContact}>Contact</Link>
      </nav>

      <Suspense fallback={<div>Loading...</div>}>
        <Routes>
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </Suspense>
    </Router>
  );
}
```

### Custom Preloading Hook
```jsx
import { useState, useCallback } from 'react';

function usePreload(importFn) {
  const [isPreloaded, setIsPreloaded] = useState(false);
  const [error, setError] = useState(null);

  const preload = useCallback(async () => {
    if (isPreloaded) return;
    
    try {
      await importFn();
      setIsPreloaded(true);
    } catch (err) {
      setError(err);
    }
  }, [importFn, isPreloaded]);

  return { preload, isPreloaded, error };
}

// Usage
function App() {
  const { preload, isPreloaded } = usePreload(() => import('./HeavyComponent'));

  return (
    <div>
      <button onMouseEnter={preload}>
        {isPreloaded ? 'Preloaded!' : 'Hover to preload'}
      </button>
    </div>
  );
}
```

## Error Boundaries with Code Splitting

Error boundaries are crucial when using code splitting to handle loading failures gracefully.

### Error Boundary for Lazy Components
```jsx
import React, { Component } from 'react';

class LazyErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Lazy component error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div>
          <h2>Something went wrong loading this component.</h2>
          <button onClick={() => this.setState({ hasError: false })}>
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Usage
import React, { Suspense, lazy } from 'react';

const LazyComponent = lazy(() => import('./LazyComponent'));

function App() {
  return (
    <LazyErrorBoundary>
      <Suspense fallback={<div>Loading...</div>}>
        <LazyComponent />
      </Suspense>
    </LazyErrorBoundary>
  );
}
```

### Retry Mechanism
```jsx
import React, { useState, useEffect } from 'react';

function RetryableLazyComponent({ importFn, maxRetries = 3 }) {
  const [Component, setComponent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const loadComponent = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const module = await importFn();
      setComponent(() => module.default);
    } catch (err) {
      setError(err);
      if (retryCount < maxRetries) {
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
        }, 1000 * (retryCount + 1)); // Exponential backoff
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComponent();
  }, [retryCount]);

  const handleRetry = () => {
    setRetryCount(0);
  };

  if (loading) {
    return <div>Loading... (Attempt {retryCount + 1})</div>;
  }

  if (error) {
    return (
      <div>
        <p>Failed to load component: {error.message}</p>
        {retryCount >= maxRetries ? (
          <button onClick={handleRetry}>Retry</button>
        ) : (
          <p>Retrying automatically...</p>
        )}
      </div>
    );
  }

  return Component ? <Component /> : null;
}

// Usage
function App() {
  return (
    <RetryableLazyComponent 
      importFn={() => import('./HeavyComponent')}
      maxRetries={3}
    />
  );
}
```

## Best Practices

### 1. Choose the Right Split Points
```jsx
// ✅ Good: Split by routes
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));

// ✅ Good: Split heavy components
const Chart = lazy(() => import('./Chart'));
const DataTable = lazy(() => import('./DataTable'));

// ❌ Bad: Don't split small components
const Button = lazy(() => import('./Button')); // Too small
const Icon = lazy(() => import('./Icon')); // Too small
```

### 2. Use Meaningful Chunk Names
```jsx
// ✅ Good: Descriptive chunk names
const Dashboard = lazy(() => 
  import(/* webpackChunkName: "dashboard" */ './pages/Dashboard')
);

const Analytics = lazy(() => 
  import(/* webpackChunkName: "analytics" */ './pages/Analytics')
);

// ❌ Bad: Default chunk names
const Dashboard = lazy(() => import('./pages/Dashboard'));
```

### 3. Implement Proper Loading States
```jsx
// ✅ Good: Meaningful loading states
function PageLoader() {
  return (
    <div className="page-loader">
      <div className="spinner"></div>
      <p>Loading page...</p>
    </div>
  );
}

// ❌ Bad: Generic loading
<div>Loading...</div>
```

### 4. Handle Loading Failures
```jsx
// ✅ Good: Error handling
function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
```

### 5. Optimize Bundle Size
```jsx
// ✅ Good: Tree shaking
import { useState, useEffect } from 'react'; // Only import what you need

// ❌ Bad: Import entire library
import * as React from 'react'; // Imports everything
```

## Real-world Examples

### E-commerce Application
```jsx
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Lazy load pages
const Home = lazy(() => import('./pages/Home'));
const ProductList = lazy(() => import('./pages/ProductList'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const UserProfile = lazy(() => import('./pages/UserProfile'));

// Lazy load heavy components
const ProductFilter = lazy(() => import('./components/ProductFilter'));
const ProductGallery = lazy(() => import('./components/ProductGallery'));

function App() {
  return (
    <Router>
      <Header />
      
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/profile" element={<UserProfile />} />
        </Routes>
      </Suspense>
      
      <Footer />
    </Router>
  );
}

function ProductDetail({ productId }) {
  const [showGallery, setShowGallery] = useState(false);

  return (
    <div>
      <h1>Product Details</h1>
      
      {showGallery && (
        <Suspense fallback={<div>Loading gallery...</div>}>
          <ProductGallery productId={productId} />
        </Suspense>
      )}
      
      <button onClick={() => setShowGallery(!showGallery)}>
        {showGallery ? 'Hide' : 'Show'} Gallery
      </button>
    </div>
  );
}
```

### Dashboard Application
```jsx
import React, { Suspense, lazy, useState } from 'react';

// Lazy load dashboard widgets
const SalesChart = lazy(() => import('./widgets/SalesChart'));
const UserTable = lazy(() => import('./widgets/UserTable'));
const Analytics = lazy(() => import('./widgets/Analytics'));
const Reports = lazy(() => import('./widgets/Reports'));

function Dashboard() {
  const [activeWidgets, setActiveWidgets] = useState(['sales']);

  const toggleWidget = (widgetName) => {
    setActiveWidgets(prev => 
      prev.includes(widgetName)
        ? prev.filter(w => w !== widgetName)
        : [...prev, widgetName]
    );
  };

  return (
    <div className="dashboard">
      <div className="widget-controls">
        <button onClick={() => toggleWidget('sales')}>Sales Chart</button>
        <button onClick={() => toggleWidget('users')}>User Table</button>
        <button onClick={() => toggleWidget('analytics')}>Analytics</button>
        <button onClick={() => toggleWidget('reports')}>Reports</button>
      </div>

      <div className="widgets">
        {activeWidgets.includes('sales') && (
          <Suspense fallback={<WidgetLoader />}>
            <SalesChart />
          </Suspense>
        )}
        
        {activeWidgets.includes('users') && (
          <Suspense fallback={<WidgetLoader />}>
            <UserTable />
          </Suspense>
        )}
        
        {activeWidgets.includes('analytics') && (
          <Suspense fallback={<WidgetLoader />}>
            <Analytics />
          </Suspense>
        )}
        
        {activeWidgets.includes('reports') && (
          <Suspense fallback={<WidgetLoader />}>
            <Reports />
          </Suspense>
        )}
      </div>
    </div>
  );
}

function WidgetLoader() {
  return (
    <div className="widget-loader">
      <div className="spinner"></div>
      <p>Loading widget...</p>
    </div>
  );
}
```

## Exercises

### Exercise 1: Basic Code Splitting
Create a simple application with multiple pages and implement route-based code splitting.

```jsx
// Your solution here
```

### Exercise 2: Component-based Splitting
Create a dashboard with multiple widgets that can be toggled on/off using component-based code splitting.

```jsx
// Your solution here
```

### Exercise 3: Dynamic Library Loading
Create a component that can dynamically load different chart libraries (Chart.js, D3.js) based on user selection.

```jsx
// Your solution here
```

### Exercise 4: Preloading Strategy
Implement a preloading strategy for an e-commerce application where product details are preloaded when users hover over product cards.

```jsx
// Your solution here
```

### Exercise 5: Error Handling
Create a robust error handling system for lazy-loaded components with retry mechanisms and fallback UI.

```jsx
// Your solution here
```

---

This module covers the essential aspects of code splitting in React. Understanding these techniques will help you build more performant applications by loading code only when needed. Remember to measure the impact of code splitting on your application's performance and user experience. 