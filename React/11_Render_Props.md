# Render Props Pattern

## Table of Contents

1. [Introduction to Render Props](#introduction-to-render-props)
2. [What are Render Props?](#what-are-render-props)
3. [Basic Render Props Pattern](#basic-render-props-pattern)
4. [Common Render Props Patterns](#common-render-props-patterns)
5. [Render Props with State](#render-props-with-state)
6. [Render Props with Lifecycle](#render-props-with-lifecycle)
7. [Render Props vs HOCs](#render-props-vs-hocs)
8. [Render Props Best Practices](#render-props-best-practices)
9. [Real-world Examples](#real-world-examples)
10. [Exercises](#exercises)

## Introduction to Render Props

Render Props is a pattern in React where a component receives a function as a prop and calls that function to render something. This pattern allows for sharing code between components using a prop whose value is a function.

### Key Characteristics

- **Function as Prop**: A component receives a function as a prop
- **Dynamic Rendering**: The function is called to determine what to render
- **Logic Sharing**: Share logic between components without inheritance
- **Flexibility**: Components can render anything based on the provided function
- **Composability**: Multiple render props can be combined

### Benefits of Render Props

- **Code reuse**: Share logic across multiple components
- **Flexibility**: Components can render anything based on the function
- **Explicit data flow**: Clear data flow from provider to consumer
- **Testability**: Easy to test logic independently
- **No prop drilling**: Avoid passing props through multiple levels

## What are Render Props?

### Basic Definition

A Render Prop is a prop that receives a function which returns JSX. The component with the render prop calls this function and renders the result.

### Simple Example

```jsx
// Component with render prop
function Greeting({ render }) {
  const message = "Hello from Render Props!";
  return render(message);
}

// Usage
function App() {
  return (
    <Greeting
      render={(message) => (
        <div>
          <h1>{message}</h1>
          <p>This is rendered by the render prop function</p>
        </div>
      )}
    />
  );
}
```

### Alternative Prop Names

```jsx
// Using 'children' as render prop
function Greeting({ children }) {
  const message = "Hello from Render Props!";
  return children(message);
}

// Usage
function App() {
  return (
    <Greeting>
      {(message) => (
        <div>
          <h1>{message}</h1>
          <p>This is rendered by the children function</p>
        </div>
      )}
    </Greeting>
  );
}

// Using 'render' prop
function Greeting({ render }) {
  const message = "Hello from Render Props!";
  return render(message);
}

// Using 'component' prop
function Greeting({ component: Component }) {
  const message = "Hello from Render Props!";
  return <Component message={message} />;
}
```

## Basic Render Props Pattern

### Simple Data Provider

```jsx
function DataProvider({ render }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  return render({ data, loading });
}

// Usage
function App() {
  return (
    <DataProvider
      render={({ data, loading }) => {
        if (loading) return <div>Loading...</div>;
        if (!data) return <div>No data</div>;

        return (
          <div>
            <h1>Data: {data.title}</h1>
            <p>{data.description}</p>
          </div>
        );
      }}
    />
  );
}
```

### Counter with Render Props

```jsx
function Counter({ render }) {
  const [count, setCount] = useState(0);

  const increment = () => setCount(count + 1);
  const decrement = () => setCount(count - 1);
  const reset = () => setCount(0);

  return render({
    count,
    increment,
    decrement,
    reset,
  });
}

// Usage
function App() {
  return (
    <Counter
      render={({ count, increment, decrement, reset }) => (
        <div>
          <h2>Count: {count}</h2>
          <button onClick={increment}>+</button>
          <button onClick={decrement}>-</button>
          <button onClick={reset}>Reset</button>
        </div>
      )}
    />
  );
}
```

### Mouse Position Tracker

```jsx
function MouseTracker({ render }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event) => {
      setPosition({
        x: event.clientX,
        y: event.clientY,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return render(position);
}

// Usage
function App() {
  return (
    <MouseTracker
      render={({ x, y }) => (
        <div>
          <h2>Mouse Position</h2>
          <p>
            X: {x}, Y: {y}
          </p>
        </div>
      )}
    />
  );
}
```

## Common Render Props Patterns

### 1. Data Fetching Pattern

```jsx
function DataFetcher({ url, render }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(url);
        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [url]);

  return render({ data, loading, error });
}

// Usage
function UserProfile({ userId }) {
  return (
    <DataFetcher
      url={`/api/users/${userId}`}
      render={({ data, loading, error }) => {
        if (loading) return <div>Loading...</div>;
        if (error) return <div>Error: {error}</div>;
        if (!data) return <div>No user found</div>;

        return (
          <div>
            <h2>{data.name}</h2>
            <p>Email: {data.email}</p>
          </div>
        );
      }}
    />
  );
}
```

### 2. Form State Pattern

```jsx
function FormState({ initialValues = {}, render }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const setFieldError = (name, error) => {
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const reset = () => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  };

  return render({
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    setFieldError,
    reset,
  });
}

// Usage
function LoginForm() {
  return (
    <FormState
      initialValues={{ email: "", password: "" }}
      render={({
        values,
        errors,
        touched,
        handleChange,
        handleBlur,
        reset,
      }) => (
        <form>
          <div>
            <input
              type="email"
              value={values.email}
              onChange={(e) => handleChange("email", e.target.value)}
              onBlur={() => handleBlur("email")}
              placeholder="Email"
            />
            {touched.email && errors.email && (
              <span style={{ color: "red" }}>{errors.email}</span>
            )}
          </div>
          <div>
            <input
              type="password"
              value={values.password}
              onChange={(e) => handleChange("password", e.target.value)}
              onBlur={() => handleBlur("password")}
              placeholder="Password"
            />
            {touched.password && errors.password && (
              <span style={{ color: "red" }}>{errors.password}</span>
            )}
          </div>
          <button type="submit">Login</button>
          <button type="button" onClick={reset}>
            Reset
          </button>
        </form>
      )}
    />
  );
}
```

### 3. Toggle Pattern

```jsx
function Toggle({ render }) {
  const [isOn, setIsOn] = useState(false);

  const toggle = () => setIsOn(!isOn);
  const setOn = () => setIsOn(true);
  const setOff = () => setIsOn(false);

  return render({
    isOn,
    toggle,
    setOn,
    setOff,
  });
}

// Usage
function App() {
  return (
    <Toggle
      render={({ isOn, toggle, setOn, setOff }) => (
        <div>
          <h2>Toggle State: {isOn ? "ON" : "OFF"}</h2>
          <button onClick={toggle}>Toggle</button>
          <button onClick={setOn}>Turn On</button>
          <button onClick={setOff}>Turn Off</button>
        </div>
      )}
    />
  );
}
```

## Render Props with State

### Complex State Management

```jsx
function ShoppingCart({ render }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  const addItem = (item) => {
    setItems((prev) => [...prev, item]);
    setTotal((prev) => prev + item.price);
  };

  const removeItem = (itemId) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === itemId);
      setTotal((current) => current - item.price);
      return prev.filter((i) => i.id !== itemId);
    });
  };

  const clearCart = () => {
    setItems([]);
    setTotal(0);
  };

  return render({
    items,
    total,
    addItem,
    removeItem,
    clearCart,
    itemCount: items.length,
  });
}

// Usage
function CartDisplay() {
  return (
    <ShoppingCart
      render={({ items, total, addItem, removeItem, clearCart, itemCount }) => (
        <div>
          <h2>Shopping Cart ({itemCount} items)</h2>
          <p>Total: ${total.toFixed(2)}</p>

          {items.map((item) => (
            <div key={item.id}>
              <span>
                {item.name} - ${item.price}
              </span>
              <button onClick={() => removeItem(item.id)}>Remove</button>
            </div>
          ))}

          <button onClick={clearCart}>Clear Cart</button>

          <button
            onClick={() =>
              addItem({ id: Date.now(), name: "New Item", price: 10 })
            }
          >
            Add Item
          </button>
        </div>
      )}
    />
  );
}
```

### Local Storage State

```jsx
function LocalStorageState({ key, initialValue, render }) {
  const [value, setValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setStoredValue = (newValue) => {
    try {
      const valueToStore =
        newValue instanceof Function ? newValue(value) : newValue;
      setValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return render({
    value,
    setValue: setStoredValue,
  });
}

// Usage
function ThemeToggle() {
  return (
    <LocalStorageState
      key="theme"
      initialValue="light"
      render={({ value, setValue }) => (
        <div>
          <h2>Current Theme: {value}</h2>
          <button
            onClick={() => setValue(value === "light" ? "dark" : "light")}
          >
            Toggle Theme
          </button>
        </div>
      )}
    />
  );
}
```

## Render Props with Lifecycle

### Authentication with Lifecycle

```jsx
function AuthProvider({ render }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");

      if (!token) {
        setUser(null);
        return;
      }

      const userData = await validateToken(token);
      setUser(userData);
    } catch (err) {
      setError(err.message);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      setLoading(true);
      setError(null);

      const response = await loginAPI(credentials);
      const { token, user: userData } = response;

      localStorage.setItem("authToken", token);
      setUser(userData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    setUser(null);
  };

  return render({
    user,
    loading,
    error,
    login,
    logout,
    isAuthenticated: !!user,
  });
}

// Usage
function App() {
  return (
    <AuthProvider
      render={({ user, loading, error, login, logout, isAuthenticated }) => {
        if (loading) {
          return <div>Loading...</div>;
        }

        if (!isAuthenticated) {
          return <LoginForm onLogin={login} error={error} />;
        }

        return (
          <div>
            <h1>Welcome, {user.name}!</h1>
            <button onClick={logout}>Logout</button>
            <UserDashboard user={user} />
          </div>
        );
      }}
    />
  );
}
```

### Data Fetching with Lifecycle

```jsx
function DataFetcher({ url, options = {}, render }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refetchCount, setRefetchCount] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(url, options);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [url, options]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = () => {
    setRefetchCount((prev) => prev + 1);
    fetchData();
  };

  return render({
    data,
    loading,
    error,
    refetch,
    refetchCount,
  });
}

// Usage
function UserList() {
  return (
    <DataFetcher
      url="/api/users"
      render={({ data, loading, error, refetch }) => {
        if (loading) return <div>Loading users...</div>;
        if (error) return <div>Error: {error}</div>;
        if (!data) return <div>No users found</div>;

        return (
          <div>
            <h2>Users</h2>
            <button onClick={refetch}>Refresh</button>
            <ul>
              {data.map((user) => (
                <li key={user.id}>{user.name}</li>
              ))}
            </ul>
          </div>
        );
      }}
    />
  );
}
```

## Render Props vs HOCs

### Comparison

```jsx
// Render Props Pattern
function MouseTracker({ render }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return render(position);
}

// Usage
<MouseTracker
  render={({ x, y }) => (
    <p>
      Mouse at ({x}, {y})
    </p>
  )}
/>;

// HOC Pattern
function withMousePosition(WrappedComponent) {
  return class extends React.Component {
    state = { x: 0, y: 0 };

    componentDidMount() {
      window.addEventListener("mousemove", this.handleMouseMove);
    }

    componentWillUnmount() {
      window.removeEventListener("mousemove", this.handleMouseMove);
    }

    handleMouseMove = (e) => {
      this.setState({ x: e.clientX, y: e.clientY });
    };

    render() {
      return <WrappedComponent {...this.props} {...this.state} />;
    }
  };
}

// Usage
const EnhancedComponent = withMousePosition(MyComponent);
<EnhancedComponent />;
```

### When to Use Each

```jsx
// Use Render Props when:
// 1. You need flexibility in rendering
// 2. You want to avoid prop drilling
// 3. You need to share logic between different component types
// 4. You want explicit data flow

// Use HOCs when:
// 1. You need to add props to components
// 2. You want to wrap components with additional UI
// 3. You're working with class components
// 4. You need to handle component lifecycle
```

## Render Props Best Practices

### 1. Use Meaningful Prop Names

```jsx
// ✅ Good - Clear prop name
function DataProvider({ render }) {
  // ...
  return render({ data, loading, error });
}

// ❌ Bad - Unclear prop name
function DataProvider({ children }) {
  // ...
  return children({ data, loading, error });
}
```

### 2. Provide Default Values

```jsx
function Toggle({ render, initialValue = false }) {
  const [isOn, setIsOn] = useState(initialValue);

  const toggle = () => setIsOn(!isOn);

  return render({
    isOn,
    toggle,
    setOn: () => setIsOn(true),
    setOff: () => setIsOn(false),
  });
}
```

### 3. Handle Edge Cases

```jsx
function DataFetcher({ url, render }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) {
      setError("URL is required");
      setLoading(false);
      return;
    }

    fetchData();
  }, [url]);

  // ... rest of implementation
}
```

### 4. Memoize Render Functions

```jsx
function App() {
  const renderUser = useCallback(({ data, loading, error }) => {
    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;
    if (!data) return <div>No user found</div>;

    return (
      <div>
        <h2>{data.name}</h2>
        <p>Email: {data.email}</p>
      </div>
    );
  }, []);

  return <DataFetcher url="/api/user/1" render={renderUser} />;
}
```

## Real-world Examples

### 1. Modal with Render Props

```jsx
function Modal({ isOpen, onClose, render }) {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {render({ onClose })}
      </div>
    </div>
  );
}

// Usage
function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setIsModalOpen(true)}>Open Modal</button>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        render={({ onClose }) => (
          <div>
            <h2>Modal Title</h2>
            <p>This is modal content</p>
            <button onClick={onClose}>Close</button>
          </div>
        )}
      />
    </div>
  );
}
```

### 2. Infinite Scroll with Render Props

```jsx
function InfiniteScroll({ render, fetchData, hasMore = true }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    try {
      const newItems = await fetchData(page);
      setItems((prev) => [...prev, ...newItems]);
      setPage((prev) => prev + 1);
    } catch (error) {
      console.error("Failed to load more items:", error);
    } finally {
      setLoading(false);
    }
  }, [fetchData, page, loading, hasMore]);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >=
        document.body.offsetHeight - 1000
      ) {
        loadMore();
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loadMore]);

  return render({
    items,
    loading,
    hasMore,
    loadMore,
  });
}

// Usage
function PostList() {
  const fetchPosts = async (page) => {
    const response = await fetch(`/api/posts?page=${page}`);
    return response.json();
  };

  return (
    <InfiniteScroll
      fetchData={fetchPosts}
      hasMore={true}
      render={({ items, loading, hasMore }) => (
        <div>
          {items.map((post) => (
            <div key={post.id}>
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
            </div>
          ))}
          {loading && <div>Loading more posts...</div>}
          {!hasMore && <div>No more posts to load</div>}
        </div>
      )}
    />
  );
}
```

### 3. Theme Provider with Render Props

```jsx
function ThemeProvider({ render }) {
  const [theme, setTheme] = useState("light");
  const [systemPreference, setSystemPreference] = useState("light");

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemPreference(mediaQuery.matches ? "dark" : "light");

    const handleChange = (e) => {
      setSystemPreference(e.matches ? "dark" : "light");
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const setThemeToSystem = () => {
    setTheme(systemPreference);
  };

  const currentTheme = theme === "system" ? systemPreference : theme;

  return render({
    theme: currentTheme,
    setTheme,
    toggleTheme,
    setThemeToSystem,
    systemPreference,
  });
}

// Usage
function App() {
  return (
    <ThemeProvider
      render={({ theme, toggleTheme, setThemeToSystem }) => (
        <div className={`app ${theme}`}>
          <header>
            <h1>My App</h1>
            <button onClick={toggleTheme}>
              Toggle Theme (Current: {theme})
            </button>
            <button onClick={setThemeToSystem}>Use System Preference</button>
          </header>
          <main>
            <p>This app supports {theme} theme!</p>
          </main>
        </div>
      )}
    />
  );
}
```

## Exercises

### Exercise 1: Basic Render Props

Create a render props component that:

- Manages a simple counter state
- Provides increment, decrement, and reset functions
- Renders whatever the render prop function returns

### Exercise 2: Data Fetching with Render Props

Create a render props component that:

- Fetches data from a provided URL
- Handles loading, error, and success states
- Provides refetch functionality
- Renders the data using the render prop function

### Exercise 3: Form State with Render Props

Create a render props component that:

- Manages form state (values, errors, touched)
- Provides validation functions
- Handles form submission
- Supports custom validation rules

### Exercise 4: Local Storage with Render Props

Create a render props component that:

- Manages state in localStorage
- Provides get and set functions
- Handles JSON serialization/deserialization
- Supports default values

### Exercise 5: Authentication with Render Props

Create a render props component that:

- Manages authentication state
- Provides login and logout functions
- Handles token storage
- Supports role-based access control

## Summary

Render Props is a powerful pattern for sharing logic between components in React. It provides flexibility and explicit data flow while avoiding prop drilling.

Key takeaways:

- Render props use functions as props to share logic
- They provide flexibility in rendering and data flow
- Use them when you need to share logic between different component types
- Consider HOCs as an alternative for simpler use cases
- Follow best practices for maintainability and performance
- Memoize render functions to prevent unnecessary re-renders

In the next module, we'll explore React Performance optimization techniques.
