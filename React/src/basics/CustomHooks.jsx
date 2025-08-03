import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';

// ============================================================================
// BASIC CUSTOM HOOKS
// ============================================================================

// Simple Counter Hook
export function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue);

  const increment = useCallback(() => {
    setCount(prev => prev + 1);
  }, []);

  const decrement = useCallback(() => {
    setCount(prev => prev - 1);
  }, []);

  const reset = useCallback(() => {
    setCount(initialValue);
  }, [initialValue]);

  const setValue = useCallback((value) => {
    setCount(value);
  }, []);

  return {
    count,
    increment,
    decrement,
    reset,
    setValue
  };
}

// Toggle Hook
export function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue);

  const toggle = useCallback(() => {
    setValue(prev => !prev);
  }, []);

  const setTrue = useCallback(() => {
    setValue(true);
  }, []);

  const setFalse = useCallback(() => {
    setValue(false);
  }, []);

  return {
    value,
    toggle,
    setTrue,
    setFalse,
    setValue
  };
}

// ============================================================================
// STATE MANAGEMENT HOOKS
// ============================================================================

// Local Storage Hook
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue];
}

// Counter with History Hook
export function useCounterReducer(initialValue = 0) {
  const initialState = {
    count: initialValue,
    history: [initialValue]
  };

  function reducer(state, action) {
    switch (action.type) {
      case 'increment':
        return {
          count: state.count + 1,
          history: [...state.history, state.count + 1]
        };
      case 'decrement':
        return {
          count: state.count - 1,
          history: [...state.history, state.count - 1]
        };
      case 'reset':
        return {
          count: initialValue,
          history: [...state.history, initialValue]
        };
      case 'set':
        return {
          count: action.payload,
          history: [...state.history, action.payload]
        };
      default:
        throw new Error(`Unknown action: ${action.type}`);
    }
  }

  const [state, dispatch] = React.useReducer(reducer, initialState);

  const increment = useCallback(() => dispatch({ type: 'increment' }), []);
  const decrement = useCallback(() => dispatch({ type: 'decrement' }), []);
  const reset = useCallback(() => dispatch({ type: 'reset' }), []);
  const setValue = useCallback((value) => dispatch({ type: 'set', payload: value }), []);

  return {
    count: state.count,
    history: state.history,
    increment,
    decrement,
    reset,
    setValue
  };
}

// ============================================================================
// API AND DATA HOOKS
// ============================================================================

// API Hook
export function useApi(endpoint, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data based on endpoint
      const mockData = {
        '/api/users/1': { id: 1, name: 'John Doe', email: 'john@example.com' },
        '/api/users/2': { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
        '/api/posts': [
          { id: 1, title: 'Post 1', content: 'Content 1' },
          { id: 2, title: 'Post 2', content: 'Content 2' },
          { id: 3, title: 'Post 3', content: 'Content 3' }
        ]
      };
      
      const result = mockData[endpoint] || { message: 'No data found' };
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [endpoint, options]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch };
}

// Async Hook
export function useAsync(asyncFunction, immediate = true) {
  const [status, setStatus] = useState('idle');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...params) => {
    setStatus('pending');
    setData(null);
    setError(null);

    try {
      const response = await asyncFunction(...params);
      setData(response);
      setStatus('success');
    } catch (err) {
      setError(err);
      setStatus('error');
    }
  }, [asyncFunction]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { execute, status, data, error };
}

// ============================================================================
// FORM HOOKS
// ============================================================================

// Form Hook
export function useForm(initialValues = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = useCallback((name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }, [errors]);

  const handleBlur = useCallback((name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
  }, []);

  const setFieldValue = useCallback((name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
  }, []);

  const setFieldError = useCallback((name, error) => {
    setErrors(prev => ({ ...prev, [name]: error }));
  }, []);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const isValid = useMemo(() => {
    return Object.keys(errors).length === 0 || 
           Object.values(errors).every(error => !error);
  }, [errors]);

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    setFieldValue,
    setFieldError,
    reset,
    isValid
  };
}

