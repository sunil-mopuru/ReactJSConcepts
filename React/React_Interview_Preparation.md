# React Interview Preparation Guide

## Core Concepts

### 1. React Fundamentals

- **JSX**: JavaScript XML syntax for describing UI
- **Components**: Reusable UI pieces (functional vs class)
- **Props**: Read-only data passed from parent to child
- **State**: Mutable data managed within component
- **Virtual DOM**: Efficient diffing and rendering

### 2. Hooks Deep Dive

```jsx
// useState - Component state
const [count, setCount] = useState(0);

// useEffect - Side effects
useEffect(() => {
  document.title = `Count: ${count}`;
}, [count]);

// useCallback - Memoized functions
const handleClick = useCallback(() => {
  setCount((prev) => prev + 1);
}, []);

// useMemo - Memoized values
const expensiveValue = useMemo(() => {
  return heavyCalculation(data);
}, [data]);

// useRef - DOM references and mutable values
const inputRef = useRef(null);
const countRef = useRef(0);
```

### 3. Custom Hooks

```jsx
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
}
```

## State Management

### 1. Context API

```jsx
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

### 2. Redux Toolkit

```jsx
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export const fetchTodos = createAsyncThunk(
  "todos/fetchTodos",
  async (userId) => {
    const response = await fetch(`/api/users/${userId}/todos`);
    return response.json();
  }
);

const todoSlice = createSlice({
  name: "todos",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    addTodo: (state, action) => {
      state.items.push({
        id: Date.now(),
        text: action.payload,
        completed: false,
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      });
  },
});
```

## Performance Optimization

### 1. React.memo

```jsx
const ExpensiveComponent = React.memo(function ExpensiveComponent({ data }) {
  console.log("ExpensiveComponent rendered");
  return (
    <div>
      {data.map((item) => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  );
});
```

### 2. Code Splitting

```jsx
import React, { Suspense, lazy } from "react";

const Dashboard = lazy(() => import("./Dashboard"));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Dashboard />
    </Suspense>
  );
}
```

## Advanced Patterns

### 1. Compound Components

```jsx
const AccordionContext = createContext();

function Accordion({ children, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <AccordionContext.Provider value={{ isOpen, setIsOpen }}>
      <div className="accordion">{children}</div>
    </AccordionContext.Provider>
  );
}

function AccordionHeader({ children }) {
  const { isOpen, setIsOpen } = useContext(AccordionContext);
  return (
    <button onClick={() => setIsOpen(!isOpen)}>
      {children} {isOpen ? "▼" : "▶"}
    </button>
  );
}
```

### 2. Render Props

```jsx
function DataProvider({ url, render }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(url)
      .then((res) => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [url]);

  return render({ data, loading });
}
```

## Testing

### 1. Component Testing

```jsx
import { render, screen, fireEvent } from "@testing-library/react";
import Counter from "./Counter";

describe("Counter", () => {
  it("increments count when button is clicked", () => {
    render(<Counter initialCount={0} />);

    const button = screen.getByRole("button", { name: /increment/i });
    fireEvent.click(button);

    expect(screen.getByText("Count: 1")).toBeInTheDocument();
  });
});
```

### 2. Custom Hook Testing

```jsx
import { renderHook, act } from "@testing-library/react";
import { useCounter } from "./useCounter";

describe("useCounter", () => {
  it("increments count", () => {
    const { result } = renderHook(() => useCounter(0));

    act(() => {
      result.current.increment();
    });

    expect(result.current.count).toBe(1);
  });
});
```

## Common Interview Questions

### 1. React Fundamentals

**Q: What is the difference between state and props?**
A: Props are read-only data passed from parent to child, while state is mutable data managed within a component. Props trigger re-renders when changed by the parent, while state triggers re-renders when updated by the component itself.

**Q: What is the Virtual DOM?**
A: The Virtual DOM is a lightweight copy of the actual DOM that React uses to optimize rendering. When state changes, React creates a new Virtual DOM tree, compares it with the previous one (diffing), and updates only the necessary parts of the actual DOM.

### 2. Hooks

**Q: What are the rules of hooks?**
A:

1. Only call hooks at the top level (not inside loops, conditions, or nested functions)
2. Only call hooks from React function components or custom hooks
3. Hook names must start with "use"

**Q: What is the difference between useEffect and useLayoutEffect?**
A: `useEffect` runs asynchronously after the browser has painted, while `useLayoutEffect` runs synchronously before the browser paints. Use `useLayoutEffect` when you need to measure DOM elements or prevent visual flickering.

### 3. Performance

**Q: How do you optimize React performance?**
A:

1. Use `React.memo` for component memoization
2. Use `useCallback` and `useMemo` for expensive calculations
3. Implement code splitting with `React.lazy` and `Suspense`
4. Use virtualization for large lists
5. Optimize bundle size with tree shaking

### 4. State Management

**Q: When would you use Context vs Redux?**
A: Use Context for simple state that doesn't change frequently and is shared across a few components. Use Redux for complex state management, when you need time-travel debugging, or when state changes frequently.

## Coding Challenges

### 1. Implement a Custom Hook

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
```

