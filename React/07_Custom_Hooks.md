# Custom React Hooks

## Table of Contents

1. [Introduction to Custom Hooks](#introduction-to-custom-hooks)
2. [Custom Hook Basics](#custom-hook-basics)
3. [Custom Hook Patterns](#custom-hook-patterns)
4. [State Management Hooks](#state-management-hooks)
5. [API and Data Hooks](#api-and-data-hooks)
6. [Form Hooks](#form-hooks)
7. [UI and Interaction Hooks](#ui-and-interaction-hooks)
8. [Utility Hooks](#utility-hooks)
9. [Custom Hook Best Practices](#custom-hook-best-practices)
10. [Testing Custom Hooks](#testing-custom-hooks)
11. [Exercises](#exercises)

## Introduction to Custom Hooks

Custom hooks are JavaScript functions that start with "use" and may call other hooks. They allow you to extract component logic into reusable functions, making your code more modular and easier to test.

### Benefits of Custom Hooks

- **Reusability**: Share logic between components
- **Separation of Concerns**: Keep components focused on rendering
- **Testability**: Test logic independently from components
- **Readability**: Make components cleaner and more readable
- **Composability**: Combine multiple hooks for complex logic

### Custom Hook Rules

1. **Naming Convention**: Must start with "use"
2. **Hook Calls**: Can only call hooks at the top level
3. **Return Values**: Can return any value (state, functions, objects)
4. **Dependencies**: Must follow the same rules as built-in hooks

## Custom Hook Basics

### Basic Custom Hook Structure

```jsx
import { useState, useEffect } from "react";

function useCustomHook(initialValue) {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    // Side effects
  }, [value]);

  const updateValue = (newValue) => {
    setValue(newValue);
  };

  return {
    value,
    updateValue,
  };
}

// Usage in component
function MyComponent() {
  const { value, updateValue } = useCustomHook("initial");

  return (
    <div>
      <p>Value: {value}</p>
      <button onClick={() => updateValue("new value")}>Update</button>
    </div>
  );
}
```

### Simple Counter Hook

```jsx
function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue);

  const increment = useCallback(() => {
    setCount((prev) => prev + 1);
  }, []);

  const decrement = useCallback(() => {
    setCount((prev) => prev - 1);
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
    setValue,
  };
}

// Usage
function Counter1() {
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

function Counter2() {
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
```

## Custom Hook Patterns

### 1. State + Effects Pattern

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

  const setValue = useCallback(
    (value) => {
      try {
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error(error);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue];
}

// Usage
function LocalStorageExample() {
  const [user, setUser] = useLocalStorage("user", { name: "", email: "" });
  const [count, setCount] = useLocalStorage("count", 0);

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
```

### 2. Event Listener Pattern

```jsx
function useEventListener(eventName, handler, element = window) {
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

// Usage
function WindowSize() {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEventListener("resize", () => {
    setSize({
      width: window.innerWidth,
      height: window.innerHeight,
    });
  });

  return (
    <div>
      <h3>Window Size</h3>
      <p>Width: {size.width}px</p>
      <p>Height: {size.height}px</p>
    </div>
  );
}
```

### 3. Async Pattern

```jsx
function useAsync(asyncFunction, immediate = true) {
  const [status, setStatus] = useState("idle");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (...params) => {
      setStatus("pending");
      setData(null);
      setError(null);

      try {
        const response = await asyncFunction(...params);
        setData(response);
        setStatus("success");
      } catch (err) {
        setError(err);
        setStatus("error");
      }
    },
    [asyncFunction]
  );

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { execute, status, data, error };
}

// Usage
function UserProfile({ userId }) {
  const fetchUser = useCallback(async (id) => {
    const response = await fetch(`/api/users/${id}`);
    if (!response.ok) {
      throw new Error("Failed to fetch user");
    }
    return response.json();
  }, []);

  const { status, data: user, error } = useAsync(() => fetchUser(userId));

  if (status === "idle" || status === "pending") return <div>Loading...</div>;
  if (status === "error") return <div>Error: {error.message}</div>;
  if (!user) return <div>No user found</div>;

  return (
    <div>
      <h3>{user.name}</h3>
      <p>Email: {user.email}</p>
    </div>
  );
}
```

## State Management Hooks

### useReducer Hook

```jsx
function useCounterReducer(initialValue = 0) {
  const initialState = {
    count: initialValue,
    history: [initialValue],
  };

  function reducer(state, action) {
    switch (action.type) {
      case "increment":
        return {
          count: state.count + 1,
          history: [...state.history, state.count + 1],
        };
      case "decrement":
        return {
          count: state.count - 1,
          history: [...state.history, state.count - 1],
        };
      case "reset":
        return {
          count: initialValue,
          history: [...state.history, initialValue],
        };
      case "set":
        return {
          count: action.payload,
          history: [...state.history, action.payload],
        };
      default:
        throw new Error(`Unknown action: ${action.type}`);
    }
  }

  const [state, dispatch] = useReducer(reducer, initialState);

  const increment = useCallback(() => dispatch({ type: "increment" }), []);
  const decrement = useCallback(() => dispatch({ type: "decrement" }), []);
  const reset = useCallback(() => dispatch({ type: "reset" }), []);
  const setValue = useCallback(
    (value) => dispatch({ type: "set", payload: value }),
    []
  );

  return {
    count: state.count,
    history: state.history,
    increment,
    decrement,
    reset,
    setValue,
  };
}

// Usage
function CounterWithHistory() {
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
```

### useToggle Hook

```jsx
function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue);

  const toggle = useCallback(() => {
    setValue((prev) => !prev);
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
    setValue,
  };
}

// Usage
function ToggleExample() {
  const { value, toggle, setTrue, setFalse } = useToggle(false);

  return (
    <div>
      <h3>Toggle Example</h3>
      <p>Value: {value ? "ON" : "OFF"}</p>
      <button onClick={toggle}>Toggle</button>
      <button onClick={setTrue}>Set True</button>
      <button onClick={setFalse}>Set False</button>
    </div>
  );
}
```

## API and Data Hooks

### useApi Hook

```jsx
function useApi(endpoint, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(endpoint, options);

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
  }, [endpoint, options]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch };
}

// Usage
function UserProfile({ userId }) {
  const {
    data: user,
    loading,
    error,
    refetch,
  } = useApi(`/api/users/${userId}`);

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
```

### useFetch Hook

```jsx
function useFetch(url, options = {}) {
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: null,
  });

  const fetchData = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      const response = await fetch(url, options);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setState({ data, loading: false, error: null });
    } catch (error) {
      setState({ data: null, loading: false, error: error.message });
    }
  }, [url, options]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

// Usage
function PostList() {
  const { data: posts, loading, error, refetch } = useFetch("/api/posts");

  if (loading) return <div>Loading posts...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h3>Posts</h3>
      <button onClick={refetch}>Refresh</button>
      <ul>
        {posts?.map((post) => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </div>
  );
}
```

## Form Hooks

### useForm Hook

```jsx
function useForm(initialValues = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = useCallback(
    (name, value) => {
      setValues((prev) => ({ ...prev, [name]: value }));

      // Clear error when user starts typing
      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: "" }));
      }
    },
    [errors]
  );

  const handleBlur = useCallback((name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
  }, []);

  const setFieldValue = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const setFieldError = useCallback((name, error) => {
    setErrors((prev) => ({ ...prev, [name]: error }));
  }, []);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const isValid = useMemo(() => {
    return (
      Object.keys(errors).length === 0 ||
      Object.values(errors).every((error) => !error)
    );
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
    isValid,
  };
}

// Usage
function ContactForm() {
  const { values, errors, touched, handleChange, handleBlur, reset, isValid } =
    useForm({
      name: "",
      email: "",
      message: "",
    });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isValid) {
      console.log("Form submitted:", values);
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
          onChange={(e) => handleChange("name", e.target.value)}
          onBlur={() => handleBlur("name")}
        />
        {touched.name && errors.name && (
          <span style={{ color: "red" }}>{errors.name}</span>
        )}
      </div>

      <div>
        <label>Email:</label>
        <input
          name="email"
          type="email"
          value={values.email}
          onChange={(e) => handleChange("email", e.target.value)}
          onBlur={() => handleBlur("email")}
        />
        {touched.email && errors.email && (
          <span style={{ color: "red" }}>{errors.email}</span>
        )}
      </div>

      <div>
        <label>Message:</label>
        <textarea
          name="message"
          value={values.message}
          onChange={(e) => handleChange("message", e.target.value)}
          onBlur={() => handleBlur("message")}
        />
        {touched.message && errors.message && (
          <span style={{ color: "red" }}>{errors.message}</span>
        )}
      </div>

      <button type="submit" disabled={!isValid}>
        Submit
      </button>
      <button type="button" onClick={reset}>
        Reset
      </button>
    </form>
  );
}
```

### useInput Hook

```jsx
function useInput(initialValue = "", validation = null) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState(false);

  const handleChange = useCallback(
    (e) => {
      const newValue = e.target.value;
      setValue(newValue);

      if (touched && validation) {
        const validationError = validation(newValue);
        setError(validationError);
      }
    },
    [touched, validation]
  );

  const handleBlur = useCallback(() => {
    setTouched(true);
    if (validation) {
      const validationError = validation(value);
      setError(validationError);
    }
  }, [value, validation]);

  const reset = useCallback(() => {
    setValue(initialValue);
    setError("");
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
    setValue,
  };
}

// Usage
function ValidatedInput() {
  const emailValidation = (value) => {
    if (!value) return "Email is required";
    if (!/\S+@\S+\.\S+/.test(value)) return "Email is invalid";
    return "";
  };

  const email = useInput("", emailValidation);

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
        <span style={{ color: "red" }}>{email.error}</span>
      )}
      <p>Valid: {email.isValid ? "Yes" : "No"}</p>
    </div>
  );
}
```

## UI and Interaction Hooks

### useHover Hook

```jsx
function useHover() {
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
      element.addEventListener("mouseenter", handleMouseEnter);
      element.addEventListener("mouseleave", handleMouseLeave);

      return () => {
        element.removeEventListener("mouseenter", handleMouseEnter);
        element.removeEventListener("mouseleave", handleMouseLeave);
      };
    }
  }, [handleMouseEnter, handleMouseLeave]);

  return [ref, isHovered];
}

