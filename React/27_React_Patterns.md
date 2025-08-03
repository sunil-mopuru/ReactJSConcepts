# Common React Patterns

## Introduction

React patterns are reusable solutions to common problems in React development. Understanding these patterns helps you write more maintainable, scalable, and efficient React applications.

### What are React Patterns?

React patterns are established ways of structuring components, managing state, handling side effects, and organizing code in React applications. They provide proven solutions to common challenges.

### Benefits of Using Patterns

1. **Consistency**: Standardized approaches across your codebase
2. **Maintainability**: Easier to understand and modify code
3. **Reusability**: Patterns can be applied to multiple components
4. **Performance**: Optimized solutions for common scenarios
5. **Team Collaboration**: Shared understanding of code structure

## Component Patterns

### 1. Container/Presentational Pattern

Separate logic from presentation by creating container components that handle data and presentational components that handle UI.

```jsx
// Presentational Component
function UserList({ users, onUserClick, loading, error }) {
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <ul>
      {users.map(user => (
        <li key={user.id} onClick={() => onUserClick(user)}>
          {user.name}
        </li>
      ))}
    </ul>
  );
}

// Container Component
function UserListContainer() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUsers()
      .then(data => {
        setUsers(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleUserClick = (user) => {
    console.log('User clicked:', user);
  };

  return (
    <UserList
      users={users}
      onUserClick={handleUserClick}
      loading={loading}
      error={error}
    />
  );
}
```

### 2. Compound Components Pattern

Create components that work together to form a complete UI.

```jsx
import React, { createContext, useContext, useState } from 'react';

const AccordionContext = createContext();

function useAccordion() {
  const context = useContext(AccordionContext);
  if (!context) {
    throw new Error('Accordion components must be used within Accordion');
  }
  return context;
}

function Accordion({ children, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <AccordionContext.Provider value={{ isOpen, setIsOpen }}>
      <div className="accordion">{children}</div>
    </AccordionContext.Provider>
  );
}

function AccordionHeader({ children }) {
  const { isOpen, setIsOpen } = useAccordion();

  return (
    <button onClick={() => setIsOpen(!isOpen)} className="accordion-header">
      {children}
      <span>{isOpen ? '▼' : '▶'}</span>
    </button>
  );
}

function AccordionContent({ children }) {
  const { isOpen } = useAccordion();

  if (!isOpen) return null;

  return <div className="accordion-content">{children}</div>;
}

// Usage
function App() {
  return (
    <Accordion defaultOpen={false}>
      <AccordionHeader>Click to expand</AccordionHeader>
      <AccordionContent>
        <p>This is the accordion content.</p>
      </AccordionContent>
    </Accordion>
  );
}
```

### 3. Render Props Pattern

Pass a function as a prop to determine what to render.

```jsx
function DataFetcher({ url, render }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(url)
      .then(res => res.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err);
        setLoading(false);
      });
  }, [url]);

  return render({ data, loading, error });
}

// Usage
function App() {
  return (
    <DataFetcher
      url="/api/users"
      render={({ data, loading, error }) => {
        if (loading) return <div>Loading...</div>;
        if (error) return <div>Error: {error.message}</div>;
        return (
          <ul>
            {data.map(user => (
              <li key={user.id}>{user.name}</li>
            ))}
          </ul>
        );
      }}
    />
  );
}
```

### 4. Higher-Order Component (HOC) Pattern

Wrap components to add functionality.

```jsx
function withLoading(WrappedComponent) {
  return function EnhancedComponent(props) {
    const [loading, setLoading] = useState(false);

    const enhancedProps = {
      ...props,
      loading,
      setLoading
    };

    return <WrappedComponent {...enhancedProps} />;
  };
}

function Button({ loading, setLoading, children, onClick, ...props }) {
  const handleClick = async () => {
    setLoading(true);
    try {
      await onClick();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handleClick} 
      disabled={loading}
      {...props}
    >
      {loading ? 'Loading...' : children}
    </button>
  );
}

const LoadingButton = withLoading(Button);
```

## State Management Patterns

### 1. Lifting State Up

Move state to the closest common ancestor.

