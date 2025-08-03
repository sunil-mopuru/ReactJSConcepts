# React Performance Optimization

## Table of Contents

1. [Introduction to React Performance](#introduction-to-react-performance)
2. [Understanding Re-rendering](#understanding-re-rendering)
3. [React.memo for Component Memoization](#reactmemo-for-component-memoization)
4. [useMemo Hook](#usememo-hook)
5. [useCallback Hook](#usecallback-hook)
6. [Performance Monitoring Tools](#performance-monitoring-tools)
7. [Best Practices](#best-practices)
8. [Real-world Examples](#real-world-examples)
9. [Exercises](#exercises)

## Introduction to React Performance

React performance optimization is crucial for building fast, responsive applications. Understanding when and why components re-render is the foundation of performance optimization.

### Why Performance Matters

- **User Experience**: Faster apps feel more responsive
- **SEO**: Page load speed affects search rankings
- **Mobile Performance**: Limited resources on mobile devices
- **Scalability**: Performance issues compound as apps grow

### React's Rendering Process

1. **State/Props Change**: Component receives new props or state changes
2. **Re-render Trigger**: React schedules a re-render
3. **Virtual DOM**: React creates new virtual DOM tree
4. **Diffing**: React compares with previous virtual DOM
5. **Reconciliation**: React updates actual DOM efficiently

## Understanding Re-rendering

### When Components Re-render

```jsx
// Parent component re-renders
function Parent() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
      <ChildComponent /> {/* Re-renders when Parent re-renders */}
    </div>
  );
}

// Child component
function ChildComponent() {
  console.log("ChildComponent rendered");
  return <div>I'm a child component</div>;
}
```

### Props Changes Trigger Re-renders

```jsx
function Parent() {
  const [user, setUser] = useState({ name: "John", age: 30 });

  return (
    <div>
      <button onClick={() => setUser({ ...user, age: user.age + 1 })}>
        Increment Age
      </button>
      <UserProfile user={user} /> {/* Re-renders when user object changes */}
    </div>
  );
}

function UserProfile({ user }) {
  console.log("UserProfile rendered");
  return (
    <div>
      <h2>{user.name}</h2>
      <p>Age: {user.age}</p>
    </div>
  );
}
```

### Object and Array References

```jsx
function Parent() {
  const [count, setCount] = useState(0);

  // ❌ Bad: New object created on every render
  const user = { name: "John", age: 30 };

  // ❌ Bad: New array created on every render
  const items = [1, 2, 3, 4, 5];

  // ✅ Good: Memoized object
  const memoizedUser = useMemo(() => ({ name: "John", age: 30 }), []);

  // ✅ Good: Memoized array
  const memoizedItems = useMemo(() => [1, 2, 3, 4, 5], []);

  return (
    <div>
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
      <UserProfile user={memoizedUser} />
      <ItemList items={memoizedItems} />
    </div>
  );
}
```

## React.memo for Component Memoization

`React.memo` is a higher-order component that memoizes your component, preventing unnecessary re-renders when props haven't changed.

### Basic Usage

```jsx
import React from "react";

const ExpensiveComponent = React.memo(function ExpensiveComponent({ data }) {
  console.log("ExpensiveComponent rendered");

  // Expensive computation
  const processedData = data.map((item) => item * 2);

  return (
    <div>
      {processedData.map((item, index) => (
        <div key={index}>{item}</div>
      ))}
    </div>
  );
});

function Parent() {
  const [count, setCount] = useState(0);
  const [data, setData] = useState([1, 2, 3, 4, 5]);

  return (
    <div>
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
      <ExpensiveComponent data={data} />
    </div>
  );
}
```

### Custom Comparison Function

```jsx
const UserProfile = React.memo(
  function UserProfile({ user, onUpdate }) {
    console.log("UserProfile rendered");

    return (
      <div>
        <h2>{user.name}</h2>
        <p>Age: {user.age}</p>
        <button onClick={() => onUpdate(user.id)}>Update</button>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison function
    return (
      prevProps.user.id === nextProps.user.id &&
      prevProps.user.name === nextProps.user.name &&
      prevProps.user.age === nextProps.user.age
    );
  }
);
```

### When to Use React.memo

```jsx
// ✅ Good: Expensive component with stable props
const ExpensiveChart = React.memo(function ExpensiveChart({ data }) {
  // Complex chart rendering
  return <div>Chart with {data.length} data points</div>;
});

// ✅ Good: Component that rarely changes
const Header = React.memo(function Header({ title }) {
  return <h1>{title}</h1>;
});

// ❌ Bad: Simple component with frequently changing props
const SimpleText = React.memo(function SimpleText({ text }) {
  return <p>{text}</p>; // Overhead of memoization > benefit
});

// ❌ Bad: Component with unstable props
const UserList = React.memo(function UserList({ users, onUserClick }) {
  return (
    <div>
      {users.map((user) => (
        <div key={user.id} onClick={() => onUserClick(user)}>
          {user.name}
        </div>
      ))}
    </div>
  );
}); // onUserClick function changes on every render
```

## useMemo Hook

`useMemo` memoizes the result of expensive calculations, preventing them from running on every render.

### Basic Usage

```jsx
function ExpensiveCalculation({ numbers }) {
  const [count, setCount] = useState(0);

  // ❌ Bad: Expensive calculation runs on every render
  const expensiveResult = numbers.reduce((sum, num) => {
    console.log("Expensive calculation running");
    return sum + num * 2;
  }, 0);

  // ✅ Good: Memoized expensive calculation
  const memoizedResult = useMemo(() => {
    console.log("Expensive calculation running");
    return numbers.reduce((sum, num) => sum + num * 2, 0);
  }, [numbers]); // Only recalculates when numbers change

  return (
    <div>
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
      <p>Expensive Result: {memoizedResult}</p>
    </div>
  );
}
```

### Memoizing Objects and Arrays

```jsx
function UserList({ users, filterText }) {
  const [sortOrder, setSortOrder] = useState("asc");

  // Memoized filtered and sorted users
  const processedUsers = useMemo(() => {
    console.log("Processing users");

    let filtered = users.filter((user) =>
      user.name.toLowerCase().includes(filterText.toLowerCase())
    );

    return filtered.sort((a, b) => {
      if (sortOrder === "asc") {
        return a.name.localeCompare(b.name);
      } else {
        return b.name.localeCompare(a.name);
      }
    });
  }, [users, filterText, sortOrder]);

  // Memoized user stats
  const userStats = useMemo(() => {
    return {
      total: processedUsers.length,
      active: processedUsers.filter((u) => u.active).length,
      averageAge:
        processedUsers.reduce((sum, u) => sum + u.age, 0) /
        processedUsers.length,
    };
  }, [processedUsers]);

  return (
    <div>
      <button
        onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
      >
        Sort: {sortOrder}
      </button>
      <div>
        <p>Total: {userStats.total}</p>
        <p>Active: {userStats.active}</p>
        <p>Average Age: {userStats.averageAge.toFixed(1)}</p>
      </div>
      {processedUsers.map((user) => (
        <div key={user.id}>{user.name}</div>
      ))}
    </div>
  );
}
```

### Complex Calculations

```jsx
function DataVisualization({ data, width, height }) {
  // Memoized chart configuration
  const chartConfig = useMemo(() => {
    const maxValue = Math.max(...data);
    const minValue = Math.min(...data);

    return {
      scale: height / (maxValue - minValue),
      offset: minValue,
      points: data.map((value, index) => ({
        x: (index / (data.length - 1)) * width,
        y: height - ((value - minValue) / (maxValue - minValue)) * height,
      })),
    };
  }, [data, width, height]);

  // Memoized SVG path
  const pathData = useMemo(() => {
    if (chartConfig.points.length === 0) return "";

    return chartConfig.points
      .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
      .join(" ");
  }, [chartConfig.points]);

  return (
    <svg width={width} height={height}>
      <path d={pathData} stroke="blue" strokeWidth="2" fill="none" />
    </svg>
  );
}
```

## useCallback Hook

`useCallback` memoizes functions, preventing them from being recreated on every render.

### Basic Usage

```jsx
function Parent() {
  const [count, setCount] = useState(0);
  const [users, setUsers] = useState([]);

  // ❌ Bad: Function recreated on every render
  const handleUserClick = (user) => {
    console.log("User clicked:", user.name);
  };

  // ✅ Good: Memoized function
  const memoizedHandleUserClick = useCallback((user) => {
    console.log("User clicked:", user.name);
  }, []); // Empty dependency array - function never changes

  return (
    <div>
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
      <UserList users={users} onUserClick={memoizedHandleUserClick} />
    </div>
  );
}

const UserList = React.memo(function UserList({ users, onUserClick }) {
  return (
    <div>
      {users.map((user) => (
        <div key={user.id} onClick={() => onUserClick(user)}>
          {user.name}
        </div>
      ))}
    </div>
  );
});
```

### Functions with Dependencies

```jsx
function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all");

  // Function depends on filter state
  const addTodo = useCallback((text) => {
    setTodos((prev) => [...prev, { id: Date.now(), text, completed: false }]);
  }, []); // No dependencies - setTodos is stable

  // Function depends on todos state
  const toggleTodo = useCallback((id) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }, []); // No dependencies - setTodos is stable

  // Function depends on filter state
  const filteredTodos = useCallback(() => {
    switch (filter) {
      case "active":
        return todos.filter((todo) => !todo.completed);
      case "completed":
        return todos.filter((todo) => todo.completed);
      default:
        return todos;
    }
  }, [todos, filter]); // Depends on todos and filter

  return (
    <div>
      <div>
        <button onClick={() => setFilter("all")}>All</button>
        <button onClick={() => setFilter("active")}>Active</button>
        <button onClick={() => setFilter("completed")}>Completed</button>
      </div>
      <TodoList todos={filteredTodos()} onToggle={toggleTodo} onAdd={addTodo} />
    </div>
  );
}
```

### Event Handlers with Parameters

```jsx
function ProductList({ products }) {
  const [cart, setCart] = useState([]);

  // Memoized add to cart function
  const addToCart = useCallback((productId, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prev, { productId, quantity }];
      }
    });
  }, []);

  // Memoized remove from cart function
  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  return (
    <div>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={addToCart}
          onRemoveFromCart={removeFromCart}
        />
      ))}
    </div>
  );
}

const ProductCard = React.memo(function ProductCard({
  product,
  onAddToCart,
  onRemoveFromCart,
}) {
  return (
    <div>
      <h3>{product.name}</h3>
      <p>${product.price}</p>
      <button onClick={() => onAddToCart(product.id)}>Add to Cart</button>
      <button onClick={() => onRemoveFromCart(product.id)}>Remove</button>
    </div>
  );
});
```

## Performance Monitoring Tools

### React DevTools Profiler

```jsx
import { Profiler } from "react";

function App() {
  const onRenderCallback = (
    id,
    phase,
    actualDuration,
    baseDuration,
    startTime,
    commitTime
  ) => {
    console.log({
      id,
      phase,
      actualDuration,
      baseDuration,
      startTime,
      commitTime,
    });
  };

  return (
    <Profiler id="App" onRender={onRenderCallback}>
      <YourApp />
    </Profiler>
  );
}
```

### Why Did You Render

```jsx
// Install: npm install @welldone-software/why-did-you-render

// In your app entry point
if (process.env.NODE_ENV === "development") {
  const whyDidYouRender = require("@welldone-software/why-did-you-render");
  whyDidYouRender(React, {
    trackAllPureComponents: true,
  });
}

// In your component
MyComponent.whyDidYouRender = true;
```

### Performance Monitoring Hook

```jsx
function usePerformanceMonitor(componentName) {
  const renderCount = useRef(0);
  const lastRenderTime = useRef(Date.now());

  useEffect(() => {
    renderCount.current += 1;
    const now = Date.now();
    const timeSinceLastRender = now - lastRenderTime.current;

    console.log(`${componentName} rendered ${renderCount.current} times`);
    console.log(`Time since last render: ${timeSinceLastRender}ms`);

    lastRenderTime.current = now;
  });

  return renderCount.current;
}

function MyComponent() {
  const renderCount = usePerformanceMonitor("MyComponent");

  return <div>Rendered {renderCount} times</div>;
}
```

## Best Practices

### 1. Avoid Premature Optimization

```jsx
// ❌ Don't optimize everything
const SimpleComponent = React.memo(function SimpleComponent({ text }) {
  return <p>{text}</p>; // Overhead > benefit
});

// ✅ Only optimize when needed
const ExpensiveComponent = React.memo(function ExpensiveComponent({ data }) {
  const result = expensiveCalculation(data);
  return <div>{result}</div>;
});
```

### 2. Use Stable References

```jsx
function Parent() {
  const [count, setCount] = useState(0);

  // ❌ Bad: New object on every render
  const config = { theme: "dark", language: "en" };

  // ✅ Good: Stable reference
  const config = useMemo(() => ({ theme: "dark", language: "en" }), []);

  // ✅ Good: Move outside component
  const staticConfig = { theme: "dark", language: "en" };

  return <Child config={config} />;
}
```

### 3. Optimize Lists

```jsx
function UserList({ users }) {
  // ✅ Good: Memoized list items
  const userItems = useMemo(
    () => users.map((user) => <UserItem key={user.id} user={user} />),
    [users]
  );

  return <div>{userItems}</div>;
}

// ✅ Good: Memoized list item component
const UserItem = React.memo(function UserItem({ user }) {
  return (
    <div>
      <h3>{user.name}</h3>
      <p>{user.email}</p>
    </div>
  );
});
```

### 4. Avoid Inline Functions and Objects

```jsx
function Parent() {
  const [count, setCount] = useState(0);

  // ❌ Bad: Inline function
  return (
    <Child onClick={() => console.log("clicked")} style={{ color: "red" }} />
  );

  // ✅ Good: Memoized function and style
  const handleClick = useCallback(() => {
    console.log("clicked");
  }, []);

  const childStyle = useMemo(() => ({ color: "red" }), []);

  return <Child onClick={handleClick} style={childStyle} />;
}
```

### 5. Use React.lazy for Code Splitting

```jsx
// Lazy load expensive components
const ExpensiveChart = React.lazy(() => import("./ExpensiveChart"));

function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>
      <Suspense fallback={<div>Loading chart...</div>}>
        <ExpensiveChart />
      </Suspense>
    </div>
  );
}
```

## Real-world Examples

### Optimized Data Table

```jsx
function DataTable({ data, columns, sortBy, onSort }) {
  // Memoized sorted data
  const sortedData = useMemo(() => {
    if (!sortBy) return data;

    return [...data].sort((a, b) => {
      const aValue = a[sortBy.field];
      const bValue = b[sortBy.field];

      if (sortBy.direction === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }, [data, sortBy]);

  // Memoized column headers
  const columnHeaders = useMemo(
    () =>
      columns.map((column) => (
        <TableHeader
          key={column.key}
          column={column}
          sortBy={sortBy}
          onSort={onSort}
        />
      )),
    [columns, sortBy, onSort]
  );

  // Memoized table rows
  const tableRows = useMemo(
    () =>
      sortedData.map((row) => (
        <TableRow key={row.id} row={row} columns={columns} />
      )),
    [sortedData, columns]
  );

  return (
    <table>
      <thead>
        <tr>{columnHeaders}</tr>
      </thead>
      <tbody>{tableRows}</tbody>
    </table>
  );
}

const TableHeader = React.memo(function TableHeader({
  column,
  sortBy,
  onSort,
}) {
  const handleClick = useCallback(() => {
    onSort(column.key);
  }, [column.key, onSort]);

  return (
    <th onClick={handleClick}>
      {column.label}
      {sortBy?.field === column.key && (
        <span>{sortBy.direction === "asc" ? " ↑" : " ↓"}</span>
      )}
    </th>
  );
});

const TableRow = React.memo(function TableRow({ row, columns }) {
  const cells = useMemo(
    () => columns.map((column) => <td key={column.key}>{row[column.key]}</td>),
    [row, columns]
  );

  return <tr>{cells}</tr>;
});
```

### Optimized Form with Validation

```jsx
function UserForm({ user, onSubmit }) {
  const [formData, setFormData] = useState(user || {});
  const [errors, setErrors] = useState({});

  // Memoized validation function
  const validateForm = useCallback((data) => {
    const newErrors = {};

    if (!data.name?.trim()) {
      newErrors.name = "Name is required";
    }

    if (!data.email?.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      newErrors.email = "Invalid email format";
    }

    if (data.age && (data.age < 0 || data.age > 120)) {
      newErrors.age = "Age must be between 0 and 120";
    }

    return newErrors;
  }, []);

  // Memoized submit handler
  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();

      const validationErrors = validateForm(formData);
      setErrors(validationErrors);

      if (Object.keys(validationErrors).length === 0) {
        onSubmit(formData);
      }
    },
    [formData, validateForm, onSubmit]
  );

  // Memoized change handler
  const handleChange = useCallback(
    (field, value) => {
      setFormData((prev) => ({ ...prev, [field]: value }));

      // Clear error when user starts typing
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: "" }));
      }
    },
    [errors]
  );

  // Memoized form fields
  const formFields = useMemo(
    () => [
      { name: "name", label: "Name", type: "text" },
      { name: "email", label: "Email", type: "email" },
      { name: "age", label: "Age", type: "number" },
    ],
    []
  );

  return (
    <form onSubmit={handleSubmit}>
      {formFields.map((field) => (
        <FormField
          key={field.name}
          field={field}
          value={formData[field.name] || ""}
          error={errors[field.name]}
          onChange={handleChange}
        />
      ))}
      <button type="submit">Submit</button>
    </form>
  );
}

const FormField = React.memo(function FormField({
  field,
  value,
  error,
  onChange,
}) {
  const handleChange = useCallback(
    (e) => {
      onChange(field.name, e.target.value);
    },
    [field.name, onChange]
  );

  return (
    <div>
      <label>{field.label}:</label>
      <input type={field.type} value={value} onChange={handleChange} />
      {error && <span style={{ color: "red" }}>{error}</span>}
    </div>
  );
});
```

## Exercises

### Exercise 1: Optimize a Counter Component

Create a counter component that displays multiple counters and optimize it to prevent unnecessary re-renders.

```jsx
// Your solution here
```

### Exercise 2: Memoize Expensive Calculations

Create a component that performs expensive calculations and use `useMemo` to optimize it.

```jsx
// Your solution here
```

### Exercise 3: Optimize Event Handlers

Create a list component with event handlers and use `useCallback` to optimize performance.

```jsx
// Your solution here
```

### Exercise 4: Performance Monitoring

Create a custom hook to monitor component performance and use it to identify optimization opportunities.

```jsx
// Your solution here
```

### Exercise 5: Real-world Optimization

Take an existing component from your project and apply the performance optimization techniques learned in this module.

```jsx
// Your solution here
```

---

This module covers the essential aspects of React performance optimization. Understanding when and how to use these techniques will help you build faster, more responsive React applications. Remember to always measure performance before and after optimizations to ensure they're providing real benefits.