// Input Hook
export function useInput(initialValue = '', validation = null) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);

  const handleChange = useCallback((e) => {
    const newValue = e.target.value;
    setValue(newValue);
    
    if (touched && validation) {
      const validationError = validation(newValue);
      setError(validationError);
    }
  }, [touched, validation]);

  const handleBlur = useCallback(() => {
    setTouched(true);
    if (validation) {
      const validationError = validation(value);
      setError(validationError);
    }
  }, [value, validation]);

  const reset = useCallback(() => {
    setValue(initialValue);
    setError('');
    setTouched(false);
  }, [initialValue]);

  const isValid = !error;

  return {
    value,
    error,
    touched,
    handleChange,
    handleBlur,
    reset,
    isValid,
    setValue
  };
}

// ============================================================================
// UI AND INTERACTION HOOKS
// ============================================================================

// Hover Hook
export function useHover() {
  const [isHovered, setIsHovered] = useState(false);
  const ref = useRef(null);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (element) {
      element.addEventListener('mouseenter', handleMouseEnter);
      element.addEventListener('mouseleave', handleMouseLeave);

      return () => {
        element.removeEventListener('mouseenter', handleMouseEnter);
        element.removeEventListener('mouseleave', handleMouseLeave);
      };
    }
  }, [handleMouseEnter, handleMouseLeave]);

  return [ref, isHovered];
}

// Click Outside Hook
export function useClickOutside(handler) {
  const ref = useRef();

  useEffect(() => {
    const listener = (event) => {
      if (!ref.current || ref.current.contains(event.target)) {
        return;
      }
      handler(event);
    };

    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);

    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [handler]);

  return ref;
}

// Scroll Hook
export function useScroll() {
  const [scrollY, setScrollY] = useState(0);
  const [scrollX, setScrollX] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
      setScrollX(window.scrollX);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return { scrollY, scrollX };
}

// Event Listener Hook
export function useEventListener(eventName, handler, element = window) {
  const savedHandler = useRef();

  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const isSupported = element && element.addEventListener;
    if (!isSupported) return;

    const eventListener = (event) => savedHandler.current(event);
    element.addEventListener(eventName, eventListener);

    return () => {
      element.removeEventListener(eventName, eventListener);
    };
  }, [eventName, element]);
}

// ============================================================================
// UTILITY HOOKS
// ============================================================================

// Debounce Hook
export function useDebounce(value, delay) {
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

// Previous Value Hook
export function usePrevious(value) {
  const ref = useRef();

  useEffect(() => {
    ref.current = value;
  });

  return ref.current;
}

// Online Status Hook
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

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

  return isOnline;
}

// Window Size Hook
export function useWindowSize() {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight
  });

  useEventListener('resize', () => {
    setSize({
      width: window.innerWidth,
      height: window.innerHeight
    });
  });

  return size;
}

// ============================================================================
// COMPONENT EXAMPLES
// ============================================================================