```jsx
function TemperatureInput({ temperature, scale, onTemperatureChange }) {
  return (
    <div>
      <input
        type="number"
        value={temperature}
        onChange={(e) => onTemperatureChange(e.target.value, scale)}
      />
      <span>{scale === 'c' ? 'Celsius' : 'Fahrenheit'}</span>
    </div>
  );
}

function TemperatureCalculator() {
  const [temperature, setTemperature] = useState('');
  const [scale, setScale] = useState('c');

  const handleTemperatureChange = (value, newScale) => {
    setTemperature(value);
    setScale(newScale);
  };

  const celsius = scale === 'f' ? convertToCelsius(temperature) : temperature;
  const fahrenheit = scale === 'c' ? convertToFahrenheit(temperature) : temperature;

  return (
    <div>
      <TemperatureInput
        temperature={celsius}
        scale="c"
        onTemperatureChange={handleTemperatureChange}
      />
      <TemperatureInput
        temperature={fahrenheit}
        scale="f"
        onTemperatureChange={handleTemperatureChange}
      />
    </div>
  );
}
```

### 2. Custom Hooks Pattern

Extract reusable logic into custom hooks.

```jsx
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
}

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

function useAsync(asyncFunction, immediate = true) {
  const [status, setStatus] = useState('idle');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const execute = useCallback(() => {
    setStatus('pending');
    setData(null);
    setError(null);

    return asyncFunction()
      .then(response => {
        setData(response);
        setStatus('success');
      })
      .catch(error => {
        setError(error);
        setStatus('error');
      });
  }, [asyncFunction]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { execute, status, data, error };
}

// Usage
function UserProfile() {
  const [user, setUser] = useLocalStorage('user', null);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  
  const { execute: fetchUsers, data: users, status } = useAsync(
    () => fetch(`/api/users?search=${debouncedSearchTerm}`).then(res => res.json()),
    false
  );

  useEffect(() => {
    if (debouncedSearchTerm) {
      fetchUsers();
    }
  }, [debouncedSearchTerm, fetchUsers]);

  return (
    <div>
      <input
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search users..."
      />
      {status === 'pending' && <div>Loading...</div>}
      {status === 'success' && (
        <ul>
          {users.map(user => (
            <li key={user.id}>{user.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

### 3. Context Pattern

Share state across component trees without prop drilling.

```jsx
import React, { createContext, useContext, useReducer } from 'react';

const ThemeContext = createContext();

const themeReducer = (state, action) => {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return {
        ...state,
        theme: state.theme === 'light' ? 'dark' : 'light'
      };
    default:
      return state;
  }
};

function ThemeProvider({ children }) {
  const [state, dispatch] = useReducer(themeReducer, {
    theme: 'light'
  });

  return (
    <ThemeContext.Provider value={{ state, dispatch }}>
      {children}
    </ThemeContext.Provider>
  );
}

function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

function ThemeToggle() {
  const { state, dispatch } = useTheme();

  return (
    <button onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
      Current theme: {state.theme}
    </button>
  );
}

function ThemedComponent() {
  const { state } = useTheme();

  return (
    <div className={`theme-${state.theme}`}>
      <h1>Hello World</h1>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <ThemeToggle />
      <ThemedComponent />
    </ThemeProvider>
  );
}
```

## Performance Patterns

### 1. Memoization Pattern

Use `React.memo`, `useMemo`, and `useCallback` to optimize performance.

```jsx
import React, { useState, useMemo, useCallback } from 'react';

const ExpensiveComponent = React.memo(function ExpensiveComponent({ data, onItemClick }) {
  console.log('ExpensiveComponent rendered');
  
  const processedData = useMemo(() => {
    return data.map(item => ({
      ...item,
      processed: item.value * 2
    }));
  }, [data]);

  return (
    <div>
      {processedData.map(item => (
        <div key={item.id} onClick={() => onItemClick(item)}>
          {item.name}: {item.processed}
        </div>
      ))}
    </div>
  );
});

function ParentComponent() {
  const [data, setData] = useState([]);
  const [count, setCount] = useState(0);

  const handleItemClick = useCallback((item) => {
    console.log('Item clicked:', item);
  }, []);

  const expensiveData = useMemo(() => {
    return data.filter(item => item.value > 10);
  }, [data]);

  return (
    <div>
      <button onClick={() => setCount(count + 1)}>
        Count: {count}
      </button>
      <ExpensiveComponent 
        data={expensiveData} 
        onItemClick={handleItemClick} 
      />
    </div>
  );
}
```

### 2. Virtualization Pattern

Render only visible items for large lists.

```jsx
import React, { useState, useEffect, useRef } from 'react';

