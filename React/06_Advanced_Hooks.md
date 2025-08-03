# Advanced React Hooks

## Table of Contents
1. [Introduction to Advanced Hooks](#introduction-to-advanced-hooks)
2. [useReducer Hook](#usereducer-hook)
3. [useCallback Hook](#usecallback-hook)
4. [useMemo Hook](#usememo-hook)
5. [useRef Hook](#useref-hook)
6. [Hook Best Practices](#hook-best-practices)
7. [Performance Optimization](#performance-optimization)
8. [Exercises](#exercises)

## Introduction to Advanced Hooks

While `useState` and `useEffect` are the most commonly used hooks, React provides several advanced hooks that help with complex state management, performance optimization, and imperative operations.

### Advanced Hooks Overview

- **useReducer**: Complex state logic with predictable state transitions
- **useCallback**: Memoize functions to prevent unnecessary re-renders
- **useMemo**: Memoize expensive calculations
- **useRef**: Access DOM elements and persist values across renders

## useReducer Hook

`useReducer` is an alternative to `useState` for managing complex state logic. It follows the reducer pattern popularized by Redux.

### Basic useReducer Syntax

```jsx
const [state, dispatch] = useReducer(reducer, initialState);
```

### Simple Counter with useReducer

```jsx
import React, { useReducer } from 'react';

const initialState = { count: 0 };

function reducer(state, action) {
  switch (action.type) {
    case 'increment':
      return { count: state.count + 1 };
    case 'decrement':
      return { count: state.count - 1 };
    case 'reset':
      return { count: 0 };
    case 'set':
      return { count: action.payload };
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

function Counter() {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <div>
      <h2>Count: {state.count}</h2>
      <button onClick={() => dispatch({ type: 'increment' })}>
        Increment
      </button>
      <button onClick={() => dispatch({ type: 'decrement' })}>
        Decrement
      </button>
      <button onClick={() => dispatch({ type: 'reset' })}>
        Reset
      </button>
      <button onClick={() => dispatch({ type: 'set', payload: 10 })}>
        Set to 10
      </button>
    </div>
  );
}
```

### Complex State Management

```jsx
const initialState = {
  todos: [],
  filter: 'all',
  loading: false,
  error: null
};

function todoReducer(state, action) {
  switch (action.type) {
    case 'ADD_TODO':
      return {
        ...state,
        todos: [...state.todos, {
          id: Date.now(),
          text: action.payload,
          completed: false
        }]
      };
    
    case 'TOGGLE_TODO':
      return {
        ...state,
        todos: state.todos.map(todo =>
          todo.id === action.payload
            ? { ...todo, completed: !todo.completed }
            : todo
        )
      };
    
    case 'DELETE_TODO':
      return {
        ...state,
        todos: state.todos.filter(todo => todo.id !== action.payload)
      };
    
    case 'SET_FILTER':
      return {
        ...state,
        filter: action.payload
      };
    
    default:
      return state;
  }
}

function TodoApp() {
  const [state, dispatch] = useReducer(todoReducer, initialState);
  const [inputValue, setInputValue] = useState('');

  const addTodo = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      dispatch({ type: 'ADD_TODO', payload: inputValue.trim() });
      setInputValue('');
    }
  };

  const filteredTodos = state.todos.filter(todo => {
    switch (state.filter) {
      case 'active':
        return !todo.completed;
      case 'completed':
        return todo.completed;
      default:
        return true;
    }
  });

  return (
    <div>
      <h2>Todo App with useReducer</h2>
      
      <form onSubmit={addTodo}>
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add a new todo"
        />
        <button type="submit">Add</button>
      </form>

      <div>
        <button onClick={() => dispatch({ type: 'SET_FILTER', payload: 'all' })}>
          All
        </button>
        <button onClick={() => dispatch({ type: 'SET_FILTER', payload: 'active' })}>
          Active
        </button>
        <button onClick={() => dispatch({ type: 'SET_FILTER', payload: 'completed' })}>
          Completed
        </button>
      </div>

      <ul>
        {filteredTodos.map(todo => (
          <li key={todo.id}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => dispatch({ type: 'TOGGLE_TODO', payload: todo.id })}
            />
            <span style={{ textDecoration: todo.completed ? 'line-through' : 'none' }}>
              {todo.text}
            </span>
            <button onClick={() => dispatch({ type: 'DELETE_TODO', payload: todo.id })}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

## useCallback Hook

`useCallback` returns a memoized version of the callback function that only changes if one of the dependencies has changed.

### Basic useCallback Usage

```jsx
import React, { useState, useCallback } from 'react';

function ParentComponent() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState('');

  // This function will be recreated on every render
  const handleClick = () => {
    console.log('Button clicked');
  };

  // This function will only be recreated when count changes
  const handleCountClick = useCallback(() => {
    console.log('Count button clicked, count:', count);
  }, [count]);

  return (
    <div>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type to trigger re-renders"
      />
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
      
      <ChildComponent onButtonClick={handleClick} />
      <ChildComponent onButtonClick={handleCountClick} />
    </div>
  );
}

function ChildComponent({ onButtonClick }) {
  console.log('ChildComponent rendered');
  
  return (
    <button onClick={onButtonClick}>
      Click me
    </button>
  );
}
```

### useCallback for Event Handlers

```jsx
function SearchComponent() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = useCallback(async (searchQuery) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    try {
      const response = await fetch(`/api/search?q=${searchQuery}`);
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Search failed:', error);
      setResults([]);
    }
  }, []); // No dependencies

  const handleInputChange = useCallback((e) => {
    const value = e.target.value;
    setQuery(value);
    
    // Debounce search
    const timeoutId = setTimeout(() => {
      handleSearch(value);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [handleSearch]);

  return (
    <div>
      <input
        value={query}
        onChange={handleInputChange}
        placeholder="Search..."
      />
      <ul>
        {results.map(result => (
          <li key={result.id}>{result.title}</li>
        ))}
      </ul>
    </div>
  );
}
```

## useMemo Hook

`useMemo` returns a memoized value that only recalculates when its dependencies change.

### Basic useMemo Usage

```jsx
import React, { useState, useMemo } from 'react';

function ExpensiveCalculation({ numbers }) {
  const [count, setCount] = useState(0);

  // This calculation runs on every render
  const expensiveValue = numbers.reduce((sum, num) => {
    console.log('Calculating expensive value...');
    return sum + num * num;
  }, 0);

  // This calculation only runs when numbers change
  const memoizedValue = useMemo(() => {
    console.log('Calculating memoized value...');
    return numbers.reduce((sum, num) => sum + num * num, 0);
  }, [numbers]);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment (triggers re-render)
      </button>
      
      <p>Expensive Value: {expensiveValue}</p>
      <p>Memoized Value: {memoizedValue}</p>
      
      <p>Numbers: {numbers.join(', ')}</p>
    </div>
  );
}
```

### useMemo for Filtered Lists

```jsx
function UserList({ users, searchTerm, sortBy }) {
  const filteredAndSortedUsers = useMemo(() => {
    console.log('Filtering and sorting users...');
    
    let filtered = users;
    
    // Filter by search term
    if (searchTerm) {
      filtered = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Sort users
    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'email':
          return a.email.localeCompare(b.email);
        case 'age':
          return a.age - b.age;
        default:
          return 0;
      }
    });
  }, [users, searchTerm, sortBy]);

  return (
    <div>
      <ul>
        {filteredAndSortedUsers.map(user => (
          <li key={user.id}>
            {user.name} - {user.email} (Age: {user.age})
          </li>
        ))}
      </ul>
    </div>
  );
}
```

## useRef Hook

`useRef` returns a mutable ref object that persists for the full lifetime of the component.

### Basic useRef Usage

```jsx
import React, { useRef, useEffect } from 'react';

function TextInputWithFocus() {
  const inputRef = useRef(null);

  useEffect(() => {
    // Focus the input when component mounts
    inputRef.current.focus();
  }, []);

  const handleClick = () => {
    // Focus the input when button is clicked
    inputRef.current.focus();
  };

  return (
    <div>
      <input ref={inputRef} type="text" />
      <button onClick={handleClick}>Focus Input</button>
    </div>
  );
}
```

### useRef for Storing Previous Values

```jsx
function CounterWithPrevious() {
  const [count, setCount] = useState(0);
  const prevCountRef = useRef();

  useEffect(() => {
    prevCountRef.current = count;
  });

  const prevCount = prevCountRef.current;

  return (
    <div>
      <h2>Current: {count}</h2>
      <h3>Previous: {prevCount}</h3>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}
```

### useRef for Timer Management

```jsx
function Timer() {
  const [count, setCount] = useState(0);
  const intervalRef = useRef(null);

  const startTimer = () => {
    if (intervalRef.current === null) {
      intervalRef.current = setInterval(() => {
        setCount(c => c + 1);
      }, 1000);
    }
  };

  const stopTimer = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const resetTimer = () => {
    stopTimer();
    setCount(0);
  };

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return (
    <div>
      <h2>Timer: {count}</h2>
      <button onClick={startTimer}>Start</button>
      <button onClick={stopTimer}>Stop</button>
      <button onClick={resetTimer}>Reset</button>
    </div>
  );
}
```

## Hook Best Practices

### 1. Always Call Hooks at the Top Level

```jsx
// ❌ Wrong - Don't call hooks inside loops, conditions, or nested functions
function BadExample({ condition }) {
  if (condition) {
    const [count, setCount] = useState(0); // This is wrong!
  }
}

// ✅ Correct - Always call hooks at the top level
function GoodExample({ condition }) {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    if (condition) {
      // Handle condition here
    }
  }, [condition]);
}
```

### 2. Use Proper Dependencies

```jsx
// ❌ Wrong - Missing dependencies
function BadExample({ userId }) {
  const [user, setUser] = useState(null);
  
  useEffect(() => {
    fetchUser(userId).then(setUser);
  }, []); // Missing userId dependency
}

// ✅ Correct - Include all dependencies
function GoodExample({ userId }) {
  const [user, setUser] = useState(null);
  
  useEffect(() => {
    fetchUser(userId).then(setUser);
  }, [userId]); // Include userId dependency
}
```

### 3. Optimize with useCallback and useMemo

```jsx
function OptimizedComponent({ items, onItemClick }) {
  // Memoize expensive calculation
  const expensiveValue = useMemo(() => {
    return items.reduce((sum, item) => sum + item.value, 0);
  }, [items]);

  // Memoize callback to prevent child re-renders
  const handleClick = useCallback((id) => {
    onItemClick(id);
  }, [onItemClick]);

  return (
    <div>
      <p>Total: {expensiveValue}</p>
      {items.map(item => (
        <Item key={item.id} item={item} onClick={handleClick} />
      ))}
    </div>
  );
}
```

## Performance Optimization

### 1. Avoid Unnecessary Re-renders

```jsx
function ParentComponent() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState('');

  // This function is recreated on every render
  const handleClick = () => {
    console.log('Button clicked');
  };

  // This function is memoized and only changes when count changes
  const handleCountClick = useCallback(() => {
    console.log('Count:', count);
  }, [count]);

  return (
    <div>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type to trigger re-renders"
      />
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
      
      {/* This component will re-render on every parent render */}
      <ExpensiveComponent onButtonClick={handleClick} />
      
      {/* This component will only re-render when count changes */}
      <ExpensiveComponent onButtonClick={handleCountClick} />
    </div>
  );
}

const ExpensiveComponent = React.memo(({ onButtonClick }) => {
  console.log('ExpensiveComponent rendered');
  return <button onClick={onButtonClick}>Click me</button>;
});
```

### 2. Memoize Expensive Calculations

```jsx
function DataVisualization({ data, filters }) {
  // Memoize filtered data
  const filteredData = useMemo(() => {
    return data.filter(item => {
      return filters.every(filter => {
        switch (filter.type) {
          case 'category':
            return item.category === filter.value;
          case 'date':
            return item.date >= filter.value;
          case 'price':
            return item.price >= filter.min && item.price <= filter.max;
          default:
            return true;
        }
      });
    });
  }, [data, filters]);

  // Memoize aggregated statistics
  const statistics = useMemo(() => {
    return {
      total: filteredData.length,
      average: filteredData.reduce((sum, item) => sum + item.value, 0) / filteredData.length,
      max: Math.max(...filteredData.map(item => item.value)),
      min: Math.min(...filteredData.map(item => item.value))
    };
  }, [filteredData]);

  return (
    <div>
      <h3>Statistics</h3>
      <p>Total: {statistics.total}</p>
      <p>Average: {statistics.average.toFixed(2)}</p>
      <p>Max: {statistics.max}</p>
      <p>Min: {statistics.min}</p>
      
      {/* Render chart with filtered data */}
      <Chart data={filteredData} />
    </div>
  );
}
```

## Exercises

### Exercise 1: Shopping Cart with useReducer
Create a shopping cart component that:
- Uses useReducer to manage cart state
- Supports adding, removing, and updating items
- Calculates total price and item count
- Persists cart data in localStorage

### Exercise 2: Optimized List Component
Create a list component that:
- Uses useMemo for filtering and sorting
- Uses useCallback for event handlers
- Implements virtual scrolling for large lists
- Supports search and pagination

### Exercise 3: Timer with useRef
Create a timer component that:
- Uses useRef to manage intervals
- Supports start, pause, reset, and lap functionality
- Displays current time and lap times
- Persists timer state across re-renders

### Exercise 4: Search Component
Create a search component that:
- Uses useCallback for debounced search
- Uses useRef for managing timeouts
- Implements request cancellation
- Shows loading and error states

### Exercise 5: Form with Validation
Create a form component that:
- Uses useReducer for form state management
- Implements field-level validation
- Uses useCallback for event handlers
- Provides real-time validation feedback

## Summary

Advanced hooks provide powerful tools for managing complex state, optimizing performance, and creating reusable logic in React applications.

Key takeaways:
- useReducer is ideal for complex state logic with predictable transitions
- useCallback and useMemo help optimize performance by preventing unnecessary re-renders
- useRef provides access to DOM elements and persists values across renders
- Follow best practices for optimal performance and maintainability
- Use these hooks judiciously - not every component needs optimization

In the next module, we'll explore custom hooks in detail and learn how to create powerful, reusable abstractions. 