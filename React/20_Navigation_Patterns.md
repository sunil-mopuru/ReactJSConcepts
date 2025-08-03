# Navigation Patterns

## Table of Contents

1. [Introduction to Navigation Patterns](#introduction-to-navigation-patterns)
2. [Basic Navigation Patterns](#basic-navigation-patterns)
3. [Advanced Navigation Patterns](#advanced-navigation-patterns)
4. [Navigation State Management](#navigation-state-management)
5. [Breadcrumb Navigation](#breadcrumb-navigation)
6. [Tab Navigation](#tab-navigation)
7. [Sidebar Navigation](#sidebar-navigation)
8. [Mobile Navigation](#mobile-navigation)
9. [Navigation Guards](#navigation-guards)
10. [URL Management](#url-management)
11. [Best Practices](#best-practices)
12. [Real-world Examples](#real-world-examples)
13. [Exercises](#exercises)

## Introduction to Navigation Patterns

Navigation patterns are essential for creating intuitive and user-friendly React applications. They help users understand where they are in the application and how to move between different sections.

### Why Navigation Patterns Matter

- **User Experience**: Clear navigation improves user satisfaction
- **Accessibility**: Proper navigation helps users with disabilities
- **SEO**: Good URL structure improves search engine optimization
- **Maintainability**: Consistent patterns make code easier to maintain
- **Scalability**: Well-designed navigation scales with application growth

### Common Navigation Types

- **Primary Navigation**: Main menu items
- **Secondary Navigation**: Sub-menu items
- **Breadcrumb Navigation**: Shows current location
- **Tab Navigation**: Organizes related content
- **Sidebar Navigation**: Collapsible menu
- **Mobile Navigation**: Responsive menu patterns

## Basic Navigation Patterns

### Simple Link Navigation

```jsx
import { Link } from "react-router-dom";

function Navigation() {
  return (
    <nav>
      <ul>
        <li>
          <Link to="/">Home</Link>
        </li>
        <li>
          <Link to="/about">About</Link>
        </li>
        <li>
          <Link to="/products">Products</Link>
        </li>
        <li>
          <Link to="/contact">Contact</Link>
        </li>
      </ul>
    </nav>
  );
}
```

### Active Link Pattern

```jsx
import { Link, useLocation } from "react-router-dom";

function Navigation() {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav>
      <ul>
        <li>
          <Link to="/" className={isActive("/") ? "active" : ""}>
            Home
          </Link>
        </li>
        <li>
          <Link to="/about" className={isActive("/about") ? "active" : ""}>
            About
          </Link>
        </li>
        <li>
          <Link
            to="/products"
            className={isActive("/products") ? "active" : ""}
          >
            Products
          </Link>
        </li>
        <li>
          <Link to="/contact" className={isActive("/contact") ? "active" : ""}>
            Contact
          </Link>
        </li>
      </ul>
    </nav>
  );
}
```

### Navigation with Icons

```jsx
import { Link, useLocation } from "react-router-dom";
import { HomeIcon, UserIcon, ShoppingBagIcon, EnvelopeIcon } from "./icons";

function Navigation() {
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Home", icon: HomeIcon },
    { path: "/about", label: "About", icon: UserIcon },
    { path: "/products", label: "Products", icon: ShoppingBagIcon },
    { path: "/contact", label: "Contact", icon: EnvelopeIcon },
  ];

  return (
    <nav>
      <ul>
        {navItems.map(({ path, label, icon: Icon }) => (
          <li key={path}>
            <Link
              to={path}
              className={location.pathname === path ? "active" : ""}
            >
              <Icon />
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

## Advanced Navigation Patterns

### Dropdown Navigation

```jsx
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

function DropdownNavigation() {
  const [openDropdown, setOpenDropdown] = useState(null);
  const location = useLocation();

  const navItems = [
    {
      label: "Products",
      path: "/products",
      dropdown: [
        { label: "Electronics", path: "/products/electronics" },
        { label: "Clothing", path: "/products/clothing" },
        { label: "Books", path: "/products/books" },
      ],
    },
    {
      label: "Services",
      path: "/services",
      dropdown: [
        { label: "Consulting", path: "/services/consulting" },
        { label: "Training", path: "/services/training" },
        { label: "Support", path: "/services/support" },
      ],
    },
    { label: "About", path: "/about" },
    { label: "Contact", path: "/contact" },
  ];

  const handleDropdownToggle = (index) => {
    setOpenDropdown(openDropdown === index ? null : index);
  };

  return (
    <nav>
      <ul>
        {navItems.map((item, index) => (
          <li
            key={item.path}
            onMouseEnter={() => item.dropdown && handleDropdownToggle(index)}
            onMouseLeave={() => item.dropdown && handleDropdownToggle(null)}
          >
            <Link
              to={item.path}
              className={location.pathname === item.path ? "active" : ""}
            >
              {item.label}
            </Link>

            {item.dropdown && openDropdown === index && (
              <ul className="dropdown">
                {item.dropdown.map((dropdownItem) => (
                  <li key={dropdownItem.path}>
                    <Link to={dropdownItem.path}>{dropdownItem.label}</Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

### Mega Menu Navigation

```jsx
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

function MegaMenuNavigation() {
  const [openMegaMenu, setOpenMegaMenu] = useState(null);
  const location = useLocation();

  const megaMenuItems = [
    {
      label: "Products",
      path: "/products",
      sections: [
        {
          title: "Electronics",
          items: [
            { label: "Smartphones", path: "/products/electronics/smartphones" },
            { label: "Laptops", path: "/products/electronics/laptops" },
            { label: "Tablets", path: "/products/electronics/tablets" },
          ],
        },
        {
          title: "Clothing",
          items: [
            { label: "Men", path: "/products/clothing/men" },
            { label: "Women", path: "/products/clothing/women" },
            { label: "Kids", path: "/products/clothing/kids" },
          ],
        },
        {
          title: "Home & Garden",
          items: [
            { label: "Furniture", path: "/products/home/furniture" },
            { label: "Kitchen", path: "/products/home/kitchen" },
            { label: "Garden", path: "/products/home/garden" },
          ],
        },
      ],
    },
    { label: "About", path: "/about" },
    { label: "Contact", path: "/contact" },
  ];

  return (
    <nav>
      <ul>
        {megaMenuItems.map((item, index) => (
          <li
            key={item.path}
            onMouseEnter={() => item.sections && setOpenMegaMenu(index)}
            onMouseLeave={() => setOpenMegaMenu(null)}
          >
            <Link
              to={item.path}
              className={location.pathname === item.path ? "active" : ""}
            >
              {item.label}
            </Link>

            {item.sections && openMegaMenu === index && (
              <div className="mega-menu">
                <div className="mega-menu-content">
                  {item.sections.map((section) => (
                    <div key={section.title} className="mega-menu-section">
                      <h3>{section.title}</h3>
                      <ul>
                        {section.items.map((sectionItem) => (
                          <li key={sectionItem.path}>
                            <Link to={sectionItem.path}>
                              {sectionItem.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

## Navigation State Management

### Navigation Context

```jsx
import { createContext, useContext, useState } from "react";

const NavigationContext = createContext();

export function NavigationProvider({ children }) {
  const [navigationState, setNavigationState] = useState({
    currentPath: "/",
    breadcrumbs: [],
    navigationHistory: [],
  });

  const updateNavigation = (path, breadcrumbs = []) => {
    setNavigationState((prev) => ({
      currentPath: path,
      breadcrumbs,
      navigationHistory: [...prev.navigationHistory, path].slice(-10), // Keep last 10
    }));
  };

  const goBack = () => {
    setNavigationState((prev) => {
      const newHistory = [...prev.navigationHistory];
      newHistory.pop(); // Remove current
      const previousPath = newHistory[newHistory.length - 1] || "/";

      return {
        currentPath: previousPath,
        breadcrumbs: [], // You might want to calculate this
        navigationHistory: newHistory,
      };
    });
  };

  return (
    <NavigationContext.Provider
      value={{
        ...navigationState,
        updateNavigation,
        goBack,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error("useNavigation must be used within NavigationProvider");
  }
  return context;
}
```

### Navigation with Redux

```jsx
import { createSlice } from "@reduxjs/toolkit";

const navigationSlice = createSlice({
  name: "navigation",
  initialState: {
    currentPath: "/",
    breadcrumbs: [],
    navigationHistory: [],
    sidebarOpen: false,
    mobileMenuOpen: false,
  },
  reducers: {
    setCurrentPath: (state, action) => {
      state.currentPath = action.payload;
      state.navigationHistory.push(action.payload);
      if (state.navigationHistory.length > 10) {
        state.navigationHistory.shift();
      }
    },
    setBreadcrumbs: (state, action) => {
      state.breadcrumbs = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    toggleMobileMenu: (state) => {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },
    goBack: (state) => {
      if (state.navigationHistory.length > 1) {
        state.navigationHistory.pop();
        state.currentPath =
          state.navigationHistory[state.navigationHistory.length - 1];
      }
    },
  },
});

export const {
  setCurrentPath,
  setBreadcrumbs,
  toggleSidebar,
  toggleMobileMenu,
  goBack,
} = navigationSlice.actions;

export default navigationSlice.reducer;
```

## Breadcrumb Navigation

### Basic Breadcrumbs

```jsx
import { Link, useLocation } from "react-router-dom";

function Breadcrumbs() {
  const location = useLocation();

  const generateBreadcrumbs = () => {
    const pathnames = location.pathname.split("/").filter((x) => x);
    const breadcrumbs = [{ name: "Home", path: "/" }];

    let currentPath = "";
    pathnames.forEach((name) => {
      currentPath += `/${name}`;
      breadcrumbs.push({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        path: currentPath,
      });
    });

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  return (
    <nav aria-label="Breadcrumb">
      <ol>
        {breadcrumbs.map((breadcrumb, index) => (
          <li key={breadcrumb.path}>
            {index === breadcrumbs.length - 1 ? (
              <span aria-current="page">{breadcrumb.name}</span>
            ) : (
              <>
                <Link to={breadcrumb.path}>{breadcrumb.name}</Link>
                <span aria-hidden="true"> / </span>
              </>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
```

### Advanced Breadcrumbs with Metadata

```jsx
import { Link, useLocation } from "react-router-dom";

function AdvancedBreadcrumbs() {
  const location = useLocation();

  // Define route metadata
  const routeMetadata = {
    "/": { name: "Home", icon: "🏠" },
    "/products": { name: "Products", icon: "📦" },
    "/products/electronics": { name: "Electronics", icon: "📱" },
    "/products/electronics/smartphones": { name: "Smartphones", icon: "📱" },
    "/about": { name: "About", icon: "ℹ️" },
    "/contact": { name: "Contact", icon: "📞" },
  };

  const generateBreadcrumbs = () => {
    const pathnames = location.pathname.split("/").filter((x) => x);
    const breadcrumbs = [{ name: "Home", path: "/", icon: "🏠" }];

    let currentPath = "";
    pathnames.forEach((name) => {
      currentPath += `/${name}`;
      const metadata = routeMetadata[currentPath];
      breadcrumbs.push({
        name: metadata?.name || name.charAt(0).toUpperCase() + name.slice(1),
        path: currentPath,
        icon: metadata?.icon || "📄",
      });
    });

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <ol>
        {breadcrumbs.map((breadcrumb, index) => (
          <li key={breadcrumb.path} className="breadcrumb-item">
            {index === breadcrumbs.length - 1 ? (
              <span aria-current="page" className="current">
                <span className="icon">{breadcrumb.icon}</span>
                {breadcrumb.name}
              </span>
            ) : (
              <>
                <Link to={breadcrumb.path} className="breadcrumb-link">
                  <span className="icon">{breadcrumb.icon}</span>
                  {breadcrumb.name}
                </Link>
                <span aria-hidden="true" className="separator">
                  {" "}
                  /{" "}
                </span>
              </>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
```

## Tab Navigation

### Basic Tab Navigation

```jsx
import { useState } from "react";

function TabNavigation() {
  const [activeTab, setActiveTab] = useState("overview");

  const tabs = [
    { id: "overview", label: "Overview", content: "Overview content" },
    { id: "details", label: "Details", content: "Details content" },
    { id: "reviews", label: "Reviews", content: "Reviews content" },
    {
      id: "specifications",
      label: "Specifications",
      content: "Specifications content",
    },
  ];

  return (
    <div className="tab-navigation">
      <div className="tab-list" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            className={`tab ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="tab-panels">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            role="tabpanel"
            id={`panel-${tab.id}`}
            aria-labelledby={`tab-${tab.id}`}
            className={`tab-panel ${activeTab === tab.id ? "active" : ""}`}
            hidden={activeTab !== tab.id}
          >
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  );
}
```

### URL-based Tab Navigation

```jsx
import { useSearchParams, useLocation } from "react-router-dom";

function URLTabNavigation() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const activeTab = searchParams.get("tab") || "overview";

  const tabs = [
    { id: "overview", label: "Overview", content: "Overview content" },
    { id: "details", label: "Details", content: "Details content" },
    { id: "reviews", label: "Reviews", content: "Reviews content" },
    {
      id: "specifications",
      label: "Specifications",
      content: "Specifications content",
    },
  ];

  const handleTabChange = (tabId) => {
    setSearchParams({ tab: tabId });
  };

  return (
    <div className="tab-navigation">
      <div className="tab-list" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            className={`tab ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => handleTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="tab-panels">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            role="tabpanel"
            id={`panel-${tab.id}`}
            aria-labelledby={`tab-${tab.id}`}
            className={`tab-panel ${activeTab === tab.id ? "active" : ""}`}
            hidden={activeTab !== tab.id}
          >
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Sidebar Navigation

### Collapsible Sidebar

```jsx
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

function SidebarNavigation() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Dashboard", icon: "📊" },
    { path: "/users", label: "Users", icon: "👥" },
    { path: "/products", label: "Products", icon: "📦" },
    { path: "/orders", label: "Orders", icon: "📋" },
    { path: "/analytics", label: "Analytics", icon: "📈" },
    { path: "/settings", label: "Settings", icon: "⚙️" },
  ];

  return (
    <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        <h2>{collapsed ? "A" : "Admin"}</h2>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="collapse-button"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? "→" : "←"}
        </button>
      </div>

      <nav className="sidebar-nav">
        <ul>
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`sidebar-link ${
                  location.pathname === item.path ? "active" : ""
                }`}
                title={collapsed ? item.label : ""}
              >
                <span className="icon">{item.icon}</span>
                {!collapsed && <span className="label">{item.label}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
```

### Multi-level Sidebar

```jsx
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

function MultiLevelSidebar() {
  const [expandedItems, setExpandedItems] = useState(new Set());
  const location = useLocation();

  const navItems = [
    {
      path: "/",
      label: "Dashboard",
      icon: "📊",
    },
    {
      label: "Users",
      icon: "👥",
      children: [
        { path: "/users/list", label: "User List" },
        { path: "/users/roles", label: "User Roles" },
        { path: "/users/permissions", label: "Permissions" },
      ],
    },
    {
      label: "Products",
      icon: "📦",
      children: [
        { path: "/products/list", label: "Product List" },
        { path: "/products/categories", label: "Categories" },
        { path: "/products/inventory", label: "Inventory" },
      ],
    },
    {
      path: "/settings",
      label: "Settings",
      icon: "⚙️",
    },
  ];

  const toggleExpanded = (label) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(label)) {
      newExpanded.delete(label);
    } else {
      newExpanded.add(label);
    }
    setExpandedItems(newExpanded);
  };

  const isActive = (item) => {
    if (item.path) {
      return location.pathname === item.path;
    }
    if (item.children) {
      return item.children.some((child) => location.pathname === child.path);
    }
    return false;
  };

  const renderNavItem = (item, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.has(item.label);
    const active = isActive(item);

    return (
      <li key={item.path || item.label} className={`nav-item level-${level}`}>
        {hasChildren ? (
          <button
            className={`nav-button ${active ? "active" : ""}`}
            onClick={() => toggleExpanded(item.label)}
            aria-expanded={isExpanded}
          >
            <span className="icon">{item.icon}</span>
            <span className="label">{item.label}</span>
            <span className="arrow">{isExpanded ? "▼" : "▶"}</span>
          </button>
        ) : (
          <Link to={item.path} className={`nav-link ${active ? "active" : ""}`}>
            <span className="icon">{item.icon}</span>
            <span className="label">{item.label}</span>
          </Link>
        )}

        {hasChildren && isExpanded && (
          <ul className="sub-nav">
            {item.children.map((child) => renderNavItem(child, level + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <div className="sidebar">
      <nav className="sidebar-nav">
        <ul>{navItems.map((item) => renderNavItem(item))}</ul>
      </nav>
    </div>
  );
}
```

## Mobile Navigation

### Hamburger Menu

```jsx
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

function MobileNavigation() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Home" },
    { path: "/about", label: "About" },
    { path: "/products", label: "Products" },
    { path: "/contact", label: "Contact" },
  ];

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <div className="mobile-navigation">
      <button
        className={`hamburger ${isOpen ? "open" : ""}`}
        onClick={toggleMenu}
        aria-label="Toggle navigation menu"
        aria-expanded={isOpen}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <nav className={`mobile-nav ${isOpen ? "open" : ""}`}>
        <ul>
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={location.pathname === item.path ? "active" : ""}
                onClick={closeMenu}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {isOpen && <div className="overlay" onClick={closeMenu}></div>}
    </div>
  );
}
```

### Bottom Tab Navigation

```jsx
import { Link, useLocation } from "react-router-dom";

function BottomTabNavigation() {
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Home", icon: "🏠" },
    { path: "/search", label: "Search", icon: "🔍" },
    { path: "/favorites", label: "Favorites", icon: "❤️" },
    { path: "/profile", label: "Profile", icon: "👤" },
  ];

  return (
    <nav className="bottom-tab-navigation">
      {navItems.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={`tab-item ${
            location.pathname === item.path ? "active" : ""
          }`}
        >
          <span className="icon">{item.icon}</span>
          <span className="label">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
```

## Navigation Guards

### Route Guards

```jsx
import { Navigate, useLocation } from "react-router-dom";

function ProtectedRoute({ children, isAuthenticated, requiredRole }) {
  const location = useLocation();

  if (!isAuthenticated) {
    // Redirect to login page with return URL
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && !hasRole(requiredRole)) {
    // Redirect to unauthorized page
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

function hasRole(requiredRole) {
  // Check if user has the required role
  const userRoles = getUserRoles(); // Get from context/store
  return userRoles.includes(requiredRole);
}

// Usage
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute
            isAuthenticated={isAuthenticated}
            requiredRole="admin"
          >
            <AdminPanel />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <UserProfile />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
```

### Navigation Interceptor

```jsx
import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

function NavigationInterceptor({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      // Check if user has unsaved changes
      if (hasUnsavedChanges()) {
        event.preventDefault();
        event.returnValue = "";
      }
    };

    const handlePopState = (event) => {
      // Check if user has unsaved changes before allowing navigation
      if (hasUnsavedChanges()) {
        const confirmed = window.confirm(
          "You have unsaved changes. Are you sure you want to leave?"
        );

        if (!confirmed) {
          // Prevent navigation
          window.history.pushState(null, "", location.pathname);
        }
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [location, navigate]);

  return children;
}

function hasUnsavedChanges() {
  // Check if there are unsaved changes in the form
  return false; // Implement your logic here
}
```

## URL Management

### URL Parameters

```jsx
import { useSearchParams, useNavigate } from "react-router-dom";

function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const page = parseInt(searchParams.get("page")) || 1;
  const category = searchParams.get("category") || "all";
  const sortBy = searchParams.get("sortBy") || "name";
  const search = searchParams.get("search") || "";

  const updateURL = (updates) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        newParams.set(key, value);
      } else {
        newParams.delete(key);
      }
    });
    setSearchParams(newParams);
  };

  const handlePageChange = (newPage) => {
    updateURL({ page: newPage.toString() });
  };

  const handleCategoryChange = (newCategory) => {
    updateURL({ category: newCategory, page: "1" });
  };

  const handleSortChange = (newSortBy) => {
    updateURL({ sortBy: newSortBy });
  };

  const handleSearch = (searchTerm) => {
    updateURL({ search: searchTerm, page: "1" });
  };

  return (
    <div>
      <div className="filters">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => handleCategoryChange(e.target.value)}
        >
          <option value="all">All Categories</option>
          <option value="electronics">Electronics</option>
          <option value="clothing">Clothing</option>
          <option value="books">Books</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => handleSortChange(e.target.value)}
        >
          <option value="name">Sort by Name</option>
          <option value="price">Sort by Price</option>
          <option value="date">Sort by Date</option>
        </select>
      </div>

      <div className="pagination">
        <button onClick={() => handlePageChange(page - 1)} disabled={page <= 1}>
          Previous
        </button>
        <span>Page {page}</span>
        <button onClick={() => handlePageChange(page + 1)}>Next</button>
      </div>
    </div>
  );
}
```

### URL State Synchronization

```jsx
import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

function URLStateSync() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Local state
  const [filters, setFilters] = useState({
    category: searchParams.get("category") || "all",
    priceRange: searchParams.get("priceRange") || "all",
    brand: searchParams.get("brand") || "all",
  });

  // Sync local state to URL
  useEffect(() => {
    const newParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== "all") {
        newParams.set(key, value);
      }
    });
    setSearchParams(newParams);
  }, [filters, setSearchParams]);

  // Sync URL to local state
  useEffect(() => {
    setFilters({
      category: searchParams.get("category") || "all",
      priceRange: searchParams.get("priceRange") || "all",
      brand: searchParams.get("brand") || "all",
    });
  }, [searchParams]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <div>
      <div className="filters">
        <select
          value={filters.category}
          onChange={(e) => updateFilter("category", e.target.value)}
        >
          <option value="all">All Categories</option>
          <option value="electronics">Electronics</option>
          <option value="clothing">Clothing</option>
        </select>

        <select
          value={filters.priceRange}
          onChange={(e) => updateFilter("priceRange", e.target.value)}
        >
          <option value="all">All Prices</option>
          <option value="0-50">$0 - $50</option>
          <option value="50-100">$50 - $100</option>
          <option value="100+">$100+</option>
        </select>

        <select
          value={filters.brand}
          onChange={(e) => updateFilter("brand", e.target.value)}
        >
          <option value="all">All Brands</option>
          <option value="apple">Apple</option>
          <option value="samsung">Samsung</option>
          <option value="sony">Sony</option>
        </select>
      </div>

      <div className="current-filters">
        <h3>Current Filters:</h3>
        <p>Category: {filters.category}</p>
        <p>Price Range: {filters.priceRange}</p>
        <p>Brand: {filters.brand}</p>
      </div>
    </div>
  );
}
```

## Best Practices

### 1. Accessibility

```jsx
// ✅ Good: Proper ARIA labels and roles
<nav aria-label="Main navigation">
  <ul role="menubar">
    <li role="none">
      <a role="menuitem" aria-current="page" href="/">
        Home
      </a>
    </li>
  </ul>
</nav>;

// ✅ Good: Keyboard navigation support
function KeyboardNavigation() {
  const handleKeyDown = (event) => {
    switch (event.key) {
      case "ArrowRight":
        // Navigate to next item
        break;
      case "ArrowLeft":
        // Navigate to previous item
        break;
      case "Enter":
      case " ":
        // Activate current item
        break;
    }
  };

  return <nav onKeyDown={handleKeyDown}>{/* Navigation items */}</nav>;
}
```

### 2. Performance

```jsx
// ✅ Good: Memoize navigation components
const Navigation = React.memo(function Navigation({ items }) {
  return (
    <nav>
      {items.map((item) => (
        <NavItem key={item.id} item={item} />
      ))}
    </nav>
  );
});

// ✅ Good: Lazy load navigation items
const LazyNavItem = React.lazy(() => import("./NavItem"));

function Navigation() {
  return (
    <nav>
      <Suspense fallback={<div>Loading...</div>}>
        <LazyNavItem />
      </Suspense>
    </nav>
  );
}
```

### 3. Responsive Design

```jsx
// ✅ Good: Responsive navigation
function ResponsiveNavigation() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  return <>{isMobile ? <MobileNavigation /> : <DesktopNavigation />}</>;
}
```

### 4. State Management

```jsx
// ✅ Good: Centralized navigation state
const useNavigationStore = create((set) => ({
  currentPath: "/",
  navigationHistory: [],
  breadcrumbs: [],

  setCurrentPath: (path) =>
    set((state) => ({
      currentPath: path,
      navigationHistory: [...state.navigationHistory, path].slice(-10),
    })),

  setBreadcrumbs: (breadcrumbs) => set({ breadcrumbs }),

  goBack: () =>
    set((state) => {
      const newHistory = [...state.navigationHistory];
      newHistory.pop();
      return {
        currentPath: newHistory[newHistory.length - 1] || "/",
        navigationHistory: newHistory,
      };
    }),
}));
```

## Real-world Examples

### E-commerce Navigation

```jsx
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

function EcommerceNavigation() {
  const [searchQuery, setSearchQuery] = useState("");
  const [cartItemCount, setCartItemCount] = useState(0);
  const location = useLocation();

  const categories = [
    { id: "electronics", name: "Electronics", icon: "📱" },
    { id: "clothing", name: "Clothing", icon: "👕" },
    { id: "home", name: "Home & Garden", icon: "🏠" },
    { id: "sports", name: "Sports", icon: "⚽" },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    // Navigate to search results
    navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <header className="ecommerce-header">
      <div className="header-top">
        <div className="logo">
          <Link to="/">MyStore</Link>
        </div>

        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <div className="header-actions">
          <Link to="/account" className="account-link">
            <span className="icon">👤</span>
            Account
          </Link>
          <Link to="/cart" className="cart-link">
            <span className="icon">🛒</span>
            Cart ({cartItemCount})
          </Link>
        </div>
      </div>

      <nav className="main-navigation">
        <ul>
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                to={`/category/${category.id}`}
                className={
                  location.pathname.includes(category.id) ? "active" : ""
                }
              >
                <span className="icon">{category.icon}</span>
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
```

### Admin Dashboard Navigation

```jsx
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

function AdminDashboardNavigation() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();

  const navigationItems = [
    {
      section: "Overview",
      items: [
        { path: "/dashboard", label: "Dashboard", icon: "📊" },
        { path: "/analytics", label: "Analytics", icon: "📈" },
      ],
    },
    {
      section: "Content",
      items: [
        { path: "/products", label: "Products", icon: "📦" },
        { path: "/categories", label: "Categories", icon: "🏷️" },
        { path: "/orders", label: "Orders", icon: "📋" },
      ],
    },
    {
      section: "Users",
      items: [
        { path: "/customers", label: "Customers", icon: "👥" },
        { path: "/staff", label: "Staff", icon: "👨‍💼" },
        { path: "/roles", label: "Roles", icon: "🔐" },
      ],
    },
    {
      section: "Settings",
      items: [
        { path: "/general", label: "General", icon: "⚙️" },
        { path: "/security", label: "Security", icon: "🔒" },
        { path: "/backup", label: "Backup", icon: "💾" },
      ],
    },
  ];

  return (
    <div className="admin-layout">
      <aside className={`sidebar ${sidebarCollapsed ? "collapsed" : ""}`}>
        <div className="sidebar-header">
          <h2>{sidebarCollapsed ? "A" : "Admin"}</h2>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="collapse-button"
          >
            {sidebarCollapsed ? "→" : "←"}
          </button>
        </div>

        <nav className="sidebar-nav">
          {navigationItems.map((section) => (
            <div key={section.section} className="nav-section">
              {!sidebarCollapsed && (
                <h3 className="section-title">{section.section}</h3>
              )}
              <ul>
                {section.items.map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={`nav-link ${
                        location.pathname === item.path ? "active" : ""
                      }`}
                      title={sidebarCollapsed ? item.label : ""}
                    >
                      <span className="icon">{item.icon}</span>
                      {!sidebarCollapsed && (
                        <span className="label">{item.label}</span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <main className="main-content">{/* Page content */}</main>
    </div>
  );
}
```

## Exercises

### Exercise 1: Basic Navigation

Create a simple navigation component with active state management and responsive design.

```jsx
// Your solution here
```

### Exercise 2: Breadcrumb Navigation

Implement a dynamic breadcrumb component that automatically generates breadcrumbs based on the current route.

```jsx
// Your solution here
```

### Exercise 3: Tab Navigation

Build a tab navigation component with URL synchronization and keyboard navigation support.

```jsx
// Your solution here
```

### Exercise 4: Sidebar Navigation

Create a collapsible sidebar navigation with multi-level menu support and state persistence.

```jsx
// Your solution here
```

### Exercise 5: Mobile Navigation

Implement a mobile-friendly navigation with hamburger menu, bottom tabs, and gesture support.

```jsx
// Your solution here
```

---

This module covers essential navigation patterns for React applications. Understanding these patterns will help you create intuitive and accessible navigation systems that enhance user experience and improve application usability. Remember to consider accessibility, performance, and responsive design when implementing navigation patterns.