function VirtualList({ items, itemHeight, containerHeight }) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef(null);

  const visibleItemCount = Math.ceil(containerHeight / itemHeight);
  const startIndex = Math.floor(scrollTop / itemHeight);
  const endIndex = Math.min(startIndex + visibleItemCount, items.length);

  const visibleItems = items.slice(startIndex, endIndex);
  const totalHeight = items.length * itemHeight;
  const offsetY = startIndex * itemHeight;

  const handleScroll = (e) => {
    setScrollTop(e.target.scrollTop);
  };

  return (
    <div
      ref={containerRef}
      style={{ height: containerHeight, overflow: 'auto' }}
      onScroll={handleScroll}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${offsetY}px)` }}>
          {visibleItems.map((item, index) => (
            <div
              key={startIndex + index}
              style={{ height: itemHeight }}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Usage
function App() {
  const items = Array.from({ length: 10000 }, (_, i) => `Item ${i}`);

  return (
    <VirtualList
      items={items}
      itemHeight={50}
      containerHeight={400}
    />
  );
}
```

## Form Patterns

### 1. Controlled Components Pattern

Manage form state through React state.

```jsx
function ControlledForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      console.log('Form submitted:', formData);
      // Submit form data
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="name">Name:</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
        />
        {errors.name && <span className="error">{errors.name}</span>}
      </div>
      
      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
        />
        {errors.email && <span className="error">{errors.email}</span>}
      </div>
      
      <div>
        <label htmlFor="message">Message:</label>
        <textarea
          id="message"
          name="message"
          value={formData.message}
          onChange={handleChange}
        />
        {errors.message && <span className="error">{errors.message}</span>}
      </div>
      
      <button type="submit">Submit</button>
    </form>
  );
}
```

### 2. Form Hook Pattern

Create reusable form logic with custom hooks.

```jsx
function useForm(initialValues = {}, validationSchema = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
  };

  const validate = () => {
    const newErrors = {};
    
    Object.keys(validationSchema).forEach(field => {
      const value = values[field];
      const rules = validationSchema[field];
      
      if (rules.required && !value) {
        newErrors[field] = `${field} is required`;
      } else if (rules.pattern && !rules.pattern.test(value)) {
        newErrors[field] = rules.message || `${field} is invalid`;
      } else if (rules.custom) {
        const customError = rules.custom(value, values);
        if (customError) {
          newErrors[field] = customError;
        }
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const reset = () => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  };

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    validate,
    reset,
    setValues
  };
}

// Usage
function FormWithHook() {
  const validationSchema = {
    name: { required: true },
    email: { 
      required: true, 
      pattern: /\S+@\S+\.\S+/,
      message: 'Please enter a valid email'
    },
    password: {
      required: true,
      custom: (value) => value.length < 6 ? 'Password must be at least 6 characters' : null
    }
  };

  const { values, errors, touched, handleChange, handleBlur, validate } = useForm(
    { name: '', email: '', password: '' },
    validationSchema
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      console.log('Form submitted:', values);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <input
          type="text"
          name="name"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Name"
        />
        {touched.name && errors.name && <span>{errors.name}</span>}
      </div>
      
      <div>
        <input
          type="email"
          name="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Email"
        />
        {touched.email && errors.email && <span>{errors.email}</span>}
      </div>
      
      <div>
        <input
          type="password"
          name="password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Password"
        />
        {touched.password && errors.password && <span>{errors.password}</span>}
      </div>
      
      <button type="submit">Submit</button>
    </form>
  );
}
```

## Anti-Patterns to Avoid

### 1. Mutating State Directly

```jsx
// ❌ Bad - Mutating state directly
function BadComponent() {
  const [items, setItems] = useState([1, 2, 3]);
  
  const addItem = () => {
    items.push(4); // This won't trigger re-render
    setItems(items);
  };
}

// ✅ Good - Creating new state
function GoodComponent() {
  const [items, setItems] = useState([1, 2, 3]);
  
  const addItem = () => {
    setItems([...items, 4]); // Creates new array
  };
}
```

### 2. Using Index as Key