// Usage
function HoverExample() {
  const [ref, isHovered] = useHover();

  return (
    <div
      ref={ref}
      style={{
        padding: "20px",
        backgroundColor: isHovered ? "lightblue" : "lightgray",
        transition: "background-color 0.3s ease",
      }}
    >
      Hover over me!
    </div>
  );
}
```

### useClickOutside Hook

```jsx
function useClickOutside(handler) {
  const ref = useRef();

  useEffect(() => {
    const listener = (event) => {
      if (!ref.current || ref.current.contains(event.target)) {
        return;
      }
      handler(event);
    };

    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);

    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [handler]);

  return ref;
}

// Usage
function Dropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useClickOutside(() => setIsOpen(false));

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button onClick={() => setIsOpen(!isOpen)}>Toggle Dropdown</button>
      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            border: "1px solid #ccc",
            backgroundColor: "white",
            padding: "10px",
          }}
        >
          <div>Dropdown Item 1</div>
          <div>Dropdown Item 2</div>
          <div>Dropdown Item 3</div>
        </div>
      )}
    </div>
  );
}
```

### useScroll Hook

```jsx
function useScroll() {
  const [scrollY, setScrollY] = useState(0);
  const [scrollX, setScrollX] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
      setScrollX(window.scrollX);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return { scrollY, scrollX };
}

