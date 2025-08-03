# React Hooks Introduction - Modern State Management

## Table of Contents
1. [What are Hooks?](#what-are-hooks)
2. [Rules of Hooks](#rules-of-hooks)
3. [useState Hook](#usestate-hook)
4. [useEffect Hook](#useeffect-hook)
5. [useContext Hook](#usecontext-hook)
6. [Custom Hooks](#custom-hooks)
7. [Hook Dependencies](#hook-dependencies)
8. [Common Hook Patterns](#common-hook-patterns)
9. [Best Practices](#best-practices)
10. [Common Mistakes](#common-mistakes)

## What are Hooks?

Hooks are functions that allow you to "hook into" React state and lifecycle features from function components. They were introduced in React 16.8 to allow you to use state and other React features without writing class components.

### Why Hooks?

- **Simpler Logic**: Easier to understand and test
- **Reusable State Logic**: Share stateful logic between components
- **No Classes**: Avoid the complexity of `this` binding
- **Better Performance**: More predictable behavior

## Rules of Hooks

### 1. **Only Call Hooks at the Top Level**
```jsx
// ❌ Bad - Don't call hooks inside loops, conditions, or nested functions
function BadComponent({ condition }) {
  if (condition) {
    const [state, setState] = useState(false); // This is wrong!
  }
  
  for (let i = 0; i < 10; i++) {
    useEffect(() => {}); // This is wrong!
  }
  
  function nestedFunction() {
    const [state, setState] = useState(false); // This is wrong!
  }
}

// ✅ Good - Call hooks at the top level
function GoodComponent({ condition }) {
  const [state, setState] = useState(false);
  
  useEffect(() => {
    if (condition) {
      // Handle condition
    }
  }, [condition]);
}
```

### 2. **Only Call Hooks from React Functions**
```jsx
// ❌ Bad - Don't call hooks from regular JavaScript functions
function regularFunction() {
  const [state, setState] = useState(false); // This is wrong!
}

// ✅ Good - Call hooks from React function components or custom hooks
function ReactComponent() {
  const [state, setState] = useState(false); // This is correct!
}

function useCustomHook() {
  const [state, setState] = useState(false); // This is correct!
}
```

## useState Hook

The `useState` hook allows you to add state to functional components.

### Basic Usage

```jsx
import React, { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
      <button onClick={() => setCount(count - 1)}>
        Decrement
      </button>
      <button onClick={() => setCount(0)}>
        Reset
      </button>
    </div>
  );
}
```

### Multiple State Variables

```jsx
function UserForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState(18);
  const [isSubscribed, setIsSubscribed] = useState(false);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log({ name, email, age, isSubscribed });
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Name:</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      
      <div>
        <label>Email:</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      
      <div>
        <label>Age:</label>
        <input
          type="number"
          value={age}
          onChange={(e) => setAge(parseInt(e.target.value))}
        />
      </div>
      
      <div>
        <label>
          <input
            type="checkbox"
            checked={isSubscribed}
            onChange={(e) => setIsSubscribed(e.target.checked)}
          />
          Subscribe to newsletter
        </label>
      </div>
      
      <button type="submit">Submit</button>
    </form>
  );
}
```

### Object State

```jsx
function UserProfile() {
  const [user, setUser] = useState({
    name: '',
    email: '',
    age: 18,
    preferences: {
      theme: 'light',
      notifications: true
    }
  });
  
  const updateUser = (field, value) => {
    setUser(prevUser => ({
      ...prevUser,
      [field]: value
    }));
  };
  
  const updatePreference = (preference, value) => {
    setUser(prevUser => ({
      ...prevUser,
      preferences: {
        ...prevUser.preferences,
        [preference]: value
      }
    }));
  };
  
  return (
    <div>
      <h2>User Profile</h2>
      
      <div>
        <label>Name:</label>
        <input
          type="text"
          value={user.name}
          onChange={(e) => updateUser('name', e.target.value)}
        />
      </div>
      
      <div>
        <label>Email:</label>
        <input
          type="email"
          value={user.email}
          onChange={(e) => updateUser('email', e.target.value)}
        />
      </div>
      
      <div>
        <label>Age:</label>
        <input
          type="number"
          value={user.age}
          onChange={(e) => updateUser('age', parseInt(e.target.value))}
        />
      </div>
      
      <div>
        <label>Theme:</label>
        <select
          value={user.preferences.theme}
          onChange={(e) => updatePreference('theme', e.target.value)}
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>
      
      <div>
        <label>
          <input
            type="checkbox"
            checked={user.preferences.notifications}
            onChange={(e) => updatePreference('notifications', e.target.checked)}
          />
          Enable notifications
        </label>
      </div>
      
      <pre>{JSON.stringify(user, null, 2)}</pre>
    </div>
  );
}
```

### Array State

```jsx
function TodoList() {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn React', completed: false },
    { id: 2, text: 'Build a project', completed: false },
    { id: 3, text: 'Deploy to production', completed: false }
  ]);
  const [newTodo, setNewTodo] = useState('');
  
  const addTodo = () => {
    if (newTodo.trim()) {
      const todo = {
        id: Date.now(),
        text: newTodo,
        completed: false
      };
      setTodos(prevTodos => [...prevTodos, todo]);
      setNewTodo('');
    }
  };
  
  const toggleTodo = (id) => {
    setTodos(prevTodos =>
      prevTodos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };
  
  const deleteTodo = (id) => {
    setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));
  };
  
  const updateTodo = (id, newText) => {
    setTodos(prevTodos =>
      prevTodos.map(todo =>
        todo.id === id ? { ...todo, text: newText } : todo
      )
    );
  };
  
  return (
    <div>
      <h2>Todo List</h2>
      
      <div>
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addTodo()}
          placeholder="Add a new todo..."
        />
        <button onClick={addTodo}>Add Todo</button>
      </div>
      
      <ul>
        {todos.map(todo => (
          <li key={todo.id}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
            />
            <span style={{ 
              textDecoration: todo.completed ? 'line-through' : 'none' 
            }}>
              {todo.text}
            </span>
            <button onClick={() => deleteTodo(todo.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

## useEffect Hook

The `useEffect` hook lets you perform side effects in function components.

### Basic Usage

```jsx
import React, { useState, useEffect } from 'react';

function ExampleComponent() {
  const [count, setCount] = useState(0);
  
  // Runs after every render
  useEffect(() => {
    document.title = `Count: ${count}`;
  });
  
  // Runs only when count changes
  useEffect(() => {
    console.log(`Count changed to: ${count}`);
  }, [count]);
  
  // Runs only once (on mount)
  useEffect(() => {
    console.log('Component mounted');
  }, []);
  
  // Cleanup function
  useEffect(() => {
    const timer = setInterval(() => {
      setCount(c => c + 1);
    }, 1000);
    
    // Cleanup function runs before the effect runs again or on unmount
    return () => clearInterval(timer);
  }, []);
  
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  );
}
```

### Data Fetching

```jsx
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/users/${userId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch user');
        }
        
        const userData = await response.json();
        setUser(userData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchUser();
  }, [userId]); // Re-run when userId changes
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!user) return <div>No user found</div>;
  
  return (
    <div>
      <h2>{user.name}</h2>
      <p>Email: {user.email}</p>
      <p>Role: {user.role}</p>
    </div>
  );
}
```

### Event Listeners

```jsx
function WindowSizeTracker() {
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight
  });
  
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };
    
    window.addEventListener('resize', handleResize);
    
    // Cleanup: remove event listener
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []); // Empty dependency array - only run on mount
  
  return (
    <div>
      <h3>Window Size</h3>
      <p>Width: {windowSize.width}px</p>
      <p>Height: {windowSize.height}px</p>
    </div>
  );
}
```

### Multiple Effects

```jsx
function ComplexComponent({ userId }) {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // Effect for fetching user data
  useEffect(() => {
    const fetchUser = async () => {
      const response = await fetch(`/api/users/${userId}`);
      const userData = await response.json();
      setUser(userData);
    };
    
    fetchUser();
  }, [userId]);
  
  // Effect for fetching user posts
  useEffect(() => {
    if (!user) return; // Don't fetch if no user
    
    const fetchPosts = async () => {
      const response = await fetch(`/api/users/${userId}/posts`);
      const postsData = await response.json();
      setPosts(postsData);
    };
    
    fetchPosts();
  }, [user, userId]);
  
  // Effect for online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  
  return (
    <div>
      <div className={`status ${isOnline ? 'online' : 'offline'}`}>
        {isOnline ? 'Online' : 'Offline'}
      </div>
      
      {user && (
        <div>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          
          <h3>Posts ({posts.length})</h3>
          <ul>
            {posts.map(post => (
              <li key={post.id}>{post.title}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
```

## useContext Hook

The `useContext` hook allows you to consume React context without nesting.

### Creating Context

```jsx
import React, { createContext, useContext, useState } from 'react';

// Create context
const ThemeContext = createContext();
const UserContext = createContext();

// Custom hooks for using context
function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
```

### Context Providers

```jsx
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
  
  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user
  };
  
  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}
```

### Using Context

```jsx
function App() {
  return (
    <ThemeProvider>
      <UserProvider>
        <MainApp />
      </UserProvider>
    </ThemeProvider>
  );
}

function MainApp() {
  const { theme, toggleTheme, colors } = useTheme();
  const { user, isAuthenticated, login, logout } = useUser();
  
  return (
    <div style={{ 
      backgroundColor: colors.background, 
      color: colors.text,
      minHeight: '100vh',
      padding: '20px'
    }}>
      <header>
        <h1>My App</h1>
        <button onClick={toggleTheme}>
          Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
        </button>
        
        {isAuthenticated ? (
          <div>
            <span>Welcome, {user.name}!</span>
            <button onClick={logout}>Logout</button>
          </div>
        ) : (
          <button onClick={() => login({ email: 'test@example.com', password: 'password' })}>
            Login
          </button>
        )}
      </header>
      
      <main>
        {isAuthenticated ? <Dashboard /> : <LoginForm />}
      </main>
    </div>
  );
}

function Dashboard() {
  const { user } = useUser();
  const { colors } = useTheme();
  
  return (
    <div>
      <h2>Dashboard</h2>
      <p>Welcome to your dashboard, {user.name}!</p>
      <div style={{ backgroundColor: colors.background }}>
        <h3>Your Stats</h3>
        <p>Posts: {user.posts || 0}</p>
        <p>Followers: {user.followers || 0}</p>
      </div>
    </div>
  );
}

function LoginForm() {
  const { login, loading } = useUser();
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  
  const handleSubmit = (e) => {
    e.preventDefault();
    login(credentials);
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <h2>Login</h2>
      <div>
        <label>Email:</label>
        <input
          type="email"
          value={credentials.email}
          onChange={(e) => setCredentials(prev => ({ ...prev, email: e.target.value }))}
        />
      </div>
      <div>
        <label>Password:</label>
        <input
          type="password"
          value={credentials.password}
          onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
        />
      </div>
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}
```

## Custom Hooks

Custom hooks allow you to extract component logic into reusable functions.

### Basic Custom Hook

```jsx
function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue);
  
  const increment = () => setCount(prev => prev + 1);
  const decrement = () => setCount(prev => prev - 1);
  const reset = () => setCount(initialValue);
  const setValue = (value) => setCount(value);
  
  return {
    count,
    increment,
    decrement,
    reset,
    setValue
  };
}

// Usage
function CounterComponent() {
  const { count, increment, decrement, reset } = useCounter(10);
  
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}
```

### Data Fetching Hook

```jsx
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(url);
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
    };
    
    fetchData();
  }, [url]);
  
  return { data, loading, error };
}

// Usage
function UserList() {
  const { data: users, loading, error } = useFetch('/api/users');
  
  if (loading) return <div>Loading users...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <ul>
      {users?.map(user => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

### Local Storage Hook

```jsx
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });
  
  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };
  
  return [storedValue, setValue];
}

// Usage
function ThemeToggle() {
  const [theme, setTheme] = useLocalStorage('theme', 'light');
  
  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };
  
  return (
    <button onClick={toggleTheme}>
      Current theme: {theme}
    </button>
  );
}
```

### Form Hook

```jsx
function useForm(initialValues = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  
  const handleChange = (name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };
  
  const handleBlur = (name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
  };
  
  const reset = () => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  };
  
  const setFieldError = (name, error) => {
    setErrors(prev => ({ ...prev, [name]: error }));
  };
  
  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    reset,
    setFieldError,
    setValues
  };
}

// Usage
function ContactForm() {
  const { values, errors, touched, handleChange, handleBlur, reset } = useForm({
    name: '',
    email: '',
    message: ''
  });
  
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted:', values);
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Name:</label>
        <input
          type="text"
          value={values.name}
          onChange={(e) => handleChange('name', e.target.value)}
          onBlur={() => handleBlur('name')}
        />
        {touched.name && errors.name && <span className="error">{errors.name}</span>}
      </div>
      
      <div>
        <label>Email:</label>
        <input
          type="email"
          value={values.email}
          onChange={(e) => handleChange('email', e.target.value)}
          onBlur={() => handleBlur('email')}
        />
        {touched.email && errors.email && <span className="error">{errors.email}</span>}
      </div>
      
      <div>
        <label>Message:</label>
        <textarea
          value={values.message}
          onChange={(e) => handleChange('message', e.target.value)}
          onBlur={() => handleBlur('message')}
        />
        {touched.message && errors.message && <span className="error">{errors.message}</span>}
      </div>
      
      <button type="submit">Submit</button>
      <button type="button" onClick={reset}>Reset</button>
    </form>
  );
}
```

## Hook Dependencies

Understanding dependencies is crucial for proper hook usage.

### Dependency Array Examples

```jsx
function DependencyExamples() {
  const [count, setCount] = useState(0);
  const [name, setName] = useState('');
  
  // No dependency array - runs after every render
  useEffect(() => {
    console.log('Effect runs after every render');
  });
  
  // Empty dependency array - runs only on mount
  useEffect(() => {
    console.log('Effect runs only on mount');
  }, []);
  
  // With dependencies - runs when count or name changes
  useEffect(() => {
    console.log(`Effect runs when count (${count}) or name (${name}) changes`);
  }, [count, name]);
  
  // Function in dependency array
  const handleClick = useCallback(() => {
    setCount(c => c + 1);
  }, []); // Empty dependency array for stable function
  
  useEffect(() => {
    console.log('Effect runs when handleClick changes');
  }, [handleClick]);
  
  return (
    <div>
      <p>Count: {count}</p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter name"
      />
      <button onClick={handleClick}>Increment</button>
    </div>
  );
}
```

## Common Hook Patterns

### Conditional Effects

```jsx
function ConditionalEffect({ userId }) {
  const [user, setUser] = useState(null);
  
  useEffect(() => {
    if (!userId) return; // Early return if no userId
    
    const fetchUser = async () => {
      const response = await fetch(`/api/users/${userId}`);
      const userData = await response.json();
      setUser(userData);
    };
    
    fetchUser();
  }, [userId]);
  
  if (!userId) return <div>Please select a user</div>;
  if (!user) return <div>Loading...</div>;
  
  return <div>User: {user.name}</div>;
}
```

### Cleanup Patterns

```jsx
function CleanupExamples() {
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    if (!isVisible) return;
    
    const timer = setInterval(() => {
      console.log('Timer tick');
    }, 1000);
    
    const handleKeyPress = (e) => {
      if (e.key === 'Escape') {
        setIsVisible(false);
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    
    // Cleanup function
    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [isVisible]);
  
  return (
    <div>
      <button onClick={() => setIsVisible(!isVisible)}>
        {isVisible ? 'Hide' : 'Show'} Timer
      </button>
      {isVisible && <p>Timer is running (press Escape to stop)</p>}
    </div>
  );
}
```

## Best Practices

### 1. **Use Multiple useState Calls for Unrelated State**

```jsx
// ✅ Good - Separate concerns
function UserProfile() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Each state has its own setter and clear purpose
}

// ❌ Bad - Combined unrelated state
function UserProfile() {
  const [state, setState] = useState({
    name: '',
    email: '',
    isLoading: false,
    error: null
  });
  
  // More complex updates and potential for bugs
}
```

### 2. **Use useCallback for Stable References**

```jsx
function ParentComponent() {
  const [count, setCount] = useState(0);
  
  // ✅ Good - Stable function reference
  const handleClick = useCallback(() => {
    setCount(c => c + 1);
  }, []);
  
  return <ChildComponent onButtonClick={handleClick} />;
}

// ❌ Bad - New function on every render
function ParentComponent() {
  const [count, setCount] = useState(0);
  
  const handleClick = () => {
    setCount(c => c + 1);
  };
  
  return <ChildComponent onButtonClick={handleClick} />;
}
```

### 3. **Extract Complex Logic into Custom Hooks**

```jsx
// ✅ Good - Reusable logic
function useUserData(userId) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    // Complex data fetching logic
  }, [userId]);
  
  return { user, loading, error };
}

// Usage in multiple components
function UserProfile({ userId }) {
  const { user, loading, error } = useUserData(userId);
  // Component logic
}

function UserCard({ userId }) {
  const { user, loading, error } = useUserData(userId);
  // Component logic
}
```

## Common Mistakes

### 1. **Missing Dependencies**

```jsx
// ❌ Bad - Missing dependency
function BadExample({ userId }) {
  const [user, setUser] = useState(null);
  
  useEffect(() => {
    fetchUser(userId); // userId is used but not in dependencies
  }, []); // Missing userId dependency
}

// ✅ Good - Include all dependencies
function GoodExample({ userId }) {
  const [user, setUser] = useState(null);
  
  useEffect(() => {
    fetchUser(userId);
  }, [userId]); // Include userId in dependencies
}
```

### 2. **Infinite Re-renders**

```jsx
// ❌ Bad - Causes infinite re-renders
function BadExample() {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    setCount(count + 1); // This will cause infinite re-renders
  }, [count]); // count is a dependency, but we're updating it in the effect
}

// ✅ Good - Use functional update
function GoodExample() {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    const timer = setInterval(() => {
      setCount(c => c + 1); // Functional update doesn't need count as dependency
    }, 1000);
    
    return () => clearInterval(timer);
  }, []); // No dependencies needed
}
```

### 3. **Forgetting Cleanup**

```jsx
// ❌ Bad - Memory leak
function BadExample() {
  useEffect(() => {
    const timer = setInterval(() => {
      console.log('Tick');
    }, 1000);
    // No cleanup - timer will continue running after component unmounts
  }, []);
}

// ✅ Good - Proper cleanup
function GoodExample() {
  useEffect(() => {
    const timer = setInterval(() => {
      console.log('Tick');
    }, 1000);
    
    return () => clearInterval(timer); // Cleanup function
  }, []);
}
```

---

This comprehensive guide covers the essential React Hooks concepts. Practice building components with hooks and experiment with different patterns to develop a deep understanding of modern React development! 