```jsx
// ❌ Bad - Using index as key
function BadList({ items }) {
  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}>{item}</li> // Can cause issues with dynamic lists
      ))}
    </ul>
  );
}

// ✅ Good - Using unique ID as key
function GoodList({ items }) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  );
}
```

### 3. Creating Functions in Render

```jsx
// ❌ Bad - Creating function in render
function BadComponent({ items }) {
  return (
    <div>
      {items.map(item => (
        <button 
          key={item.id}
          onClick={() => console.log(item)} // New function every render
        >
          {item.name}
        </button>
      ))}
    </div>
  );
}

// ✅ Good - Using useCallback
function GoodComponent({ items }) {
  const handleClick = useCallback((item) => {
    console.log(item);
  }, []);

  return (
    <div>
      {items.map(item => (
        <button 
          key={item.id}
          onClick={() => handleClick(item)}
        >
          {item.name}
        </button>
      ))}
    </div>
  );
}
```

### 4. Over-using useEffect

```jsx
// ❌ Bad - Unnecessary useEffect
function BadComponent({ user }) {
  const [userName, setUserName] = useState('');

  useEffect(() => {
    setUserName(user.name); // Unnecessary effect
  }, [user.name]);

  return <div>{userName}</div>;
}

// ✅ Good - Direct usage
function GoodComponent({ user }) {
  return <div>{user.name}</div>;
}
```

## Best Practices

### 1. Component Organization

```jsx
// Organize imports
import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';

// Component definition
function MyComponent({ prop1, prop2, children }) {
  // 1. Hooks
  const [state, setState] = useState(initialState);
  
  // 2. Derived state
  const derivedValue = useMemo(() => computeValue(state), [state]);
  
  // 3. Event handlers
  const handleClick = useCallback(() => {
    // Handler logic
  }, []);
  
  // 4. Effects
  useEffect(() => {
    // Effect logic
  }, []);
  
  // 5. Render
  return (
    <div>
      {children}
    </div>
  );
}

// PropTypes
MyComponent.propTypes = {
  prop1: PropTypes.string.isRequired,
  prop2: PropTypes.number,
  children: PropTypes.node
};

// Default props
MyComponent.defaultProps = {
  prop2: 0
};

export default MyComponent;
```

### 2. Error Boundaries

```jsx
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div>
          <h2>Something went wrong.</h2>
          <button onClick={() => this.setState({ hasError: false })}>
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### 3. Code Splitting

```jsx
import React, { Suspense, lazy } from 'react';

const LazyComponent = lazy(() => import('./LazyComponent'));

function App() {
  return (
    <div>
      <Suspense fallback={<div>Loading...</div>}>
        <LazyComponent />
      </Suspense>
    </div>
  );
}
```

## Exercises

### Exercise 1: Create a Reusable Modal Pattern

Create a modal pattern that can be used throughout your application:

```jsx
// Create a modal context and components
// Implement open/close functionality
// Add backdrop click to close
// Support custom content
```

### Exercise 2: Build a Data Table Pattern

Create a reusable data table with sorting, filtering, and pagination:

```jsx
// Implement sorting functionality
// Add filtering capabilities
// Include pagination
// Make it customizable
```

### Exercise 3: Create a Form Builder Pattern

Build a dynamic form builder that can generate forms from configuration:

```jsx
// Support different input types
// Include validation
// Handle form submission
// Make it extensible
```

### Exercise 4: Implement a State Machine Pattern

Create a state machine pattern for complex component state:

```jsx
// Define states and transitions
// Handle side effects
// Support async operations
// Make it type-safe
```

## Summary

React patterns provide structured approaches to common problems:

**Component Patterns:**
- Container/Presentational for separation of concerns
- Compound Components for flexible APIs
- Render Props for dynamic rendering
- HOCs for component enhancement

**State Management Patterns:**
- Lifting state up for shared state
- Custom hooks for reusable logic
- Context for global state

**Performance Patterns:**
- Memoization for optimization
- Virtualization for large lists

**Form Patterns:**
- Controlled components for form state
- Custom form hooks for reusability

**Best Practices:**
- Avoid anti-patterns like mutating state
- Use proper keys for lists
- Optimize with useCallback and useMemo
- Organize code consistently

Understanding and applying these patterns will help you build more maintainable, performant, and scalable React applications. 