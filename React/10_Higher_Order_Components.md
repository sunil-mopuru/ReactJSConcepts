# Higher-Order Components (HOCs)

## Table of Contents

1. [Introduction to HOCs](#introduction-to-hocs)
2. [What are HOCs?](#what-are-hocs)
3. [Basic HOC Structure](#basic-hoc-structure)
4. [Common HOC Patterns](#common-hoc-patterns)
5. [HOC with Props](#hoc-with-props)
6. [HOC with State](#hoc-with-state)
7. [HOC with Lifecycle Methods](#hoc-with-lifecycle-methods)
8. [Composing HOCs](#composing-hocs)
9. [HOC Best Practices](#hoc-best-practices)
10. [HOCs vs Custom Hooks](#hocs-vs-custom-hooks)
11. [Real-world Examples](#real-world-examples)
12. [Exercises](#exercises)

## Introduction to HOCs

Higher-Order Components (HOCs) are an advanced pattern in React for reusing component logic. A HOC is a function that takes a component and returns a new component with additional functionality.

### Key Characteristics

- **Function that returns a component**: HOCs are functions, not components
- **Composition over inheritance**: Uses composition to extend functionality
- **Props manipulation**: Can add, modify, or remove props
- **Logic reuse**: Share logic between components without code duplication
- **Pure functions**: Should be pure and not have side effects

### Benefits of HOCs

- **Code reuse**: Share logic across multiple components
- **Separation of concerns**: Keep components focused on rendering
- **Testability**: Test logic independently from components
- **Composability**: Combine multiple HOCs for complex functionality

## What are HOCs?

### Basic Definition

A Higher-Order Component is a function that:

1. Takes a component as an argument
2. Returns a new component with enhanced functionality
3. Preserves the original component's props and behavior

### Simple Example

```jsx
// HOC function
function withGreeting(WrappedComponent) {
  // Return a new component
  return function EnhancedComponent(props) {
    return (
      <div>
        <h1>Hello from HOC!</h1>
        <WrappedComponent {...props} />
      </div>
    );
  };
}

// Original component
function MyComponent({ name }) {
  return <p>Hello, {name}!</p>;
}

// Enhanced component
const EnhancedComponent = withGreeting(MyComponent);

// Usage
function App() {
  return <EnhancedComponent name="John" />;
}
```

## Basic HOC Structure

### Standard HOC Pattern

```jsx
function withHOC(WrappedComponent) {
  // Return a new component
  return class EnhancedComponent extends React.Component {
    constructor(props) {
      super(props);
      this.state = {
        // HOC-specific state
      };
    }

    // HOC-specific methods
    someMethod = () => {
      // Logic here
    };

    render() {
      // Pass through props to wrapped component
      return <WrappedComponent {...this.props} />;
    }
  };
}
```

### Functional HOC Pattern

```jsx
function withHOC(WrappedComponent) {
  // Return a functional component
  return function EnhancedComponent(props) {
    // HOC logic here
    const enhancedProps = {
      ...props,
      // Add new props
    };

    return <WrappedComponent {...enhancedProps} />;
  };
}
```

### HOC with Display Name

```jsx
function withHOC(WrappedComponent) {
  class EnhancedComponent extends React.Component {
    render() {
      return <WrappedComponent {...this.props} />;
    }
  }

  // Set display name for debugging
  EnhancedComponent.displayName = `withHOC(${getDisplayName(
    WrappedComponent
  )})`;

  return EnhancedComponent;
}

// Helper function to get display name
function getDisplayName(WrappedComponent) {
  return WrappedComponent.displayName || WrappedComponent.name || "Component";
}
```

## Common HOC Patterns

### 1. Props Proxy Pattern

```jsx
function withExtraProps(WrappedComponent) {
  return function EnhancedComponent(props) {
    const extraProps = {
      extraData: "This is extra data",
      timestamp: Date.now(),
    };

    return <WrappedComponent {...props} {...extraProps} />;
  };
}

// Usage
const EnhancedButton = withExtraProps(Button);
<EnhancedButton onClick={handleClick} text="Click me" />;
```

### 2. Props Transformation Pattern

```jsx
function withUpperCase(WrappedComponent) {
  return function EnhancedComponent(props) {
    const transformedProps = {
      ...props,
      text: props.text ? props.text.toUpperCase() : props.text,
    };

    return <WrappedComponent {...transformedProps} />;
  };
}

// Usage
const EnhancedButton = withUpperCase(Button);
<EnhancedButton text="hello world" />; // Renders as "HELLO WORLD"
```

### 3. Conditional Rendering Pattern

```jsx
function withConditionalRender(WrappedComponent) {
  return function EnhancedComponent(props) {
    if (props.shouldRender === false) {
      return null;
    }

    return <WrappedComponent {...props} />;
  };
}

// Usage
const ConditionalButton = withConditionalRender(Button);
<ConditionalButton shouldRender={isLoggedIn} text="Logout" />;
```

## HOC with Props

### Adding Props

```jsx
function withUser(WrappedComponent) {
  return function EnhancedComponent(props) {
    const [user, setUser] = useState(null);

    useEffect(() => {
      // Fetch user data
      fetchUser().then(setUser);
    }, []);

    return <WrappedComponent {...props} user={user} />;
  };
}

// Usage
const UserProfile = withUser(Profile);
<UserProfile />; // Profile component receives user prop
```

### Modifying Props

```jsx
function withLoadingState(WrappedComponent) {
  return function EnhancedComponent(props) {
    const [loading, setLoading] = useState(false);

    const enhancedProps = {
      ...props,
      loading,
      setLoading,
      // Transform existing props
      onClick: async (...args) => {
        setLoading(true);
        try {
          await props.onClick(...args);
        } finally {
          setLoading(false);
        }
      },
    };

    return <WrappedComponent {...enhancedProps} />;
  };
}

// Usage
const LoadingButton = withLoadingState(Button);
<LoadingButton onClick={handleAsyncClick} text="Submit" />;
```

### Filtering Props

```jsx
function withFilteredProps(WrappedComponent, propFilter) {
  return function EnhancedComponent(props) {
    const filteredProps = Object.keys(props)
      .filter(propFilter)
      .reduce((obj, key) => {
        obj[key] = props[key];
        return obj;
      }, {});

    return <WrappedComponent {...filteredProps} />;
  };
}

// Usage - only pass string props
const StringOnlyButton = withFilteredProps(
  Button,
  (propName) => typeof props[propName] === "string"
);
```

## HOC with State

### State Management HOC

```jsx
function withCounter(WrappedComponent) {
  return class EnhancedComponent extends React.Component {
    constructor(props) {
      super(props);
      this.state = {
        count: 0,
      };
    }

    increment = () => {
      this.setState((prevState) => ({
        count: prevState.count + 1,
      }));
    };

    decrement = () => {
      this.setState((prevState) => ({
        count: prevState.count - 1,
      }));
    };

    render() {
      const enhancedProps = {
        ...this.props,
        count: this.state.count,
        increment: this.increment,
        decrement: this.decrement,
      };

      return <WrappedComponent {...enhancedProps} />;
    }
  };
}

// Usage
const CounterButton = withCounter(Button);
<CounterButton text={`Count: ${count}`} onClick={increment} />;
```

### Form State HOC

```jsx
function withFormState(WrappedComponent) {
  return class EnhancedComponent extends React.Component {
    constructor(props) {
      super(props);
      this.state = {
        values: props.initialValues || {},
        errors: {},
        touched: {},
      };
    }

    handleChange = (name, value) => {
      this.setState((prevState) => ({
        values: {
          ...prevState.values,
          [name]: value,
        },
        errors: {
          ...prevState.errors,
          [name]: "", // Clear error when user types
        },
      }));
    };

    handleBlur = (name) => {
      this.setState((prevState) => ({
        touched: {
          ...prevState.touched,
          [name]: true,
        },
      }));
    };

    render() {
      const enhancedProps = {
        ...this.props,
        formState: this.state,
        handleChange: this.handleChange,
        handleBlur: this.handleBlur,
      };

      return <WrappedComponent {...enhancedProps} />;
    }
  };
}

// Usage
const FormInput = withFormState(Input);
<FormInput
  name="email"
  value={formState.values.email}
  onChange={(e) => handleChange("email", e.target.value)}
  onBlur={() => handleBlur("email")}
/>;
```

## HOC with Lifecycle Methods

### Authentication HOC

```jsx
function withAuth(WrappedComponent) {
  return class EnhancedComponent extends React.Component {
    constructor(props) {
      super(props);
      this.state = {
        isAuthenticated: false,
        user: null,
        loading: true,
      };
    }

    componentDidMount() {
      this.checkAuth();
    }

    componentDidUpdate(prevProps) {
      if (prevProps.authToken !== this.props.authToken) {
        this.checkAuth();
      }
    }

    checkAuth = async () => {
      try {
        const user = await validateToken(this.props.authToken);
        this.setState({
          isAuthenticated: true,
          user,
          loading: false,
        });
      } catch (error) {
        this.setState({
          isAuthenticated: false,
          user: null,
          loading: false,
        });
      }
    };

    render() {
      const { loading, isAuthenticated, user } = this.state;

      if (loading) {
        return <div>Loading...</div>;
      }

      if (!isAuthenticated) {
        return <LoginPage />;
      }

      return <WrappedComponent {...this.props} user={user} />;
    }
  };
}

// Usage
const ProtectedProfile = withAuth(Profile);
<ProtectedProfile authToken={token} />;
```

### Data Fetching HOC

```jsx
function withDataFetching(WrappedComponent, fetchFunction) {
  return class EnhancedComponent extends React.Component {
    constructor(props) {
      super(props);
      this.state = {
        data: null,
        loading: true,
        error: null,
      };
    }

    componentDidMount() {
      this.fetchData();
    }

    componentDidUpdate(prevProps) {
      if (prevProps.id !== this.props.id) {
        this.fetchData();
      }
    }

    fetchData = async () => {
      try {
        this.setState({ loading: true, error: null });
        const data = await fetchFunction(this.props.id);
        this.setState({ data, loading: false });
      } catch (error) {
        this.setState({ error: error.message, loading: false });
      }
    };

    render() {
      const { data, loading, error } = this.state;

      if (loading) {
        return <div>Loading...</div>;
      }

      if (error) {
        return <div>Error: {error}</div>;
      }

      return <WrappedComponent {...this.props} data={data} />;
    }
  };
}

// Usage
const UserProfileWithData = withDataFetching(Profile, fetchUser);
<UserProfileWithData id={userId} />;
```

## Composing HOCs

### Multiple HOCs

```jsx
// Individual HOCs
const withUser = (WrappedComponent) => {
  /* ... */
};
const withLoading = (WrappedComponent) => {
  /* ... */
};
const withErrorHandling = (WrappedComponent) => {
  /* ... */
};

// Compose multiple HOCs
const EnhancedComponent = withErrorHandling(withLoading(withUser(Profile)));
```

### Compose Utility Function

```jsx
// Utility function to compose HOCs
function compose(...funcs) {
  return funcs.reduce(
    (a, b) =>
      (...args) =>
        a(b(...args)),
    (arg) => arg
  );
}

// Usage
const EnhancedComponent = compose(
  withErrorHandling,
  withLoading,
  withUser
)(Profile);
```

### HOC Factory

```jsx
function createHOC(config) {
  return function withConfig(WrappedComponent) {
    return function EnhancedComponent(props) {
      const enhancedProps = {
        ...props,
        ...config,
      };

      return <WrappedComponent {...enhancedProps} />;
    };
  };
}

// Usage
const withTheme = createHOC({ theme: "dark" });
const withLanguage = createHOC({ language: "en" });

const EnhancedButton = compose(withTheme, withLanguage)(Button);
```

## HOC Best Practices

### 1. Preserve Component Identity

```jsx
// ✅ Good - Preserve component identity
function withHOC(WrappedComponent) {
  class EnhancedComponent extends React.Component {
    render() {
      return <WrappedComponent {...this.props} />;
    }
  }

  EnhancedComponent.displayName = `withHOC(${getDisplayName(
    WrappedComponent
  )})`;
  return EnhancedComponent;
}

// ❌ Bad - Don't modify the original component
function withHOC(WrappedComponent) {
  WrappedComponent.newProp = "value"; // Don't do this
  return WrappedComponent;
}
```

### 2. Pass Through Props

```jsx
// ✅ Good - Pass through all props
function withHOC(WrappedComponent) {
  return function EnhancedComponent(props) {
    return <WrappedComponent {...props} />;
  };
}

// ❌ Bad - Don't filter props unnecessarily
function withHOC(WrappedComponent) {
  return function EnhancedComponent(props) {
    const { children, ...rest } = props; // Don't filter unless needed
    return <WrappedComponent {...rest} />;
  };
}
```

### 3. Don't Use HOCs Inside Render

```jsx
// ❌ Bad - Creates new component on every render
function App() {
  const EnhancedComponent = withHOC(MyComponent);
  return <EnhancedComponent />;
}

// ✅ Good - Define HOC outside component
const EnhancedComponent = withHOC(MyComponent);

function App() {
  return <EnhancedComponent />;
}
```

### 4. Handle Ref Forwarding

```jsx
function withHOC(WrappedComponent) {
  class EnhancedComponent extends React.Component {
    render() {
      const { forwardedRef, ...rest } = this.props;
      return <WrappedComponent ref={forwardedRef} {...rest} />;
    }
  }

  return React.forwardRef((props, ref) => (
    <EnhancedComponent {...props} forwardedRef={ref} />
  ));
}

// Usage
const EnhancedInput = withHOC(Input);
const inputRef = useRef();

<EnhancedInput ref={inputRef} />;
```

## HOCs vs Custom Hooks

### When to Use HOCs

```jsx
// Use HOCs when you need to:
// 1. Add props to components
// 2. Wrap components with additional UI
// 3. Handle component lifecycle
// 4. Work with class components

function withTheme(WrappedComponent) {
  return function EnhancedComponent(props) {
    const theme = useContext(ThemeContext);
    return <WrappedComponent {...props} theme={theme} />;
  };
}
```

### When to Use Custom Hooks

```jsx
// Use custom hooks when you need to:
// 1. Share logic between components
// 2. Work with functional components
// 3. Return values instead of components
// 4. Handle side effects

function useTheme() {
  const theme = useContext(ThemeContext);
  return theme;
}

// Usage
function MyComponent() {
  const theme = useTheme();
  return <div style={{ color: theme.textColor }}>Hello</div>;
}
```

### Migration from HOCs to Hooks

```jsx
// Before: HOC
const EnhancedComponent = withUser(Profile);

// After: Custom Hook
function Profile() {
  const user = useUser();
  return <div>Hello, {user.name}</div>;
}
```

## Real-world Examples

### 1. Authentication HOC

```jsx
function withAuth(WrappedComponent, requiredRole = null) {
  return class EnhancedComponent extends React.Component {
    constructor(props) {
      super(props);
      this.state = {
        isAuthenticated: false,
        user: null,
        loading: true,
      };
    }

    componentDidMount() {
      this.checkAuth();
    }

    checkAuth = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) {
          throw new Error("No token found");
        }

        const user = await validateToken(token);

        if (requiredRole && user.role !== requiredRole) {
          throw new Error("Insufficient permissions");
        }

        this.setState({
          isAuthenticated: true,
          user,
          loading: false,
        });
      } catch (error) {
        this.setState({
          isAuthenticated: false,
          user: null,
          loading: false,
        });
        this.props.history.push("/login");
      }
    };

    render() {
      const { loading, isAuthenticated, user } = this.state;

      if (loading) {
        return <LoadingSpinner />;
      }

      if (!isAuthenticated) {
        return <LoginRedirect />;
      }

      return <WrappedComponent {...this.props} user={user} />;
    }
  };
}

// Usage
const AdminDashboard = withAuth(Dashboard, "admin");
const UserProfile = withAuth(Profile);
```

### 2. Data Fetching HOC

```jsx
function withDataFetching(WrappedComponent, fetchFunction, options = {}) {
  return class EnhancedComponent extends React.Component {
    constructor(props) {
      super(props);
      this.state = {
        data: null,
        loading: true,
        error: null,
        refetch: this.refetch,
      };
    }

    componentDidMount() {
      this.fetchData();
    }

    componentDidUpdate(prevProps) {
      if (options.refetchOnPropsChange) {
        const shouldRefetch = options.refetchOnPropsChange(
          prevProps,
          this.props
        );
        if (shouldRefetch) {
          this.fetchData();
        }
      }
    }

    fetchData = async () => {
      try {
        this.setState({ loading: true, error: null });
        const data = await fetchFunction(this.props);
        this.setState({ data, loading: false });
      } catch (error) {
        this.setState({
          error: error.message,
          loading: false,
        });
      }
    };

    refetch = () => {
      this.fetchData();
    };

    render() {
      const { data, loading, error, refetch } = this.state;

      if (loading && !data) {
        return options.loadingComponent || <LoadingSpinner />;
      }

      if (error && !data) {
        return (
          options.errorComponent || (
            <div>
              <p>Error: {error}</p>
              <button onClick={refetch}>Retry</button>
            </div>
          )
        );
      }

      return (
        <WrappedComponent
          {...this.props}
          data={data}
          loading={loading}
          error={error}
          refetch={refetch}
        />
      );
    }
  };
}

// Usage
const UserListWithData = withDataFetching(
  UserList,
  () => fetch("/api/users").then((res) => res.json()),
  {
    refetchOnPropsChange: (prevProps, props) => prevProps.page !== props.page,
    loadingComponent: <CustomLoader />,
    errorComponent: <CustomError />,
  }
);
```

### 3. Form Validation HOC

```jsx
function withFormValidation(WrappedComponent, validationSchema) {
  return class EnhancedComponent extends React.Component {
    constructor(props) {
      super(props);
      this.state = {
        values: props.initialValues || {},
        errors: {},
        touched: {},
        isValid: true,
      };
    }

    validateField = (name, value) => {
      if (!validationSchema[name]) return "";

      try {
        validationSchema[name].validateSync(value);
        return "";
      } catch (error) {
        return error.message;
      }
    };

    validateForm = () => {
      const errors = {};
      let isValid = true;

      Object.keys(this.state.values).forEach((field) => {
        const error = this.validateField(field, this.state.values[field]);
        if (error) {
          errors[field] = error;
          isValid = false;
        }
      });

      this.setState({ errors, isValid });
      return isValid;
    };

    handleChange = (name, value) => {
      this.setState((prevState) => ({
        values: {
          ...prevState.values,
          [name]: value,
        },
        errors: {
          ...prevState.errors,
          [name]: "", // Clear error when user types
        },
      }));
    };

    handleBlur = (name) => {
      const value = this.state.values[name];
      const error = this.validateField(name, value);

      this.setState((prevState) => ({
        touched: {
          ...prevState.touched,
          [name]: true,
        },
        errors: {
          ...prevState.errors,
          [name]: error,
        },
      }));
    };

    handleSubmit = (e) => {
      e.preventDefault();
      const isValid = this.validateForm();

      if (isValid) {
        this.props.onSubmit(this.state.values);
      }
    };

    render() {
      const formProps = {
        ...this.props,
        formState: this.state,
        handleChange: this.handleChange,
        handleBlur: this.handleBlur,
        handleSubmit: this.handleSubmit,
        validateForm: this.validateForm,
      };

      return <WrappedComponent {...formProps} />;
    }
  };
}

// Usage
const validationSchema = {
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().min(6, "Password must be at least 6 characters"),
};

const LoginFormWithValidation = withFormValidation(LoginForm, validationSchema);
```

## Exercises

### Exercise 1: Basic HOC

Create a basic HOC that:

- Takes a component and wraps it with a border
- Adds a title prop to the wrapped component
- Preserves all original props

### Exercise 2: State Management HOC

Create a HOC that:

- Manages a counter state
- Provides increment and decrement functions
- Passes the counter value and functions as props

### Exercise 3: Data Fetching HOC

Create a HOC that:

- Fetches data from an API endpoint
- Handles loading and error states
- Provides refetch functionality
- Passes data and state as props

### Exercise 4: Form Validation HOC

Create a HOC that:

- Manages form state (values, errors, touched)
- Provides validation functions
- Handles form submission
- Supports custom validation rules

### Exercise 5: Authentication HOC

Create a HOC that:

- Checks user authentication status
- Redirects to login if not authenticated
- Provides user data to wrapped component
- Supports role-based access control

## Summary

Higher-Order Components are a powerful pattern for reusing component logic in React. They allow you to enhance components with additional functionality while maintaining clean separation of concerns.

Key takeaways:

- HOCs are functions that return enhanced components
- Use them for cross-cutting concerns like authentication, data fetching, and form validation
- Preserve component identity and pass through props
- Consider custom hooks as an alternative for functional components
- Compose multiple HOCs for complex functionality
- Follow best practices for maintainability and performance

In the next module, we'll explore the Render Props pattern as an alternative to HOCs for component composition.