// Counter Examples
export function Counter1() {
  const { count, increment, decrement, reset } = useCounter(0);

  return (
    <div>
      <h3>Counter 1</h3>
      <p>Count: {count}</p>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}

export function Counter2() {
  const { count, increment, decrement, reset } = useCounter(10);

  return (
    <div>
      <h3>Counter 2</h3>
      <p>Count: {count}</p>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}

export function CounterWithHistory() {
  const { count, history, increment, decrement, reset } = useCounterReducer(0);

  return (
    <div>
      <h3>Counter with History</h3>
      <p>Current: {count}</p>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
      <button onClick={reset}>Reset</button>
      
      <h4>History:</h4>
      <ul>
        {history.map((value, index) => (
          <li key={index}>{value}</li>
        ))}
      </ul>
    </div>
  );
}

// Toggle Example
export function ToggleExample() {
  const { value, toggle, setTrue, setFalse } = useToggle(false);

  return (
    <div>
      <h3>Toggle Example</h3>
      <p>Value: {value ? 'ON' : 'OFF'}</p>
      <button onClick={toggle}>Toggle</button>
      <button onClick={setTrue}>Set True</button>
      <button onClick={setFalse}>Set False</button>
    </div>
  );
}

// Local Storage Example
export function LocalStorageExample() {
  const [user, setUser] = useLocalStorage('user', { name: '', email: '' });
  const [count, setCount] = useLocalStorage('count', 0);

  return (
    <div>
      <h3>Local Storage Example</h3>
      <div>
        <input
          value={user.name}
          onChange={(e) => setUser({ ...user, name: e.target.value })}
          placeholder="Name"
        />
        <input
          value={user.email}
          onChange={(e) => setUser({ ...user, email: e.target.value })}
          placeholder="Email"
        />
      </div>
      <div>
        <p>Count: {count}</p>
        <button onClick={() => setCount(count + 1)}>Increment</button>
      </div>
    </div>
  );
}

// API Examples
export function UserProfile({ userId }) {
  const { data: user, loading, error, refetch } = useApi(`/api/users/${userId}`);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!user) return <div>No user found</div>;

  return (
    <div>
      <h3>{user.name}</h3>
      <p>Email: {user.email}</p>
      <button onClick={refetch}>Refresh</button>
    </div>
  );
}

export function PostList() {
  const { data: posts, loading, error, refetch } = useApi('/api/posts');

  if (loading) return <div>Loading posts...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h3>Posts</h3>
      <button onClick={refetch}>Refresh</button>
      <ul>
        {posts?.map(post => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </div>
  );
}

// Form Examples
export function ContactForm() {
  const { values, errors, touched, handleChange, handleBlur, reset, isValid } = useForm({
    name: '',
    email: '',
    message: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isValid) {
      console.log('Form submitted:', values);
      reset();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Name:</label>
        <input
          name="name"
          value={values.name}
          onChange={(e) => handleChange('name', e.target.value)}
          onBlur={() => handleBlur('name')}
        />
        {touched.name && errors.name && <span style={{ color: 'red' }}>{errors.name}</span>}
      </div>
      
      <div>
        <label>Email:</label>
        <input
          name="email"
          type="email"
          value={values.email}
          onChange={(e) => handleChange('email', e.target.value)}
          onBlur={() => handleBlur('email')}
        />
        {touched.email && errors.email && <span style={{ color: 'red' }}>{errors.email}</span>}
      </div>
      
      <div>
        <label>Message:</label>
        <textarea
          name="message"
          value={values.message}
          onChange={(e) => handleChange('message', e.target.value)}
          onBlur={() => handleBlur('message')}
        />
        {touched.message && errors.message && <span style={{ color: 'red' }}>{errors.message}</span>}
      </div>
      
      <button type="submit" disabled={!isValid}>Submit</button>
      <button type="button" onClick={reset}>Reset</button>
    </form>
  );
}

export function ValidatedInput() {
  const emailValidation = (value) => {
    if (!value) return 'Email is required';
    if (!/\S+@\S+\.\S+/.test(value)) return 'Email is invalid';
    return '';
  };

  const email = useInput('', emailValidation);

  return (
    <div>
      <input
        type="email"
        value={email.value}
        onChange={email.handleChange}
        onBlur={email.handleBlur}
        placeholder="Enter email"
      />
      {email.touched && email.error && (
        <span style={{ color: 'red' }}>{email.error}</span>
      )}
      <p>Valid: {email.isValid ? 'Yes' : 'No'}</p>
    </div>
  );
}

// UI Interaction Examples
export function HoverExample() {
  const [ref, isHovered] = useHover();

  return (
    <div
      ref={ref}
      style={{
        padding: '20px',
        backgroundColor: isHovered ? 'lightblue' : 'lightgray',
        transition: 'background-color 0.3s ease'
      }}
    >
      Hover over me!
    </div>
  );
}

export function Dropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useClickOutside(() => setIsOpen(false));

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setIsOpen(!isOpen)}>
        Toggle Dropdown
      </button>
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          border: '1px solid #ccc',
          backgroundColor: 'white',
          padding: '10px'
        }}>
          <div>Dropdown Item 1</div>
          <div>Dropdown Item 2</div>
          <div>Dropdown Item 3</div>
        </div>
      )}
    </div>
  );
}

