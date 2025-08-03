# React Components and Props - Deep Dive

## Table of Contents
1. [What are Components?](#what-are-components)
2. [Functional vs Class Components](#functional-vs-class-components)
3. [Props - Passing Data](#props---passing-data)
4. [Component Composition](#component-composition)
5. [Default Props](#default-props)
6. [Prop Types](#prop-types)
7. [Children Prop](#children-prop)
8. [Component Patterns](#component-patterns)
9. [Best Practices](#best-practices)
10. [Common Pitfalls](#common-pitfalls)

## What are Components?

Components are the building blocks of React applications. They are reusable pieces of UI that can accept inputs (props) and return React elements describing what should appear on the screen.

### Key Characteristics:
- **Reusable**: Can be used multiple times with different props
- **Composable**: Can be combined to build complex UIs
- **Isolated**: Each component manages its own logic and styling
- **Testable**: Can be tested independently

## Functional vs Class Components

### Functional Components (Modern React)

```jsx
// Simple functional component
function Welcome(props) {
  return <h1>Hello, {props.name}!</h1>;
}

// Arrow function component
const Welcome = (props) => {
  return <h1>Hello, {props.name}!</h1>;
};

// With destructuring
const Welcome = ({ name }) => {
  return <h1>Hello, {name}!</h1>;
};
```

### Class Components (Legacy)

```jsx
class Welcome extends React.Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}

// With constructor
class Welcome extends React.Component {
  constructor(props) {
    super(props);
    this.state = { greeting: 'Hello' };
  }

  render() {
    return <h1>{this.state.greeting}, {this.props.name}!</h1>;
  }
}
```

### When to Use Each

**Use Functional Components when:**
- Building new components
- Don't need lifecycle methods
- Want to use hooks
- Simpler and more readable

**Use Class Components when:**
- Working with legacy code
- Need specific lifecycle methods not covered by hooks
- Using Error Boundaries

## Props - Passing Data

Props (properties) are the mechanism for passing data from parent to child components.

### Basic Props

```jsx
// Parent component
function App() {
  return (
    <div>
      <UserCard 
        name="Alice Johnson"
        age={25}
        email="alice@example.com"
        isAdmin={true}
      />
      <UserCard 
        name="Bob Smith"
        age={30}
        email="bob@example.com"
        isAdmin={false}
      />
    </div>
  );
}

// Child component
function UserCard(props) {
  return (
    <div className="user-card">
      <h3>{props.name}</h3>
      <p>Age: {props.age}</p>
      <p>Email: {props.email}</p>
      {props.isAdmin && <span className="admin-badge">Admin</span>}
    </div>
  );
}
```

### Props Destructuring

```jsx
// Destructuring in function parameters
function UserCard({ name, age, email, isAdmin }) {
  return (
    <div className="user-card">
      <h3>{name}</h3>
      <p>Age: {age}</p>
      <p>Email: {email}</p>
      {isAdmin && <span className="admin-badge">Admin</span>}
    </div>
  );
}

// Destructuring with default values
function UserCard({ 
  name, 
  age = 18, 
  email, 
  isAdmin = false,
  avatar = '/default-avatar.png'
}) {
  return (
    <div className="user-card">
      <img src={avatar} alt={name} />
      <h3>{name}</h3>
      <p>Age: {age}</p>
      <p>Email: {email}</p>
      {isAdmin && <span className="admin-badge">Admin</span>}
    </div>
  );
}
```

### Passing Functions as Props

```jsx
// Parent component
function App() {
  const [users, setUsers] = useState([
    { id: 1, name: 'Alice', isActive: true },
    { id: 2, name: 'Bob', isActive: false },
    { id: 3, name: 'Charlie', isActive: true }
  ]);

  const toggleUserStatus = (userId) => {
    setUsers(users.map(user =>
      user.id === userId 
        ? { ...user, isActive: !user.isActive }
        : user
    ));
  };

  const deleteUser = (userId) => {
    setUsers(users.filter(user => user.id !== userId));
  };

  return (
    <div>
      {users.map(user => (
        <UserCard
          key={user.id}
          user={user}
          onToggleStatus={toggleUserStatus}
          onDelete={deleteUser}
        />
      ))}
    </div>
  );
}

// Child component
function UserCard({ user, onToggleStatus, onDelete }) {
  return (
    <div className={`user-card ${user.isActive ? 'active' : 'inactive'}`}>
      <h3>{user.name}</h3>
      <p>Status: {user.isActive ? 'Active' : 'Inactive'}</p>
      <div className="actions">
        <button onClick={() => onToggleStatus(user.id)}>
          {user.isActive ? 'Deactivate' : 'Activate'}
        </button>
        <button onClick={() => onDelete(user.id)}>
          Delete
        </button>
      </div>
    </div>
  );
}
```

### Conditional Props

```jsx
function Button({ 
  children, 
  variant = 'primary', 
  size = 'medium',
  disabled = false,
  onClick,
  ...restProps 
}) {
  const baseClass = 'btn';
  const variantClass = `btn-${variant}`;
  const sizeClass = `btn-${size}`;
  const disabledClass = disabled ? 'btn-disabled' : '';

  return (
    <button
      className={`${baseClass} ${variantClass} ${sizeClass} ${disabledClass}`}
      onClick={onClick}
      disabled={disabled}
      {...restProps}
    >
      {children}
    </button>
  );
}

// Usage with conditional props
function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState(null);

  return (
    <div>
      <Button 
        onClick={() => setIsLoading(true)}
        disabled={isLoading}
      >
        {isLoading ? 'Loading...' : 'Load Data'}
      </Button>

      <Button 
        variant="danger"
        size="large"
        onClick={() => setUser(null)}
        disabled={!user}
      >
        Logout
      </Button>

      {/* Spread operator for dynamic props */}
      <Button 
        {...(isLoading ? { disabled: true } : {})}
        onClick={handleSubmit}
      >
        Submit
      </Button>
    </div>
  );
}
```

## Component Composition

Component composition is the pattern of building complex components by combining simpler ones.

### Basic Composition

```jsx
function App() {
  return (
    <div className="app">
      <Header title="My Application" />
      <MainContent>
        <Sidebar />
        <Content />
      </MainContent>
      <Footer />
    </div>
  );
}

function Header({ title }) {
  return (
    <header className="app-header">
      <h1>{title}</h1>
      <Navigation />
    </header>
  );
}

function MainContent({ children }) {
  return (
    <main className="app-main">
      {children}
    </main>
  );
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <nav>
        <ul>
          <li><a href="/dashboard">Dashboard</a></li>
          <li><a href="/profile">Profile</a></li>
          <li><a href="/settings">Settings</a></li>
        </ul>
      </nav>
    </aside>
  );
}

function Content() {
  return (
    <div className="content">
      <h2>Welcome to the application</h2>
      <p>This is the main content area.</p>
    </div>
  );
}

function Footer() {
  return (
    <footer className="app-footer">
      <p>&copy; 2024 My Application. All rights reserved.</p>
    </footer>
  );
}
```

### Advanced Composition Patterns

```jsx
// Compound Components Pattern
function Card({ children }) {
  return <div className="card">{children}</div>;
}

Card.Header = function CardHeader({ children }) {
  return <div className="card-header">{children}</div>;
};

Card.Body = function CardBody({ children }) {
  return <div className="card-body">{children}</div>;
};

Card.Footer = function CardFooter({ children }) {
  return <div className="card-footer">{children}</div>;
};

// Usage
function App() {
  return (
    <Card>
      <Card.Header>
        <h3>User Profile</h3>
      </Card.Header>
      <Card.Body>
        <p>This is the card content.</p>
      </Card.Body>
      <Card.Footer>
        <button>Save</button>
        <button>Cancel</button>
      </Card.Footer>
    </Card>
  );
}

// Render Props Pattern
function DataFetcher({ url, children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(url)
      .then(response => response.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(error => {
        setError(error);
        setLoading(false);
      });
  }, [url]);

  return children({ data, loading, error });
}

// Usage
function App() {
  return (
    <DataFetcher url="/api/users">
      {({ data, loading, error }) => {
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
    </DataFetcher>
  );
}
```

## Default Props

Default props provide fallback values when props are not passed to a component.

### Using Default Parameters

```jsx
function Button({ 
  children = 'Click me',
  variant = 'primary',
  size = 'medium',
  disabled = false,
  onClick = () => {}
}) {
  return (
    <button
      className={`btn btn-${variant} btn-${size}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

// Usage
<Button /> {/* Uses all defaults */}
<Button variant="danger">Delete</Button> {/* Overrides children and variant */}
```

### Using defaultProps (Class Components)

```jsx
class Button extends React.Component {
  static defaultProps = {
    children: 'Click me',
    variant: 'primary',
    size: 'medium',
    disabled: false,
    onClick: () => {}
  };

  render() {
    const { children, variant, size, disabled, onClick } = this.props;
    return (
      <button
        className={`btn btn-${variant} btn-${size}`}
        disabled={disabled}
        onClick={onClick}
      >
        {children}
      </button>
    );
  }
}
```

## Prop Types

PropTypes provide runtime type checking for React props.

### Basic PropTypes

```jsx
import PropTypes from 'prop-types';

function UserCard({ name, age, email, isAdmin, hobbies }) {
  return (
    <div className="user-card">
      <h3>{name}</h3>
      <p>Age: {age}</p>
      <p>Email: {email}</p>
      {isAdmin && <span className="admin-badge">Admin</span>}
      {hobbies && (
        <div>
          <h4>Hobbies:</h4>
          <ul>
            {hobbies.map((hobby, index) => (
              <li key={index}>{hobby}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

UserCard.propTypes = {
  name: PropTypes.string.isRequired,
  age: PropTypes.number,
  email: PropTypes.string.isRequired,
  isAdmin: PropTypes.bool,
  hobbies: PropTypes.arrayOf(PropTypes.string)
};

UserCard.defaultProps = {
  age: 18,
  isAdmin: false,
  hobbies: []
};
```

### Advanced PropTypes

```jsx
function ProductCard({ product, onAddToCart, onRemoveFromCart }) {
  return (
    <div className="product-card">
      <img src={product.image} alt={product.name} />
      <h3>{product.name}</h3>
      <p>${product.price}</p>
      <p>{product.description}</p>
      <div className="actions">
        <button onClick={() => onAddToCart(product.id)}>
          Add to Cart
        </button>
        <button onClick={() => onRemoveFromCart(product.id)}>
          Remove
        </button>
      </div>
    </div>
  );
}

ProductCard.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    description: PropTypes.string,
    image: PropTypes.string,
    category: PropTypes.oneOf(['electronics', 'clothing', 'books']),
    inStock: PropTypes.bool
  }).isRequired,
  onAddToCart: PropTypes.func.isRequired,
  onRemoveFromCart: PropTypes.func.isRequired
};

ProductCard.defaultProps = {
  product: {
    description: 'No description available',
    image: '/default-product.png',
    inStock: true
  }
};
```

## Children Prop

The `children` prop allows you to pass components as data to other components.

### Basic Children Usage

```jsx
function Container({ children, className = '' }) {
  return (
    <div className={`container ${className}`}>
      {children}
    </div>
  );
}

function App() {
  return (
    <Container className="main-container">
      <h1>Welcome</h1>
      <p>This content is passed as children.</p>
      <button>Click me</button>
    </Container>
  );
}
```

### Advanced Children Patterns

```jsx
// Children as Function
function Toggle({ children }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? 'Hide' : 'Show'}
      </button>
      {children(isOpen)}
    </div>
  );
}

// Usage
function App() {
  return (
    <Toggle>
      {(isOpen) => (
        <div>
          {isOpen && (
            <div className="content">
              <h3>Hidden Content</h3>
              <p>This content is conditionally rendered.</p>
            </div>
          )}
        </div>
      )}
    </Toggle>
  );
}

// Multiple Children
function Layout({ header, sidebar, main, footer }) {
  return (
    <div className="layout">
      <header className="layout-header">{header}</header>
      <div className="layout-content">
        <aside className="layout-sidebar">{sidebar}</aside>
        <main className="layout-main">{main}</main>
      </div>
      <footer className="layout-footer">{footer}</footer>
    </div>
  );
}

// Usage
function App() {
  return (
    <Layout
      header={<h1>My Application</h1>}
      sidebar={<Navigation />}
      main={<Content />}
      footer={<p>&copy; 2024 My App</p>}
    />
  );
}
```

## Component Patterns

### Higher-Order Components (HOC)

```jsx
// HOC for authentication
function withAuth(WrappedComponent) {
  return function AuthenticatedComponent(props) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
      // Check authentication status
      checkAuthStatus().then(authData => {
        setIsAuthenticated(authData.isAuthenticated);
        setUser(authData.user);
      });
    }, []);

    if (!isAuthenticated) {
      return <LoginForm />;
    }

    return <WrappedComponent {...props} user={user} />;
  };
}

// Usage
const AuthenticatedUserProfile = withAuth(UserProfile);

function App() {
  return (
    <div>
      <AuthenticatedUserProfile />
    </div>
  );
}
```

### Render Props

```jsx
function MouseTracker({ render }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event) => {
      setPosition({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return render(position);
}

// Usage
function App() {
  return (
    <MouseTracker
      render={({ x, y }) => (
        <div>
          <h1>Mouse Position</h1>
          <p>X: {x}, Y: {y}</p>
        </div>
      )}
    />
  );
}
```

## Best Practices

### 1. **Keep Components Small and Focused**

```jsx
// ❌ Bad - Too many responsibilities
function UserDashboard({ user }) {
  return (
    <div>
      <h1>Dashboard</h1>
      <div className="user-info">
        <h2>{user.name}</h2>
        <p>{user.email}</p>
        <p>{user.role}</p>
      </div>
      <div className="stats">
        <div className="stat">
          <h3>Posts</h3>
          <p>{user.posts.length}</p>
        </div>
        <div className="stat">
          <h3>Followers</h3>
          <p>{user.followers.length}</p>
        </div>
        <div className="stat">
          <h3>Following</h3>
          <p>{user.following.length}</p>
        </div>
      </div>
      <div className="recent-activity">
        <h3>Recent Activity</h3>
        <ul>
          {user.recentActivity.map(activity => (
            <li key={activity.id}>{activity.description}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ✅ Good - Separated into focused components
function UserDashboard({ user }) {
  return (
    <div>
      <h1>Dashboard</h1>
      <UserInfo user={user} />
      <UserStats user={user} />
      <RecentActivity activities={user.recentActivity} />
    </div>
  );
}

function UserInfo({ user }) {
  return (
    <div className="user-info">
      <h2>{user.name}</h2>
      <p>{user.email}</p>
      <p>{user.role}</p>
    </div>
  );
}

function UserStats({ user }) {
  return (
    <div className="stats">
      <StatItem title="Posts" value={user.posts.length} />
      <StatItem title="Followers" value={user.followers.length} />
      <StatItem title="Following" value={user.following.length} />
    </div>
  );
}

function StatItem({ title, value }) {
  return (
    <div className="stat">
      <h3>{title}</h3>
      <p>{value}</p>
    </div>
  );
}
```

### 2. **Use Descriptive Prop Names**

```jsx
// ❌ Bad - Unclear prop names
function Button({ onClick, disabled, children }) {
  return (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

// ✅ Good - Descriptive prop names
function Button({ 
  onButtonClick, 
  isButtonDisabled, 
  buttonText 
}) {
  return (
    <button onClick={onButtonClick} disabled={isButtonDisabled}>
      {buttonText}
    </button>
  );
}
```

### 3. **Avoid Prop Drilling**

```jsx
// ❌ Bad - Prop drilling
function App() {
  const [user, setUser] = useState(null);
  
  return (
    <div>
      <Header user={user} />
      <MainContent user={user} />
      <Sidebar user={user} />
    </div>
  );
}

// ✅ Good - Use Context or state management
const UserContext = React.createContext();

function App() {
  const [user, setUser] = useState(null);
  
  return (
    <UserContext.Provider value={{ user, setUser }}>
      <div>
        <Header />
        <MainContent />
        <Sidebar />
      </div>
    </UserContext.Provider>
  );
}
```

## Common Pitfalls

### 1. **Mutating Props**

```jsx
// ❌ Bad - Mutating props
function UserList({ users }) {
  users.push({ id: 999, name: 'New User' }); // This mutates the original array
  return (
    <ul>
      {users.map(user => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}

// ✅ Good - Create new objects/arrays
function UserList({ users }) {
  const updatedUsers = [...users, { id: 999, name: 'New User' }];
  return (
    <ul>
      {updatedUsers.map(user => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

### 2. **Forgetting Key Prop**

```jsx
// ❌ Bad - Missing key prop
function TodoList({ todos }) {
  return (
    <ul>
      {todos.map(todo => (
        <li>{todo.text}</li> // Missing key prop
      ))}
    </ul>
  );
}

// ✅ Good - Include key prop
function TodoList({ todos }) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}>{todo.text}</li>
      ))}
    </ul>
  );
}
```

### 3. **Over-engineering Components**

```jsx
// ❌ Bad - Over-engineered for simple use case
function SimpleText({ 
  text, 
  color = 'black', 
  size = 'medium', 
  weight = 'normal',
  align = 'left',
  decoration = 'none'
}) {
  const style = {
    color,
    fontSize: size === 'small' ? '12px' : size === 'large' ? '18px' : '14px',
    fontWeight: weight,
    textAlign: align,
    textDecoration: decoration
  };
  
  return <span style={style}>{text}</span>;
}

// ✅ Good - Simple and focused
function SimpleText({ text, className = '' }) {
  return <span className={className}>{text}</span>;
}
```

---

This comprehensive guide covers all aspects of React components and props. Remember to practice building components and experiment with different patterns to develop a deep understanding of React's component system! 