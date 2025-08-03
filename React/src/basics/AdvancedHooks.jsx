import React, { useState, useReducer, useCallback, useMemo, useRef, useEffect } from 'react';

// ============================================================================
// USEREDUCER EXAMPLES
// ============================================================================

// Simple Counter with useReducer
export function CounterWithReducer() {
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

  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <div>
      <h2>Counter with useReducer</h2>
      <p>Count: {state.count}</p>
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

// Complex Todo App with useReducer
export function TodoAppWithReducer() {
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

// ============================================================================
// USECALLBACK EXAMPLES
// ============================================================================

// Parent Component with useCallback
export function ParentComponent() {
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
      <h2>Parent Component with useCallback</h2>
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

// Child Component (memoized)
export const ChildComponent = React.memo(({ onButtonClick }) => {
  console.log('ChildComponent rendered');
  
  return (
    <button onClick={onButtonClick}>
      Click me
    </button>
  );
});

// Search Component with useCallback
export function SearchComponent() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = useCallback(async (searchQuery) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      const mockResults = [
        { id: 1, title: `Result 1 for "${searchQuery}"` },
        { id: 2, title: `Result 2 for "${searchQuery}"` },
        { id: 3, title: `Result 3 for "${searchQuery}"` }
      ];
      setResults(mockResults);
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
      <h2>Search Component with useCallback</h2>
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

// ============================================================================
// USEMEMO EXAMPLES
// ============================================================================

// Expensive Calculation with useMemo
export function ExpensiveCalculation({ numbers }) {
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
      <h2>Expensive Calculation with useMemo</h2>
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

// User List with useMemo
export function UserList({ users, searchTerm, sortBy }) {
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
      <h2>User List with useMemo</h2>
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

// Data Visualization with useMemo
export function DataVisualization({ data, filters }) {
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
      average: filteredData.length > 0 
        ? filteredData.reduce((sum, item) => sum + item.value, 0) / filteredData.length 
        : 0,
      max: filteredData.length > 0 ? Math.max(...filteredData.map(item => item.value)) : 0,
      min: filteredData.length > 0 ? Math.min(...filteredData.map(item => item.value)) : 0
    };
  }, [filteredData]);

  return (
    <div>
      <h2>Data Visualization with useMemo</h2>
      <h3>Statistics</h3>
      <p>Total: {statistics.total}</p>
      <p>Average: {statistics.average.toFixed(2)}</p>
      <p>Max: {statistics.max}</p>
      <p>Min: {statistics.min}</p>
      
      <div>
        <h4>Filtered Data:</h4>
        <ul>
          {filteredData.map(item => (
            <li key={item.id}>
              {item.name}: {item.value} ({item.category})
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ============================================================================
// USEREF EXAMPLES
// ============================================================================

// Text Input with Focus
export function TextInputWithFocus() {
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
      <h2>Text Input with useRef</h2>
      <input ref={inputRef} type="text" placeholder="This will be focused" />
      <button onClick={handleClick}>Focus Input</button>
    </div>
  );
}

// Counter with Previous Value
export function CounterWithPrevious() {
  const [count, setCount] = useState(0);
  const prevCountRef = useRef();

  useEffect(() => {
    prevCountRef.current = count;
  });

  const prevCount = prevCountRef.current;

  return (
    <div>
      <h2>Counter with Previous Value</h2>
      <p>Current: {count}</p>
      <p>Previous: {prevCount}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}

// Timer with useRef
export function Timer() {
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
      <h2>Timer with useRef</h2>
      <p>Timer: {count}</p>
      <button onClick={startTimer}>Start</button>
      <button onClick={stopTimer}>Stop</button>
      <button onClick={resetTimer}>Reset</button>
    </div>
  );
}

// DOM Measurements with useRef
export function ResizableComponent() {
  const [width, setWidth] = useState(200);
  const [height, setHeight] = useState(100);
  const elementRef = useRef(null);

  const updateSize = () => {
    if (elementRef.current) {
      const rect = elementRef.current.getBoundingClientRect();
      setWidth(rect.width);
      setHeight(rect.height);
    }
  };

  useEffect(() => {
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  return (
    <div>
      <h2>DOM Measurements with useRef</h2>
      <div
        ref={elementRef}
        style={{
          width: '200px',
          height: '100px',
          backgroundColor: 'lightblue',
          resize: 'both',
          overflow: 'auto',
          border: '1px solid #ccc'
        }}
      >
        Resize me!
      </div>
      <p>Width: {width}px, Height: {height}px</p>
    </div>
  );
}

// ============================================================================
// PERFORMANCE OPTIMIZATION EXAMPLES
// ============================================================================

// Optimized Component
export function OptimizedComponent({ items, onItemClick }) {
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
      <h2>Optimized Component</h2>
      <p>Total: {expensiveValue}</p>
      {items.map(item => (
        <Item key={item.id} item={item} onClick={handleClick} />
      ))}
    </div>
  );
}

// Memoized Item Component
export const Item = React.memo(({ item, onClick }) => {
  console.log(`Item ${item.id} rendered`);
  
  return (
    <div>
      <span>{item.name}: {item.value}</span>
      <button onClick={() => onClick(item.id)}>Click</button>
    </div>
  );
});

// Search with Debouncing
export function SearchWithDebouncing() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const searchTimeoutRef = useRef(null);
  const abortControllerRef = useRef(null);

  const performSearch = useCallback(async (searchQuery) => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      const mockResults = [
        { id: 1, title: `Result 1 for "${searchQuery}"` },
        { id: 2, title: `Result 2 for "${searchQuery}"` },
        { id: 3, title: `Result 3 for "${searchQuery}"` }
      ];
      setResults(mockResults);
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Search failed:', error);
        setResults([]);
      }
    }
  }, []);

  const handleInputChange = useCallback((e) => {
    const value = e.target.value;
    setQuery(value);

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Set new timeout for debounced search
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(value);
    }, 300);
  }, [performSearch]);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return (
    <div>
      <h2>Search with Debouncing</h2>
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

// ============================================================================
// MAIN DEMO COMPONENT
// ============================================================================

export function AdvancedHooksDemo() {
  const [activeTab, setActiveTab] = useState('reducer');

  const tabs = [
    { id: 'reducer', label: 'useReducer' },
    { id: 'callback', label: 'useCallback' },
    { id: 'memo', label: 'useMemo' },
    { id: 'ref', label: 'useRef' },
    { id: 'performance', label: 'Performance' }
  ];

  const sampleUsers = [
    { id: 1, name: 'Alice', email: 'alice@example.com', age: 25 },
    { id: 2, name: 'Bob', email: 'bob@example.com', age: 30 },
    { id: 3, name: 'Charlie', email: 'charlie@example.com', age: 35 }
  ];

  const sampleData = [
    { id: 1, name: 'Item 1', value: 10, category: 'A' },
    { id: 2, name: 'Item 2', value: 20, category: 'B' },
    { id: 3, name: 'Item 3', value: 15, category: 'A' }
  ];

  const sampleItems = [
    { id: 1, name: 'Item 1', value: 10 },
    { id: 2, name: 'Item 2', value: 20 },
    { id: 3, name: 'Item 3', value: 15 }
  ];

  return (
    <div className="advanced-hooks-demo">
      <h1>Advanced React Hooks Examples</h1>
      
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
        {activeTab === 'reducer' && (
          <div className="reducer-examples">
            <h2>useReducer Examples</h2>
            <CounterWithReducer />
            <hr />
            <TodoAppWithReducer />
          </div>
        )}

        {activeTab === 'callback' && (
          <div className="callback-examples">
            <h2>useCallback Examples</h2>
            <ParentComponent />
            <hr />
            <SearchComponent />
          </div>
        )}

        {activeTab === 'memo' && (
          <div className="memo-examples">
            <h2>useMemo Examples</h2>
            <ExpensiveCalculation numbers={[1, 2, 3, 4, 5]} />
            <hr />
            <UserList 
              users={sampleUsers} 
              searchTerm="" 
              sortBy="name" 
            />
            <hr />
            <DataVisualization 
              data={sampleData}
              filters={[]}
            />
          </div>
        )}

        {activeTab === 'ref' && (
          <div className="ref-examples">
            <h2>useRef Examples</h2>
            <TextInputWithFocus />
            <hr />
            <CounterWithPrevious />
            <hr />
            <Timer />
            <hr />
            <ResizableComponent />
          </div>
        )}

        {activeTab === 'performance' && (
          <div className="performance-examples">
            <h2>Performance Optimization Examples</h2>
            <OptimizedComponent 
              items={sampleItems}
              onItemClick={(id) => console.log('Item clicked:', id)}
            />
            <hr />
            <SearchWithDebouncing />
          </div>
        )}
      </div>
    </div>
  );
}

export default AdvancedHooksDemo; 