// Usage
function ScrollIndicator() {
  const { scrollY } = useScroll();

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "4px",
        backgroundColor: "#ccc",
      }}
    >
      <div
        style={{
          width: `${
            (scrollY / (document.body.scrollHeight - window.innerHeight)) * 100
          }%`,
          height: "100%",
          backgroundColor: "#007bff",
          transition: "width 0.1s ease",
        }}
      />
    </div>
  );
}
```

## Utility Hooks

### useDebounce Hook

```jsx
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

// Usage
function SearchWithDebounce() {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    if (debouncedSearchTerm) {
      // Perform search with debounced value
      console.log("Searching for:", debouncedSearchTerm);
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
```

### usePrevious Hook

```jsx
function usePrevious(value) {
  const ref = useRef();

  useEffect(() => {
    ref.current = value;
  });

  return ref.current;
}

// Usage
function CounterWithPrevious() {
  const [count, setCount] = useState(0);
  const previousCount = usePrevious(count);

  return (
    <div>
      <h3>Counter with Previous Value</h3>
      <p>Current: {count}</p>
      <p>Previous: {previousCount}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  );
}
```

### useOnlineStatus Hook

```jsx
function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}

// Usage
function NetworkStatus() {
  const isOnline = useOnlineStatus();

  return (
    <div>
      <h3>Network Status</h3>
      <p>You are currently {isOnline ? "online" : "offline"}</p>
    </div>
  );
}
```

## Custom Hook Best Practices

### 1. Naming Convention

```jsx
// ✅ Good - starts with "use"
function useCounter() {}
function useLocalStorage() {}
function useApi() {}

// ❌ Bad - doesn't start with "use"
function counter() {}
function localStorage() {}
function api() {}
```

### 2. Single Responsibility

```jsx
// ✅ Good - focused on one concern
function useCounter() {
  const [count, setCount] = useState(0);
  const increment = () => setCount((prev) => prev + 1);
  const decrement = () => setCount((prev) => prev - 1);
  return { count, increment, decrement };
}

// ❌ Bad - handles multiple concerns
function useCounterAndTimer() {
  const [count, setCount] = useState(0);
  const [time, setTime] = useState(0);
  // ... too many responsibilities
}
```

### 3. Proper Dependencies

```jsx
// ✅ Good - includes all dependencies
function useApi(endpoint) {
  const fetchData = useCallback(async () => {
    const response = await fetch(endpoint);
    return response.json();
  }, [endpoint]); // Include endpoint dependency

  useEffect(() => {
    fetchData();
  }, [fetchData]);
}

// ❌ Bad - missing dependencies
function useApi(endpoint) {
  const fetchData = useCallback(async () => {
    const response = await fetch(endpoint);
    return response.json();
  }, []); // Missing endpoint dependency
}
```

### 4. Error Handling

```jsx
function useApi(endpoint) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(endpoint);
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
  }, [endpoint]);

  return { data, loading, error, refetch: fetchData };
}
```

### 5. Cleanup

```jsx
function useEventListener(eventName, handler, element = window) {
  const savedHandler = useRef();

  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const eventListener = (event) => savedHandler.current(event);
    element.addEventListener(eventName, eventListener);

    // ✅ Good - cleanup on unmount
    return () => {
      element.removeEventListener(eventName, eventListener);
    };
  }, [eventName, element]);
}
```

## Testing Custom Hooks

### Using React Testing Library

```jsx
import { renderHook, act } from "@testing-library/react-hooks";
import { useCounter } from "./useCounter";

