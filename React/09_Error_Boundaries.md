# React Error Boundaries

## Table of Contents

1. [Introduction to Error Boundaries](#introduction-to-error-boundaries)
2. [Why Error Boundaries?](#why-error-boundaries)
3. [Creating Error Boundaries](#creating-error-boundaries)
4. [Error Boundary Lifecycle](#error-boundary-lifecycle)
5. [Error Boundary Patterns](#error-boundary-patterns)
6. [Error Boundary Best Practices](#error-boundary-best-practices)
7. [Testing Error Boundaries](#testing-error-boundaries)
8. [Real-world Examples](#real-world-examples)
9. [Exercises](#exercises)

## Introduction to Error Boundaries

Error Boundaries are React components that catch JavaScript errors anywhere in their child component tree, log those errors, and display a fallback UI instead of the component tree that crashed.

### Key Characteristics

- **Class Components Only**: Error boundaries must be class components (not functional components)
- **Catch JavaScript Errors**: They catch errors in the component tree below them
- **Fallback UI**: Display a custom error UI when errors occur
- **Error Logging**: Log error information for debugging
- **Prevent App Crashes**: Stop errors from bubbling up and crashing the entire app

### What Error Boundaries Don't Catch

- Event handlers
- Asynchronous code (setTimeout, requestAnimationFrame, etc.)
- Server-side rendering
- Errors thrown in the error boundary itself

## Why Error Boundaries?

### Without Error Boundaries

```jsx
// ❌ Bad - No error handling
function BuggyComponent() {
  const [data, setData] = useState(null);

  // This will crash the entire app if data is null
  return <div>{data.name}</div>;
}

function App() {
  return (
    <div>
      <Header />
      <BuggyComponent /> {/* App crashes here */}
      <Footer /> {/* Never renders */}
    </div>
  );
}
```

### With Error Boundaries

```jsx
// ✅ Good - With error boundary
function App() {
  return (
    <div>
      <Header />
      <ErrorBoundary fallback={<ErrorFallback />}>
        <BuggyComponent />
      </ErrorBoundary>
      <Footer /> {/* Still renders */}
    </div>
  );
}
```

## Creating Error Boundaries

### Basic Error Boundary

```jsx
import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error information
    console.error("Error caught by boundary:", error, errorInfo);

    this.setState({
      error: error,
      errorInfo: errorInfo,
    });

    // You can also log the error to an error reporting service
    // logErrorToService(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return (
        this.props.fallback || (
          <div style={{ padding: "20px", border: "1px solid red" }}>
            <h2>Something went wrong.</h2>
            <details style={{ whiteSpace: "pre-wrap" }}>
              {this.state.error && this.state.error.toString()}
              <br />
              {this.state.errorInfo.componentStack}
            </details>
          </div>
        )
      );
    }

    return this.props.children;
  }
}

// Usage
function App() {
  return (
    <ErrorBoundary fallback={<div>Something went wrong!</div>}>
      <BuggyComponent />
    </ErrorBoundary>
  );
}
```

### Error Boundary with Retry

```jsx
class ErrorBoundaryWithRetry extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
    this.setState({
      error: error,
      errorInfo: errorInfo,
    });
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: this.state.retryCount + 1,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "20px", textAlign: "center" }}>
          <h2>Something went wrong!</h2>
          <p>Retry count: {this.state.retryCount}</p>
          <button onClick={this.handleRetry}>Try Again</button>
          {this.props.showDetails && (
            <details style={{ marginTop: "10px", textAlign: "left" }}>
              <summary>Error Details</summary>
              <pre>{this.state.error && this.state.error.toString()}</pre>
              <pre>{this.state.errorInfo.componentStack}</pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
```

## Error Boundary Lifecycle

### Lifecycle Methods

```jsx
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  // 1. Called during render phase - must be pure
  static getDerivedStateFromError(error) {
    // Return new state to trigger re-render with fallback UI
    return { hasError: true, error };
  }

  // 2. Called after error is caught - can have side effects
  componentDidCatch(error, errorInfo) {
    // Log error, send to monitoring service, etc.
    console.error("Error Boundary caught an error:", error, errorInfo);

    // errorInfo contains:
    // - componentStack: Stack trace of the component tree
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || <h1>Something went wrong.</h1>;
    }

    return this.props.children;
  }
}
```

### Error Boundary with Reset

```jsx
class ErrorBoundaryWithReset extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      key: 0, // Used to force re-mount of children
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      key: this.state.key + 1, // Force re-mount
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div>
          <h2>Something went wrong!</h2>
          <button onClick={this.handleReset}>Reset Component</button>
        </div>
      );
    }

    // Key prop forces complete re-mount of children
    return <div key={this.state.key}>{this.props.children}</div>;
  }
}
```

## Error Boundary Patterns

### 1. Granular Error Boundaries

```jsx
// Wrap individual components that might fail
function App() {
  return (
    <div>
      <Header />
      <ErrorBoundary fallback={<div>Navigation failed</div>}>
        <Navigation />
      </ErrorBoundary>
      <ErrorBoundary fallback={<div>Main content failed</div>}>
        <MainContent />
      </ErrorBoundary>
      <ErrorBoundary fallback={<div>Sidebar failed</div>}>
        <Sidebar />
      </ErrorBoundary>
      <Footer />
    </div>
  );
}
```

### 2. Route-Level Error Boundaries

```jsx
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/dashboard"
          element={
            <ErrorBoundary fallback={<DashboardError />}>
              <Dashboard />
            </ErrorBoundary>
          }
        />
        <Route
          path="/profile"
          element={
            <ErrorBoundary fallback={<ProfileError />}>
              <Profile />
            </ErrorBoundary>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
```

### 3. Feature-Level Error Boundaries

```jsx
// Wrap entire features that might fail
function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>
      <ErrorBoundary fallback={<div>Analytics failed to load</div>}>
        <AnalyticsWidget />
      </ErrorBoundary>
      <ErrorBoundary fallback={<div>Recent activity failed to load</div>}>
        <RecentActivity />
      </ErrorBoundary>
      <ErrorBoundary fallback={<div>Notifications failed to load</div>}>
        <Notifications />
      </ErrorBoundary>
    </div>
  );
}
```

### 4. Error Boundary with Error Reporting

```jsx
class ErrorBoundaryWithReporting extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Send to error reporting service
    this.reportError(error, errorInfo);
  }

  reportError = async (error, errorInfo) => {
    try {
      await fetch("/api/errors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          error: error.message,
          stack: error.stack,
          componentStack: errorInfo.componentStack,
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
          url: window.location.href,
        }),
      });
    } catch (reportingError) {
      console.error("Failed to report error:", reportingError);
    }
  };

  render() {
    if (this.state.hasError) {
      return this.props.fallback || <div>Something went wrong</div>;
    }

    return this.props.children;
  }
}
```

## Error Boundary Best Practices

### 1. Use Multiple Error Boundaries

```jsx
// ✅ Good - Granular error boundaries
function App() {
  return (
    <ErrorBoundary fallback={<AppError />}>
      <Header />
      <ErrorBoundary fallback={<ContentError />}>
        <MainContent />
      </ErrorBoundary>
      <ErrorBoundary fallback={<SidebarError />}>
        <Sidebar />
      </ErrorBoundary>
      <Footer />
    </ErrorBoundary>
  );
}

// ❌ Bad - Single error boundary for everything
function App() {
  return (
    <ErrorBoundary fallback={<AppError />}>
      <Header />
      <MainContent />
      <Sidebar />
      <Footer />
    </ErrorBoundary>
  );
}
```

### 2. Provide Meaningful Fallback UI

```jsx
// ✅ Good - Helpful fallback
function UserProfileError() {
  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h3>Unable to load profile</h3>
      <p>We're having trouble loading your profile information.</p>
      <button onClick={() => window.location.reload()}>Refresh Page</button>
    </div>
  );
}

// ❌ Bad - Generic fallback
function UserProfileError() {
  return <div>Error</div>;
}
```

### 3. Handle Different Error Types

```jsx
class SmartErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorType: null };
  }

  static getDerivedStateFromError(error) {
    let errorType = "unknown";

    if (error.name === "TypeError") {
      errorType = "type";
    } else if (error.name === "ReferenceError") {
      errorType = "reference";
    } else if (error.message.includes("network")) {
      errorType = "network";
    }

    return { hasError: true, errorType };
  }

  render() {
    if (this.state.hasError) {
      switch (this.state.errorType) {
        case "network":
          return <NetworkErrorFallback />;
        case "type":
          return <TypeErrorFallback />;
        default:
          return <GenericErrorFallback />;
      }
    }

    return this.props.children;
  }
}
```

### 4. Don't Overuse Error Boundaries

```jsx
// ✅ Good - Use for components that might fail
<ErrorBoundary fallback={<div>Widget failed</div>}>
  <ThirdPartyWidget />
</ErrorBoundary>

// ❌ Bad - Don't wrap simple components
<ErrorBoundary fallback={<div>Error</div>}>
  <div>Hello World</div>
</ErrorBoundary>
```

## Testing Error Boundaries

### Testing with React Testing Library

```jsx
import { render, screen } from "@testing-library/react";
import { ErrorBoundary } from "./ErrorBoundary";

// Component that throws an error
const ThrowError = ({ shouldThrow }) => {
  if (shouldThrow) {
    throw new Error("Test error");
  }
  return <div>No error</div>;
};

test("renders fallback UI when error occurs", () => {
  // Suppress console.error for this test
  const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

  render(
    <ErrorBoundary fallback={<div>Error occurred</div>}>
      <ThrowError shouldThrow={true} />
    </ErrorBoundary>
  );

  expect(screen.getByText("Error occurred")).toBeInTheDocument();

  consoleSpy.mockRestore();
});

test("renders children when no error occurs", () => {
  render(
    <ErrorBoundary fallback={<div>Error occurred</div>}>
      <ThrowError shouldThrow={false} />
    </ErrorBoundary>
  );

  expect(screen.getByText("No error")).toBeInTheDocument();
});
```

### Testing Error Reporting

```jsx
test("reports error when componentDidCatch is called", () => {
  const mockReportError = jest.fn();
  const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

  // Mock the error reporting function
  jest
    .spyOn(global, "fetch")
    .mockImplementation(() => Promise.resolve({ ok: true }));

  render(
    <ErrorBoundaryWithReporting fallback={<div>Error</div>}>
      <ThrowError shouldThrow={true} />
    </ErrorBoundaryWithReporting>
  );

  // Verify that error reporting was called
  expect(global.fetch).toHaveBeenCalledWith("/api/errors", expect.any(Object));

  consoleSpy.mockRestore();
  global.fetch.mockRestore();
});
```

## Real-world Examples

### 1. E-commerce Product Page

```jsx
function ProductPage({ productId }) {
  return (
    <div>
      <Header />
      <ErrorBoundary fallback={<ProductError productId={productId} />}>
        <ProductDetails productId={productId} />
      </ErrorBoundary>
      <ErrorBoundary fallback={<ReviewsError />}>
        <ProductReviews productId={productId} />
      </ErrorBoundary>
      <ErrorBoundary fallback={<RecommendationsError />}>
        <ProductRecommendations productId={productId} />
      </ErrorBoundary>
      <Footer />
    </div>
  );
}

function ProductError({ productId }) {
  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h2>Unable to load product</h2>
      <p>We're having trouble loading product details.</p>
      <button onClick={() => window.location.reload()}>Try Again</button>
      <button onClick={() => window.history.back()}>Go Back</button>
    </div>
  );
}
```

### 2. Dashboard with Multiple Widgets

```jsx
function Dashboard() {
  return (
    <div className="dashboard">
      <ErrorBoundary fallback={<WidgetError title="Analytics" />}>
        <AnalyticsWidget />
      </ErrorBoundary>

      <ErrorBoundary fallback={<WidgetError title="Recent Orders" />}>
        <RecentOrdersWidget />
      </ErrorBoundary>

      <ErrorBoundary fallback={<WidgetError title="Notifications" />}>
        <NotificationsWidget />
      </ErrorBoundary>

      <ErrorBoundary fallback={<WidgetError title="Charts" />}>
        <ChartsWidget />
      </ErrorBoundary>
    </div>
  );
}

function WidgetError({ title }) {
  return (
    <div className="widget-error">
      <h3>{title} Widget</h3>
      <p>This widget is temporarily unavailable.</p>
      <button onClick={() => window.location.reload()}>Refresh</button>
    </div>
  );
}
```

### 3. Form with Validation Errors

```jsx
function UserForm() {
  return (
    <form>
      <ErrorBoundary fallback={<FieldError field="name" />}>
        <NameField />
      </ErrorBoundary>

      <ErrorBoundary fallback={<FieldError field="email" />}>
        <EmailField />
      </ErrorBoundary>

      <ErrorBoundary fallback={<FieldError field="address" />}>
        <AddressField />
      </ErrorBoundary>

      <button type="submit">Submit</button>
    </form>
  );
}

function FieldError({ field }) {
  return (
    <div className="field-error">
      <label>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
      <input type="text" placeholder={`Enter your ${field}`} disabled />
      <span className="error-message">Unable to load {field} field</span>
    </div>
  );
}
```

## Exercises

### Exercise 1: Basic Error Boundary

Create a basic error boundary that:

- Catches JavaScript errors in child components
- Displays a custom fallback UI
- Logs error information to console
- Provides a retry mechanism

### Exercise 2: Error Boundary with Error Types

Create an error boundary that:

- Detects different types of errors (network, syntax, etc.)
- Displays different fallback UIs based on error type
- Provides appropriate recovery actions for each error type

### Exercise 3: Error Boundary with Error Reporting

Create an error boundary that:

- Sends error information to a reporting service
- Includes user context (user ID, page URL, etc.)
- Handles reporting failures gracefully
- Provides offline error storage

### Exercise 4: Granular Error Boundaries

Create a component tree with multiple error boundaries:

- Wrap individual features that might fail
- Provide specific fallback UIs for each feature
- Ensure one feature's failure doesn't affect others

### Exercise 5: Error Boundary Testing

Write comprehensive tests for error boundaries:

- Test error catching functionality
- Test fallback UI rendering
- Test error reporting
- Test retry mechanisms

## Summary

Error Boundaries are essential for building robust React applications. They provide a way to gracefully handle JavaScript errors and prevent the entire application from crashing.

Key takeaways:

- Error boundaries must be class components
- Use `getDerivedStateFromError` to update state
- Use `componentDidCatch` for side effects like logging
- Implement multiple error boundaries for granular control
- Provide meaningful fallback UIs
- Test error boundaries thoroughly
- Don't overuse error boundaries for simple components

In the next module, we'll explore Higher-Order Components (HOCs) for code reuse and component composition.
