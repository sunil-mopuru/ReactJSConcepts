# Render Props vs Higher-Order Components (HOCs)

## Introduction

Render Props and Higher-Order Components (HOCs) are two popular patterns in React for sharing logic between components. Both patterns solve the same problem but with different approaches and trade-offs.

### What are Render Props?

Render Props is a pattern where a component receives a function as a prop and calls that function to render something. The function receives data or state from the component.

### What are Higher-Order Components (HOCs)?

HOCs are functions that take a component and return a new component with additional props or behavior. They wrap the original component and enhance it with new functionality.

## Basic Comparison

### Render Props Pattern

```jsx
import React, { useState } from 'react';

function Counter({ render }) {
  const [count, setCount] = useState(0);

  const increment = () => setCount(count + 1);
  const decrement = () => setCount(count - 1);

  return render({ count, increment, decrement });
}

// Usage
function App() {
  return (
    <Counter
      render={({ count, increment, decrement }) => (
        <div>
          <h2>Count: {count}</h2>
          <button onClick={increment}>+</button>
          <button onClick={decrement}>-</button>
        </div>
      )}
    />
  );
}
```

### HOC Pattern

```jsx
import React, { useState } from 'react';

function withCounter(WrappedComponent) {
  return function EnhancedComponent(props) {
    const [count, setCount] = useState(0);

    const increment = () => setCount(count + 1);
    const decrement = () => setCount(count - 1);

    return (
      <WrappedComponent
        {...props}
        count={count}
        increment={increment}
        decrement={decrement}
      />
    );
  };
}

// Usage
function CounterDisplay({ count, increment, decrement }) {
  return (
    <div>
      <h2>Count: {count}</h2>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
    </div>
  );
}

const EnhancedCounter = withCounter(CounterDisplay);

function App() {
  return <EnhancedCounter />;
}
```

## Detailed Comparison

### 1. Flexibility

**Render Props:**
- More flexible - can render anything
- Can access multiple data sources easily
- Better for dynamic rendering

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

// Flexible usage
function App() {
  return (
    <div>
      <DataFetcher url="/api/users" render={({ data, loading, error }) => {
        if (loading) return <div>Loading...</div>;
        if (error) return <div>Error: {error.message}</div>;
        return (
          <ul>
            {data.map(user => (
              <li key={user.id}>{user.name}</li>
            ))}
          </ul>
        );
      }} />
      
      <DataFetcher url="/api/posts" render={({ data, loading, error }) => {
        if (loading) return <div>Loading posts...</div>;
        if (error) return <div>Error loading posts</div>;
        return (
          <div>
            <h3>Posts</h3>
            {data.map(post => (
              <div key={post.id}>{post.title}</div>
            ))}
          </div>
        );
      }} />
    </div>
  );
}
```

**HOCs:**
- Less flexible - fixed prop interface
- Better for consistent component enhancement
- Good for adding behavior to existing components

```jsx
function withDataFetching(WrappedComponent, url) {
  return function EnhancedComponent(props) {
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

    return (
      <WrappedComponent
        {...props}
        data={data}
        loading={loading}
        error={error}
      />
    );
  };
}