test("useCounter should increment count", () => {
  const { result } = renderHook(() => useCounter(0));

  act(() => {
    result.current.increment();
  });

  expect(result.current.count).toBe(1);
});

test("useCounter should reset to initial value", () => {
  const { result } = renderHook(() => useCounter(5));

  act(() => {
    result.current.increment();
    result.current.reset();
  });

  expect(result.current.count).toBe(5);
});
```

### Testing Async Hooks

```jsx
import { renderHook } from "@testing-library/react-hooks";
import { useApi } from "./useApi";

test("useApi should handle loading state", async () => {
  const { result, waitForNextUpdate } = renderHook(() => useApi("/api/test"));

  expect(result.current.loading).toBe(true);
  expect(result.current.data).toBe(null);

  await waitForNextUpdate();

  expect(result.current.loading).toBe(false);
});
```

## Exercises

### Exercise 1: Shopping Cart Hook

Create a custom hook that:

- Manages shopping cart state
- Supports adding, removing, and updating items
- Calculates total price and item count
- Persists cart data in localStorage

### Exercise 2: Form Validation Hook

Create a custom hook that:

- Manages form state and validation
- Supports field-level validation rules
- Provides error handling and submission
- Works with any form structure

### Exercise 3: API Data Fetcher Hook

Create a custom hook for API calls that:

- Handles loading, error, and success states
- Supports caching and refetching
- Implements request cancellation
- Provides retry functionality

### Exercise 4: Timer Hook

Create a custom hook that:

- Manages timer state (start, pause, reset)
- Supports countdown and countup modes
- Provides lap functionality
- Persists timer state across re-renders

### Exercise 5: Modal Hook

Create a custom hook that:

- Manages modal state (open/close)
- Handles keyboard events (Escape to close)
- Supports click outside to close
- Provides focus management

## Summary

Custom hooks are a powerful way to extract and reuse logic in React applications. They follow the same rules as built-in hooks and can significantly improve code organization and reusability.

Key takeaways:

- Custom hooks must start with "use" and follow hook rules
- They can return any value (state, functions, objects)
- Focus on single responsibility and proper error handling
- Include proper cleanup and dependency management
- Test custom hooks thoroughly
- Use them to extract complex logic from components

In the next module, we'll explore the Context API for managing global state in React applications.
