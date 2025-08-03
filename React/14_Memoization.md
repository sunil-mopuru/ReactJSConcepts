# Memoization in React

## Table of Contents
1. [Introduction to Memoization](#introduction-to-memoization)
2. [React.memo](#reactmemo)
3. [useMemo Hook](#usememo-hook)
4. [useCallback Hook](#usecallback-hook)
5. [Memoization Patterns](#memoization-patterns)
6. [Performance Considerations](#performance-considerations)
7. [Best Practices](#best-practices)
8. [Real-world Examples](#real-world-examples)
9. [Exercises](#exercises)

## Introduction to Memoization

Memoization is a technique that stores the results of expensive function calls and returns the cached result when the same inputs occur again. In React, memoization helps prevent unnecessary re-renders and expensive recalculations.

### Why Memoization Matters
- **Performance**: Avoid expensive recalculations
- **User Experience**: Smoother interactions
- **Resource Efficiency**: Reduce CPU and memory usage
- **Scalability**: Better performance as apps grow

## React.memo

`React.memo` is a higher-order component that memoizes your component, preventing re-renders when props haven't changed.

### Basic Usage
```jsx
import React from 'react';

const ExpensiveComponent = React.memo(function ExpensiveComponent({ data, onUpdate }) {
  console.log('ExpensiveComponent rendered');
  
  const processedData = data.map(item => ({
    ...item,
    processed: item.value * 2 + item.offset
  }));
  
  return (
    <div>
      {processedData.map((item, index) => (
        <div key={index}>
          <span>{item.name}: {item.processed}</span>
          <button onClick={() => onUpdate(item.id)}>Update</button>
        </div>
      ))}
    </div>
  );
});
```

### Custom Comparison Function
```jsx
const UserProfile = React.memo(function UserProfile({ user, onUpdate }) {
  return (
    <div>
      <h2>{user.name}</h2>
      <p>Email: {user.email}</p>
      <p>Age: {user.age}</p>
      <button onClick={() => onUpdate(user.id)}>Update</button>
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.user.id === nextProps.user.id &&
    prevProps.user.name === nextProps.user.name &&
    prevProps.user.email === nextProps.user.email &&
    prevProps.user.age === nextProps.user.age
  );
});
```

## useMemo Hook

`useMemo` memoizes the result of expensive calculations, preventing them from running on every render.

### Basic Usage
```jsx
function ExpensiveCalculation({ numbers, multiplier }) {
  const [count, setCount] = useState(0);
  
  const memoizedResult = useMemo(() => {
    console.log('Expensive calculation running');
    return numbers.reduce((sum, num) => sum + (num * multiplier), 0);
  }, [numbers, multiplier]);
  
  return (
    <div>
      <button onClick={() => setCount(count + 1)}>
        Count: {count}
      </button>
      <p>Expensive Result: {memoizedResult}</p>
    </div>
  );
}
```

### Memoizing Objects and Arrays
```jsx
function UserList({ users, filterText, sortBy }) {
  const processedUsers = useMemo(() => {
    console.log('Processing users');
    
    let filtered = users.filter(user => 
      user.name.toLowerCase().includes(filterText.toLowerCase())
    );
    
    return filtered.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      } else if (sortBy === 'age') {
        return a.age - b.age;
      }
      return 0;
    });
  }, [users, filterText, sortBy]);
  
  const userStats = useMemo(() => {
    return {
      total: processedUsers.length,
      active: processedUsers.filter(u => u.active).length,
      averageAge: processedUsers.reduce((sum, u) => sum + u.age, 0) / processedUsers.length
    };
  }, [processedUsers]);
  
  return (
    <div>
      <p>Total: {userStats.total}</p>
      <p>Active: {userStats.active}</p>
      <p>Average Age: {userStats.averageAge.toFixed(1)}</p>
      {processedUsers.map(user => (
        <div key={user.id}>{user.name}</div>
      ))}
    </div>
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
  
  const memoizedHandleUserClick = useCallback((user) => {
    console.log('User clicked:', user.name);
    setUsers(prev => prev.map(u => 
      u.id === user.id ? { ...u, selected: !u.selected } : u
    ));
  }, []);
  
  return (
    <div>
      <button onClick={() => setCount(count + 1)}>
        Count: {count}
      </button>
      <UserList users={users} onUserClick={memoizedHandleUserClick} />
    </div>
  );
}

const UserList = React.memo(function UserList({ users, onUserClick }) {
  return (
    <div>
      {users.map(user => (
        <div key={user.id} onClick={() => onUserClick(user)}>
          {user.name} {user.selected ? '(Selected)' : ''}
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
  const [filter, setFilter] = useState('all');
  const [searchText, setSearchText] = useState('');
  
  const addTodo = useCallback((text) => {
    setTodos(prev => [...prev, { 
      id: Date.now(), 
      text, 
      completed: false
    }]);
  }, []);
  
  const toggleTodo = useCallback((id) => {
    setTodos(prev => 
      prev.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }, []);
  
  const filteredTodos = useCallback(() => {
    let filtered = todos;
    
    if (searchText) {
      filtered = filtered.filter(todo => 
        todo.text.toLowerCase().includes(searchText.toLowerCase())
      );
    }
    
    switch (filter) {
      case 'active':
        filtered = filtered.filter(todo => !todo.completed);
        break;
      case 'completed':
        filtered = filtered.filter(todo => todo.completed);
        break;
      default:
        break;
    }
    
    return filtered;
  }, [todos, filter, searchText]);
  
  return (
    <div>
      <TodoList 
        todos={filteredTodos()} 
        onToggle={toggleTodo}
        onAdd={addTodo}
      />
    </div>
  );
}
```

## Memoization Patterns

### Custom Memoization Hooks
```jsx
function useMemoizedValue(value, dependencies) {
  return useMemo(() => value, dependencies);
}

function useMemoizedCallback(callback, dependencies) {
  return useCallback(callback, dependencies);
}

// Usage
function MyComponent({ data, config }) {
  const memoizedData = useMemoizedValue(data, [data]);
  const memoizedConfig = useMemoizedValue(config, [config]);
  
  const handleClick = useMemoizedCallback(() => {
    console.log('Clicked');
  }, []);
  
  return <div>...</div>;
}
```

### Conditional Memoization
```jsx
function ConditionalMemoComponent({ data, shouldMemoize = true }) {
  const processedData = useMemo(() => {
    console.log('Processing data');
    return data.map(item => ({
      ...item,
      processed: item.value * 2
    }));
  }, shouldMemoize ? [data] : []); // Only memoize if shouldMemoize is true
  
  return (
    <div>
      {processedData.map((item, index) => (
        <div key={index}>{item.name}: {item.processed}</div>
      ))}
    </div>
  );
}
```

## Performance Considerations

### When Memoization Hurts Performance
```jsx
// ❌ Bad: Memoizing simple calculations
function SimpleComponent({ text }) {
  const processedText = useMemo(() => text.toUpperCase(), [text]); // Overhead > benefit
  return <div>{processedText}</div>;
}

// ✅ Good: Only memoize expensive operations
function ExpensiveComponent({ data }) {
  const processedData = useMemo(() => {
    // Complex data processing
    return data.map(item => ({
      ...item,
      calculated: complexCalculation(item)
    }));
  }, [data]);
  
  return <div>{/* render processed data */}</div>;
}
```

### Dependency Array Optimization
```jsx
// ❌ Bad: Missing dependencies
function BadComponent({ user, onUpdate }) {
  const handleClick = useCallback(() => {
    onUpdate(user.id); // user.id is used but not in dependencies
  }, [onUpdate]); // Missing user.id dependency
  
  return <button onClick={handleClick}>Update</button>;
}

// ✅ Good: Correct dependencies
function GoodComponent({ user, onUpdate }) {
  const handleClick = useCallback(() => {
    onUpdate(user.id);
  }, [user.id, onUpdate]); // All dependencies included
  
  return <button onClick={handleClick}>Update</button>;
}
```

## Best Practices

### 1. Measure Before Optimizing
```jsx
// Always measure performance before adding memoization
function MyComponent({ data }) {
  // Use React DevTools Profiler to measure render times
  // Only add memoization if there's a measurable benefit
  
  return <div>{/* render */}</div>;
}
```

### 2. Use Meaningful Names
```jsx
// ✅ Good: Descriptive names
const ExpensiveDataTable = React.memo(function ExpensiveDataTable({ data }) {
  return <div>{/* render */}</div>;
});

const memoizedCalculation = useMemo(() => {
  return performExpensiveCalculation(data);
}, [data]);
```

### 3. Group Related Memoization
```jsx
// ✅ Good: Group related memoization together
function Dashboard({ data, config }) {
  // Data processing
  const processedData = useMemo(() => {
    return processData(data, config);
  }, [data, config]);
  
  const stats = useMemo(() => {
    return calculateStats(processedData);
  }, [processedData]);
  
  // Event handlers
  const handleDataUpdate = useCallback((id, updates) => {
    // Update logic
  }, []);
  
  return <div>{/* render */}</div>;
}
```

## Real-world Examples

### Optimized Data Table
```jsx
function DataTable({ data, columns, sortBy, onSort, onRowClick }) {
  const sortedData = useMemo(() => {
    if (!sortBy) return data;
    
    return [...data].sort((a, b) => {
      const aValue = a[sortBy.field];
      const bValue = b[sortBy.field];
      
      if (sortBy.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }, [data, sortBy]);
  
  const columnHeaders = useMemo(() => 
    columns.map(column => (
      <TableHeader
        key={column.key}
        column={column}
        sortBy={sortBy}
        onSort={onSort}
      />
    )), [columns, sortBy, onSort]
  );
  
  const tableRows = useMemo(() => 
    sortedData.map(row => (
      <TableRow 
        key={row.id} 
        row={row} 
        columns={columns}
        onClick={onRowClick}
      />
    )), [sortedData, columns, onRowClick]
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

const TableHeader = React.memo(function TableHeader({ column, sortBy, onSort }) {
  const handleClick = useCallback(() => {
    onSort(column.key);
  }, [column.key, onSort]);
  
  return (
    <th onClick={handleClick}>
      {column.label}
      {sortBy?.field === column.key && (
        <span>{sortBy.direction === 'asc' ? ' ↑' : ' ↓'}</span>
      )}
    </th>
  );
});

const TableRow = React.memo(function TableRow({ row, columns, onClick }) {
  const handleClick = useCallback(() => {
    onClick?.(row);
  }, [row, onClick]);
  
  const cells = useMemo(() => 
    columns.map(column => (
      <td key={column.key}>{row[column.key]}</td>
    )), [row, columns]
  );
  
  return (
    <tr onClick={handleClick}>
      {cells}
    </tr>
  );
});
```

### Optimized Form with Validation
```jsx
function UserForm({ user, onSubmit }) {
  const [formData, setFormData] = useState(user || {});
  const [errors, setErrors] = useState({});
  
  const validateForm = useCallback((data) => {
    const newErrors = {};
    
    if (!data.name?.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!data.email?.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    return newErrors;
  }, []);
  
  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    
    if (Object.keys(validationErrors).length === 0) {
      onSubmit(formData);
    }
  }, [formData, validateForm, onSubmit]);
  
  const handleChange = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  }, [errors]);
  
  const formFields = useMemo(() => [
    { name: 'name', label: 'Name', type: 'text' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'age', label: 'Age', type: 'number' }
  ], []);
  
  return (
    <form onSubmit={handleSubmit}>
      {formFields.map(field => (
        <FormField
          key={field.name}
          field={field}
          value={formData[field.name] || ''}
          error={errors[field.name]}
          onChange={handleChange}
        />
      ))}
      <button type="submit">Submit</button>
    </form>
  );
}

const FormField = React.memo(function FormField({ field, value, error, onChange }) {
  const handleChange = useCallback((e) => {
    onChange(field.name, e.target.value);
  }, [field.name, onChange]);
  
  return (
    <div>
      <label>{field.label}:</label>
      <input
        type={field.type}
        value={value}
        onChange={handleChange}
      />
      {error && <span style={{ color: 'red' }}>{error}</span>}
    </div>
  );
});
```

## Exercises

### Exercise 1: Basic Memoization
Create a component that performs expensive calculations and use `useMemo` to optimize it.

```jsx
// Your solution here
```

### Exercise 2: Component Memoization
Create a list component with expensive rendering and use `React.memo` to optimize it.

```jsx
// Your solution here
```

### Exercise 3: Function Memoization
Create a component with event handlers and use `useCallback` to optimize performance.

```jsx
// Your solution here
```

### Exercise 4: Custom Memoization Hook
Create a custom hook that combines `useMemo` and `useCallback` for common use cases.

```jsx
// Your solution here
```

### Exercise 5: Performance Optimization
Take an existing component and apply memoization techniques to improve its performance.

```jsx
// Your solution here
```

---

This module covers the essential aspects of memoization in React. Understanding when and how to use these techniques will help you build more performant applications. Remember to always measure performance before and after applying memoization to ensure it's providing real benefits. 