// Less flexible - fixed interface
function UserList({ data, loading, error }) {
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  
  return (
    <ul>
      {data.map(user => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}

const EnhancedUserList = withDataFetching(UserList, '/api/users');
```

### 2. Prop Naming Conflicts

**Render Props:**
- No prop naming conflicts
- Clean separation of concerns

```jsx
function MouseTracker({ render }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return render(position);
}

// No conflicts - render function receives exactly what it needs
function App() {
  return (
    <MouseTracker
      render={({ x, y }) => (
        <div>
          Mouse position: {x}, {y}
        </div>
      )}
    />
  );
}
```

**HOCs:**
- Potential prop naming conflicts
- Need to be careful with prop spreading

```jsx
function withMouseTracking(WrappedComponent) {
  return function EnhancedComponent(props) {
    const [position, setPosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
      const handleMouseMove = (e) => {
        setPosition({ x: e.clientX, y: e.clientY });
      };

      window.addEventListener('mousemove', handleMouseMove);
      return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // Potential conflict if WrappedComponent already has x, y props
    return (
      <WrappedComponent
        {...props}
        mouseX={position.x}
        mouseY={position.y}
      />
    );
  };
}

// Need to be careful about prop names
function Display({ mouseX, mouseY, x, y }) {
  return (
    <div>
      Mouse: {mouseX}, {mouseY}
      Props: {x}, {y}
    </div>
  );
}

const EnhancedDisplay = withMouseTracking(Display);
```

### 3. Performance

**Render Props:**
- Can cause unnecessary re-renders if not optimized
- Need to use `useCallback` for render functions

```jsx
function ExpensiveComponent({ render }) {
  const [data, setData] = useState([]);

  // This will re-render every time parent re-renders
  return render(data);
}

// Need to memoize render function
function App() {
  const renderFunction = useCallback((data) => (
    <div>
      {data.map(item => (
        <ExpensiveItem key={item.id} data={item} />
      ))}
    </div>
  ), []);

  return <ExpensiveComponent render={renderFunction} />;
}
```

**HOCs:**
- Generally better performance
- Less re-render issues

```jsx
function withData(WrappedComponent) {
  return React.memo(function EnhancedComponent(props) {
    const [data, setData] = useState([]);

    return <WrappedComponent {...props} data={data} />;
  });
}

// Better performance - memoized by default
const EnhancedComponent = withData(MyComponent);
```

### 4. Composition

**Render Props:**
- Easy to compose multiple data sources
- Clear data flow

```jsx
function App() {
  return (
    <MouseTracker
      render={mousePosition => (
        <DataFetcher
          url="/api/data"
          render={({ data, loading, error }) => (
            <div>
              <p>Mouse: {mousePosition.x}, {mousePosition.y}</p>
              {loading ? (
                <p>Loading...</p>
              ) : (
                <p>Data: {data.length} items</p>
              )}
            </div>
          )}
        />
      )}
    />
  );
}
```

**HOCs:**
- Can become complex with multiple HOCs
- Harder to understand data flow

```jsx
const EnhancedComponent = compose(
  withMouseTracking,
  withDataFetching('/api/data'),
  withErrorHandling
)(MyComponent);
```

## When to Use Each Pattern

### Use Render Props When:

1. **You need maximum flexibility**
```jsx
function ConditionalRenderer({ condition, renderTrue, renderFalse }) {
  return condition ? renderTrue() : renderFalse();
}

function App() {
  const isLoggedIn = true;
  
  return (
    <ConditionalRenderer
      condition={isLoggedIn}
      renderTrue={() => <Dashboard />}
      renderFalse={() => <LoginForm />}
    />
  );
}
```

2. **You want to share multiple pieces of state**
```jsx
function FormState({ children }) {
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  return children({
    values,
    setValues,
    errors,
    setErrors,
    touched,
    setTouched
  });
}
```

3. **You need dynamic rendering logic**
```jsx
function ResponsiveRenderer({ mobile, tablet, desktop }) {
  const [screenSize, setScreenSize] = useState('desktop');

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 768) setScreenSize('mobile');
      else if (width < 1024) setScreenSize('tablet');
      else setScreenSize('desktop');
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const renderMap = { mobile, tablet, desktop };
  return renderMap[screenSize]();
}
```

### Use HOCs When:

1. **You want to add consistent behavior to components**
```jsx
function withLogging(WrappedComponent) {
  return function EnhancedComponent(props) {
    useEffect(() => {
      console.log(`Component ${WrappedComponent.name} mounted`);
      return () => {
        console.log(`Component ${WrappedComponent.name} unmounted`);
      };
    }, []);

    return <WrappedComponent {...props} />;
  };
}

const LoggedButton = withLogging(Button);
const LoggedInput = withLogging(Input);
```

2. **You need to enhance existing components**
```jsx
function withLoadingState(WrappedComponent) {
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

// Enhance existing form components
const EnhancedForm = withLoadingState(Form);
const EnhancedButton = withLoadingState(Button);
```

3. **You want better performance**
```jsx
function withMemoization(WrappedComponent) {
  return React.memo(function EnhancedComponent(props) {
    return <WrappedComponent {...props} />;
  });
}

const MemoizedComponent = withMemoization(ExpensiveComponent);
```

## Real-world Examples

### Render Props Example: Data Provider

```jsx
function DataProvider({ url, children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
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

  return children({ data, loading, error, refetch: () => {
    setLoading(true);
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
  }});
}

function UserDashboard() {
  return (
    <DataProvider url="/api/users">
      {({ data, loading, error, refetch }) => {
        if (loading) return <div>Loading users...</div>;
        if (error) return <div>Error: {error.message}</div>;
        
        return (
          <div>
            <h2>Users ({data.length})</h2>
            <button onClick={refetch}>Refresh</button>
            <ul>
              {data.map(user => (
                <li key={user.id}>{user.name}</li>
              ))}
            </ul>
          </div>
        );
      }}
    </DataProvider>
  );
}
```

### HOC Example: Authentication

```jsx
function withAuthentication(WrappedComponent) {
  return function AuthenticatedComponent(props) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      // Check authentication status
      checkAuth()
        .then(user => {
          setUser(user);
          setLoading(false);
        })
        .catch(() => {
          setUser(null);
          setLoading(false);
        });
    }, []);

    if (loading) {
      return <div>Checking authentication...</div>;
    }

    if (!user) {
      return <LoginForm />;
    }

    return <WrappedComponent {...props} user={user} />;
  };
}

function Dashboard({ user }) {
  return (
    <div>
      <h1>Welcome, {user.name}!</h1>
      <p>This is your dashboard.</p>
    </div>
  );
}

const AuthenticatedDashboard = withAuthentication(Dashboard);
```

## Best Practices

### Render Props Best Practices

1. **Use meaningful prop names**
```jsx
// Good
<DataFetcher render={({ data, loading, error }) => ...} />

// Bad
<DataFetcher render={({ x, y, z }) => ...} />
```

2. **Provide default values**
```jsx
function DataFetcher({ render, url }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Provide sensible defaults
  const defaultRender = ({ data, loading, error }) => {
    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error.message}</div>;
    return <div>No data</div>;
  };

  return (render || defaultRender)({ data, loading, error });
}
```

3. **Use TypeScript for better type safety**
```tsx
interface DataFetcherProps {
  url: string;
  render: (props: { data: any; loading: boolean; error: Error | null }) => React.ReactNode;
}

function DataFetcher({ url, render }: DataFetcherProps) {
  // Implementation
}
```

### HOC Best Practices

1. **Preserve component display name**
```jsx
function withFeature(WrappedComponent) {
  const EnhancedComponent = function EnhancedComponent(props) {
    return <WrappedComponent {...props} />;
  };

  EnhancedComponent.displayName = `withFeature(${WrappedComponent.displayName || WrappedComponent.name})`;
  
  return EnhancedComponent;
}
```

2. **Filter props appropriately**
```jsx
function withData(WrappedComponent) {
  return function EnhancedComponent(props) {
    const { data, ...restProps } = props;
    
    // Don't pass data prop to wrapped component
    return <WrappedComponent {...restProps} />;
  };
}
```

3. **Use composition for multiple HOCs**
```jsx
function compose(...funcs) {
  return funcs.reduce((a, b) => (...args) => a(b(...args)));
}

const EnhancedComponent = compose(
  withAuth,
  withData,
  withLogging
)(MyComponent);
```

## Exercises

### Exercise 1: Convert HOC to Render Props

Convert this HOC to use render props:

```jsx
function withCounter(WrappedComponent) {
  return function EnhancedComponent(props) {
    const [count, setCount] = useState(0);
    
    return (
      <WrappedComponent
        {...props}
        count={count}
        increment={() => setCount(count + 1)}
        decrement={() => setCount(count - 1)}
      />
    );
  };
}
```

### Exercise 2: Convert Render Props to HOC

Convert this render props component to an HOC:

```jsx
function MouseTracker({ render }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  
  useEffect(() => {
    const handleMouseMove = (e) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);
  
  return render(position);
}
```

### Exercise 3: Create a Flexible Data Provider

Create a data provider that can work with both render props and HOC patterns:

```jsx
// Render props usage
<DataProvider url="/api/data">
  {({ data, loading, error }) => <MyComponent data={data} />}
</DataProvider>

// HOC usage
const EnhancedComponent = withDataProvider(MyComponent, '/api/data');
```

### Exercise 4: Performance Comparison

Create examples that demonstrate the performance differences between render props and HOCs:

```jsx
// Render props with potential performance issues
function ExpensiveRenderProps() {
  const renderFunction = (data) => (
    <div>
      {data.map(item => <ExpensiveItem key={item.id} data={item} />)}
    </div>
  );
  
  return <DataProvider render={renderFunction} />;
}

// HOC with better performance
const EnhancedComponent = withData(ExpensiveComponent);
```

## Summary

Both Render Props and HOCs are valuable patterns for sharing logic in React:

**Render Props:**
- More flexible and dynamic
- Better for complex data sharing
- Can cause performance issues if not optimized
- No prop naming conflicts

**HOCs:**
- Better performance characteristics
- Good for consistent component enhancement
- Can have prop naming conflicts
- Less flexible for dynamic scenarios

Choose the pattern based on your specific needs:
- Use **Render Props** for maximum flexibility and complex data sharing
- Use **HOCs** for consistent behavior enhancement and better performance

Both patterns can be used together in the same application, and understanding both gives you more tools to solve different problems effectively. 