### 2. Create a Modal Component

```jsx
function Modal({ isOpen, onClose, title, children }) {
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
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
```

### 3. Implement Infinite Scroll

```jsx
function InfiniteScroll({ items, onLoadMore, hasMore, loading }) {
  const observerRef = useRef();
  const lastElementRef = useCallback(
    (node) => {
      if (loading) return;

      if (observerRef.current) {
        observerRef.current.disconnect();
      }

      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          onLoadMore();
        }
      });

      if (node) {
        observerRef.current.observe(node);
      }
    },
    [loading, hasMore, onLoadMore]
  );

  return (
    <div>
      {items.map((item, index) => {
        if (items.length === index + 1) {
          return (
            <div key={item.id} ref={lastElementRef}>
              {item.name}
            </div>
          );
        } else {
          return <div key={item.id}>{item.name}</div>;
        }
      })}
      {loading && <div>Loading...</div>}
    </div>
  );
}
```

## System Design Questions

### 1. Design a Real-time Chat Application

**Key Components:**

- WebSocket connection for real-time messaging
- User authentication and authorization
- Message persistence and history
- Online/offline status tracking
- File sharing capabilities

**State Management:**

```jsx
{
  auth: {
    user: null,
    isAuthenticated: false
  },
  chat: {
    messages: [],
    channels: [],
    users: [],
    currentChannel: null,
    typing: []
  }
}
```

### 2. Design an E-commerce Product Page

**Key Features:**

- Product details and image gallery
- Add to cart functionality
- Reviews and ratings system
- Related products
- Stock management

**Component Structure:**

```jsx
ProductPage
├── ProductGallery
├── ProductDetails
│   ├── VariantSelector
│   ├── QuantitySelector
│   └── AddToCartButton
├── ProductDescription
├── ReviewsSection
└── RelatedProducts
```

## Behavioral Questions

### 1. Problem-Solving Approach

- How do you debug complex React applications?
- How do you handle conflicting requirements?
- How do you approach learning new technologies?

### 2. Team Collaboration

- How do you ensure code quality in a team?
- How do you handle disagreements with team members?
- How do you mentor junior developers?

### 3. Learning and Growth

- How do you stay updated with React and frontend technologies?
- How do you handle learning new technologies quickly?
- What's your approach to continuous learning?

## Interview Tips

### 1. Before the Interview

- Review React fundamentals and latest features
- Practice coding challenges
- Prepare examples from past projects
- Research the company and tech stack

### 2. During the Interview

- Think aloud while solving problems
- Ask clarifying questions
- Start with simple solutions and optimize
- Consider edge cases and error handling
- Be honest about what you don't know

### 3. Common Mistakes to Avoid

- Not understanding the problem before coding
- Ignoring performance considerations
- Not testing your code
- Being too quiet during pair programming
- Not asking questions about requirements

## Resources

### 1. Official Documentation

- [React Official Documentation](https://react.dev/)
- [React Hooks Documentation](https://react.dev/reference/react)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)

### 2. Practice Platforms

- [React Challenges](https://react-challenges.vercel.app/)
- [Frontend Mentor](https://www.frontendmentor.io/)
- [CodeSandbox](https://codesandbox.io/)

### 3. Advanced Topics

- React Concurrent Features
- React Server Components
- React Suspense
- Performance optimization techniques

---

This guide covers the essential topics for React interviews. Focus on understanding concepts deeply and practice implementing solutions to common problems. Good luck with your interview!