export function ScrollIndicator() {
  const { scrollY } = useScroll();

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: '4px',
      backgroundColor: '#ccc'
    }}>
      <div style={{
        width: `${(scrollY / (document.body.scrollHeight - window.innerHeight)) * 100}%`,
        height: '100%',
        backgroundColor: '#007bff',
        transition: 'width 0.1s ease'
      }} />
    </div>
  );
}

// Utility Examples
export function SearchWithDebounce() {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    if (debouncedSearchTerm) {
      console.log('Searching for:', debouncedSearchTerm);
    }
  }, [debouncedSearchTerm]);

  return (
    <div>
      <input
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search..."
      />
      <p>Debounced value: {debouncedSearchTerm}</p>
    </div>
  );
}

export function CounterWithPrevious() {
  const [count, setCount] = useState(0);
  const previousCount = usePrevious(count);

  return (
    <div>
      <h3>Counter with Previous Value</h3>
      <p>Current: {count}</p>
      <p>Previous: {previousCount}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}

export function NetworkStatus() {
  const isOnline = useOnlineStatus();

  return (
    <div>
      <h3>Network Status</h3>
      <p>You are currently {isOnline ? 'online' : 'offline'}</p>
    </div>
  );
}

export function WindowSize() {
  const size = useWindowSize();

  return (
    <div>
      <h3>Window Size</h3>
      <p>Width: {size.width}px</p>
      <p>Height: {size.height}px</p>
    </div>
  );
}

// ============================================================================
// MAIN DEMO COMPONENT
// ============================================================================

export function CustomHooksDemo() {
  const [activeTab, setActiveTab] = useState('basic');

  const tabs = [
    { id: 'basic', label: 'Basic Hooks' },
    { id: 'state', label: 'State Management' },
    { id: 'api', label: 'API & Data' },
    { id: 'form', label: 'Form Hooks' },
    { id: 'ui', label: 'UI & Interaction' },
    { id: 'utility', label: 'Utility Hooks' }
  ];

  return (
    <div className="custom-hooks-demo">
      <h1>Custom React Hooks Examples</h1>
      
      <div className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={activeTab === tab.id ? 'active' : ''}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'basic' && (
          <div className="basic-examples">
            <h2>Basic Custom Hooks</h2>
            <Counter1 />
            <hr />
            <Counter2 />
            <hr />
            <ToggleExample />
          </div>
        )}

        {activeTab === 'state' && (
          <div className="state-examples">
            <h2>State Management Hooks</h2>
            <CounterWithHistory />
            <hr />
            <LocalStorageExample />
          </div>
        )}

        {activeTab === 'api' && (
          <div className="api-examples">
            <h2>API & Data Hooks</h2>
            <UserProfile userId={1} />
            <hr />
            <PostList />
          </div>
        )}

        {activeTab === 'form' && (
          <div className="form-examples">
            <h2>Form Hooks</h2>
            <ContactForm />
            <hr />
            <ValidatedInput />
          </div>
        )}

        {activeTab === 'ui' && (
          <div className="ui-examples">
            <h2>UI & Interaction Hooks</h2>
            <HoverExample />
            <hr />
            <Dropdown />
            <hr />
            <ScrollIndicator />
          </div>
        )}

        {activeTab === 'utility' && (
          <div className="utility-examples">
            <h2>Utility Hooks</h2>
            <SearchWithDebounce />
            <hr />
            <CounterWithPrevious />
            <hr />
            <NetworkStatus />
            <hr />
            <WindowSize />
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomHooksDemo; 