# Testing React Applications - Complete Guide

## Table of Contents

1. [Testing Fundamentals](#testing-fundamentals)
2. [Jest Basics](#jest-basics)
3. [React Testing Library](#react-testing-library)
4. [Component Testing](#component-testing)
5. [Hook Testing](#hook-testing)
6. [Integration Testing](#integration-testing)
7. [Mocking](#mocking)
8. [Best Practices](#best-practices)

## Testing Fundamentals

### Why Test React Applications?

- **Confidence**: Ensure code works as expected
- **Regression Prevention**: Catch bugs before they reach production
- **Documentation**: Tests serve as living documentation
- **Refactoring Safety**: Make changes with confidence
- **Better Design**: Writing tests often leads to better code structure

### Types of Tests

1. **Unit Tests**: Test individual functions/components in isolation
2. **Integration Tests**: Test how components work together
3. **End-to-End Tests**: Test complete user workflows
4. **Snapshot Tests**: Capture component output for regression detection

## Jest Basics

### Setting Up Jest

```bash
# Install Jest and testing utilities
npm install --save-dev jest @testing-library/react @testing-library/jest-dom

# Add to package.json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

### Basic Jest Test

```javascript
// utils/math.js
export function add(a, b) {
  return a + b;
}

export function multiply(a, b) {
  return a * b;
}

export function divide(a, b) {
  if (b === 0) {
    throw new Error("Division by zero");
  }
  return a / b;
}

// utils/math.test.js
import { add, multiply, divide } from "./math";

describe("Math utilities", () => {
  describe("add", () => {
    it("should add two positive numbers", () => {
      expect(add(2, 3)).toBe(5);
    });

    it("should handle negative numbers", () => {
      expect(add(-1, 1)).toBe(0);
    });

    it("should handle zero", () => {
      expect(add(5, 0)).toBe(5);
    });
  });

  describe("multiply", () => {
    it("should multiply two numbers", () => {
      expect(multiply(2, 3)).toBe(6);
    });

    it("should handle zero", () => {
      expect(multiply(5, 0)).toBe(0);
    });
  });

  describe("divide", () => {
    it("should divide two numbers", () => {
      expect(divide(6, 2)).toBe(3);
    });

    it("should throw error for division by zero", () => {
      expect(() => divide(5, 0)).toThrow("Division by zero");
    });
  });
});
```

### Jest Matchers

```javascript
describe("Jest Matchers", () => {
  it("equality matchers", () => {
    expect(2 + 2).toBe(4);
    expect({ name: "John" }).toEqual({ name: "John" });
    expect([1, 2, 3]).toContain(2);
  });

  it("truthiness matchers", () => {
    expect(true).toBeTruthy();
    expect(false).toBeFalsy();
    expect(null).toBeNull();
    expect(undefined).toBeUndefined();
  });

  it("number matchers", () => {
    expect(4).toBeGreaterThan(3);
    expect(4).toBeLessThan(5);
    expect(3.14159).toBeCloseTo(3.14, 2);
  });

  it("string matchers", () => {
    expect("Hello World").toMatch(/World/);
    expect("Hello World").toContain("Hello");
  });

  it("array matchers", () => {
    expect([1, 2, 3]).toHaveLength(3);
    expect([1, 2, 3]).toContain(2);
  });

  it("exception matchers", () => {
    expect(() => {
      throw new Error("Test error");
    }).toThrow("Test error");
  });
});
```

## React Testing Library

### Setting Up React Testing Library

```javascript
// setupTests.js
import "@testing-library/jest-dom";

// Extend expect
expect.extend({
  toBeInTheDocument(received) {
    const pass = received !== null;
    if (pass) {
      return {
        message: () => `expected ${received} not to be in the document`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be in the document`,
        pass: false,
      };
    }
  },
});
```

### Basic Component Test

```jsx
// components/Button.jsx
import React from "react";

function Button({ children, onClick, disabled = false, variant = "primary" }) {
  return (
    <button
      className={`btn btn-${variant}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

export default Button;

// components/Button.test.jsx
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import Button from "./Button";

describe("Button Component", () => {
  it("renders button with correct text", () => {
    render(<Button>Click me</Button>);

    expect(
      screen.getByRole("button", { name: "Click me" })
    ).toBeInTheDocument();
  });

  it("calls onClick when clicked", () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    fireEvent.click(screen.getByRole("button"));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("is disabled when disabled prop is true", () => {
    render(<Button disabled>Click me</Button>);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("applies correct variant class", () => {
    render(<Button variant="secondary">Click me</Button>);

    expect(screen.getByRole("button")).toHaveClass("btn-secondary");
  });

  it("does not call onClick when disabled", () => {
    const handleClick = jest.fn();
    render(
      <Button onClick={handleClick} disabled>
        Click me
      </Button>
    );

    fireEvent.click(screen.getByRole("button"));

    expect(handleClick).not.toHaveBeenCalled();
  });
});
```

## Component Testing

### Form Component Testing

```jsx
// components/LoginForm.jsx
import React, { useState } from "react";

function LoginForm({ onSubmit, loading = false }) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Basic validation
    const newErrors = {};
    if (!formData.email) newErrors.email = "Email is required";
    if (!formData.password) newErrors.password = "Password is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        {errors.email && (
          <div id="email-error" role="alert">
            {errors.email}
          </div>
        )}
      </div>

      <div>
        <label htmlFor="password">Password:</label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          aria-describedby={errors.password ? "password-error" : undefined}
        />
        {errors.password && (
          <div id="password-error" role="alert">
            {errors.password}
          </div>
        )}
      </div>

      <button type="submit" disabled={loading}>
        {loading ? "Logging in..." : "Login"}
      </button>
    </form>
  );
}

export default LoginForm;

// components/LoginForm.test.jsx
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginForm from "./LoginForm";

describe("LoginForm Component", () => {
  it("renders form fields", () => {
    render(<LoginForm onSubmit={jest.fn()} />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });

  it("updates form fields when user types", async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={jest.fn()} />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "password123");

    expect(emailInput).toHaveValue("test@example.com");
    expect(passwordInput).toHaveValue("password123");
  });

  it("shows validation errors for empty fields", async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={jest.fn()} />);

    const submitButton = screen.getByRole("button", { name: /login/i });
    await user.click(submitButton);

    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
  });

  it("calls onSubmit with form data when valid", async () => {
    const user = userEvent.setup();
    const mockOnSubmit = jest.fn();
    render(<LoginForm onSubmit={mockOnSubmit} />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /login/i });

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "password123");
    await user.click(submitButton);

    expect(mockOnSubmit).toHaveBeenCalledWith({
      email: "test@example.com",
      password: "password123",
    });
  });

  it("clears validation errors when user starts typing", async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={jest.fn()} />);

    // Submit empty form to show errors
    const submitButton = screen.getByRole("button", { name: /login/i });
    await user.click(submitButton);

    expect(screen.getByText("Email is required")).toBeInTheDocument();

    // Start typing in email field
    const emailInput = screen.getByLabelText(/email/i);
    await user.type(emailInput, "test");

    // Error should be cleared
    expect(screen.queryByText("Email is required")).not.toBeInTheDocument();
  });

  it("shows loading state", () => {
    render(<LoginForm onSubmit={jest.fn()} loading={true} />);

    expect(screen.getByRole("button", { name: /logging in/i })).toBeDisabled();
  });

  it("is accessible", () => {
    render(<LoginForm onSubmit={jest.fn()} />);

    // Check for proper labels
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();

    // Check for proper ARIA attributes
    const emailInput = screen.getByLabelText(/email/i);
    expect(emailInput).toHaveAttribute("type", "email");
  });
});
```

### Async Component Testing

```jsx
// components/UserProfile.jsx
import React, { useState, useEffect } from "react";

function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/users/${userId}`);

        if (!response.ok) {
          throw new Error("Failed to fetch user");
        }

        const userData = await response.json();
        setUser(userData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!user) {
    return <div>User not found</div>;
  }

  return (
    <div>
      <h1>{user.name}</h1>
      <p>Email: {user.email}</p>
      <p>Role: {user.role}</p>
    </div>
  );
}

export default UserProfile;

// components/UserProfile.test.jsx
import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import UserProfile from "./UserProfile";

// Mock fetch
global.fetch = jest.fn();

describe("UserProfile Component", () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  it("shows loading state initially", () => {
    render(<UserProfile userId="123" />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("displays user data when fetch succeeds", async () => {
    const mockUser = {
      id: "123",
      name: "John Doe",
      email: "john@example.com",
      role: "admin",
    };

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockUser,
    });

    render(<UserProfile userId="123" />);

    await waitFor(() => {
      expect(screen.getByText("John Doe")).toBeInTheDocument();
    });

    expect(screen.getByText("Email: john@example.com")).toBeInTheDocument();
    expect(screen.getByText("Role: admin")).toBeInTheDocument();
  });

  it("shows error when fetch fails", async () => {
    fetch.mockRejectedValueOnce(new Error("Network error"));

    render(<UserProfile userId="123" />);

    await waitFor(() => {
      expect(screen.getByText("Error: Network error")).toBeInTheDocument();
    });
  });

  it("shows error when response is not ok", async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
    });

    render(<UserProfile userId="123" />);

    await waitFor(() => {
      expect(
        screen.getByText("Error: Failed to fetch user")
      ).toBeInTheDocument();
    });
  });

  it("calls fetch with correct URL", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: "123", name: "John" }),
    });

    render(<UserProfile userId="123" />);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith("/api/users/123");
    });
  });
});
```

## Hook Testing

### Custom Hook Testing

```jsx
// hooks/useCounter.js
import { useState, useCallback } from "react";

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

  return {
    count,
    increment,
    decrement,
    reset,
  };
}

export default useCounter;

// hooks/useCounter.test.js
import { renderHook, act } from "@testing-library/react";
import useCounter from "./useCounter";

describe("useCounter Hook", () => {
  it("should initialize with default value", () => {
    const { result } = renderHook(() => useCounter());

    expect(result.current.count).toBe(0);
  });

  it("should initialize with custom value", () => {
    const { result } = renderHook(() => useCounter(10));

    expect(result.current.count).toBe(10);
  });

  it("should increment count", () => {
    const { result } = renderHook(() => useCounter(0));

    act(() => {
      result.current.increment();
    });

    expect(result.current.count).toBe(1);
  });

  it("should decrement count", () => {
    const { result } = renderHook(() => useCounter(5));

    act(() => {
      result.current.decrement();
    });

    expect(result.current.count).toBe(4);
  });

  it("should reset count to initial value", () => {
    const { result } = renderHook(() => useCounter(10));

    act(() => {
      result.current.increment();
      result.current.increment();
    });

    expect(result.current.count).toBe(12);

    act(() => {
      result.current.reset();
    });

    expect(result.current.count).toBe(10);
  });

  it("should provide stable function references", () => {
    const { result, rerender } = renderHook(() => useCounter());

    const firstIncrement = result.current.increment;
    const firstDecrement = result.current.decrement;
    const firstReset = result.current.reset;

    rerender();

    expect(result.current.increment).toBe(firstIncrement);
    expect(result.current.decrement).toBe(firstDecrement);
    expect(result.current.reset).toBe(firstReset);
  });
});
```

### Async Hook Testing

```jsx
// hooks/useFetch.js
import { useState, useEffect } from "react";

function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(url);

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
    };

    if (url) {
      fetchData();
    }
  }, [url]);

  return { data, loading, error };
}

export default useFetch;

// hooks/useFetch.test.js
import { renderHook, waitFor } from "@testing-library/react";
import useFetch from "./useFetch";

// Mock fetch
global.fetch = jest.fn();

describe("useFetch Hook", () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  it("should return initial state", () => {
    const { result } = renderHook(() => useFetch("/api/data"));

    expect(result.current.data).toBe(null);
    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBe(null);
  });

  it("should fetch data successfully", async () => {
    const mockData = { id: 1, name: "Test" };

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    });

    const { result } = renderHook(() => useFetch("/api/data"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData);
    expect(result.current.error).toBe(null);
  });

  it("should handle fetch error", async () => {
    fetch.mockRejectedValueOnce(new Error("Network error"));

    const { result } = renderHook(() => useFetch("/api/data"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toBe(null);
    expect(result.current.error).toBe("Network error");
  });

  it("should handle HTTP error", async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
    });

    const { result } = renderHook(() => useFetch("/api/data"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toBe(null);
    expect(result.current.error).toBe("HTTP error! status: 404");
  });

  it("should refetch when URL changes", async () => {
    const mockData1 = { id: 1, name: "Data 1" };
    const mockData2 = { id: 2, name: "Data 2" };

    fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockData1,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockData2,
      });

    const { result, rerender } = renderHook(({ url }) => useFetch(url), {
      initialProps: { url: "/api/data1" },
    });

    await waitFor(() => {
      expect(result.current.data).toEqual(mockData1);
    });

    rerender({ url: "/api/data2" });

    await waitFor(() => {
      expect(result.current.data).toEqual(mockData2);
    });

    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
```

## Integration Testing

### Component Integration Test

```jsx
// components/UserList.jsx
import React from "react";
import UserCard from "./UserCard";

function UserList({ users, onUserSelect }) {
  return (
    <div>
      <h2>Users ({users.length})</h2>
      <div>
        {users.map((user) => (
          <UserCard
            key={user.id}
            user={user}
            onSelect={() => onUserSelect(user)}
          />
        ))}
      </div>
    </div>
  );
}

// components/UserCard.jsx
import React from "react";

function UserCard({ user, onSelect }) {
  return (
    <div onClick={onSelect} role="button" tabIndex={0}>
      <h3>{user.name}</h3>
      <p>{user.email}</p>
      <p>Role: {user.role}</p>
    </div>
  );
}

// components/UserList.test.jsx
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import UserList from "./UserList";

const mockUsers = [
  { id: 1, name: "John Doe", email: "john@example.com", role: "admin" },
  { id: 2, name: "Jane Smith", email: "jane@example.com", role: "user" },
];

describe("UserList Integration", () => {
  it("renders user cards for each user", () => {
    render(<UserList users={mockUsers} onUserSelect={jest.fn()} />);

    expect(screen.getByText("Users (2)")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
  });

  it("calls onUserSelect when user card is clicked", () => {
    const mockOnUserSelect = jest.fn();
    render(<UserList users={mockUsers} onUserSelect={mockOnUserSelect} />);

    fireEvent.click(screen.getByText("John Doe"));

    expect(mockOnUserSelect).toHaveBeenCalledWith(mockUsers[0]);
  });

  it("handles keyboard navigation", () => {
    const mockOnUserSelect = jest.fn();
    render(<UserList users={mockUsers} onUserSelect={mockOnUserSelect} />);

    const firstUserCard = screen
      .getByText("John Doe")
      .closest('[role="button"]');
    firstUserCard.focus();

    fireEvent.keyDown(firstUserCard, { key: "Enter" });

    expect(mockOnUserSelect).toHaveBeenCalledWith(mockUsers[0]);
  });

  it("displays correct user count", () => {
    render(<UserList users={mockUsers} onUserSelect={jest.fn()} />);

    expect(screen.getByText("Users (2)")).toBeInTheDocument();
  });
});
```

## Mocking

### Mocking Functions and Modules

```javascript
// utils/api.js
export async function fetchUser(id) {
  const response = await fetch(`/api/users/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch user");
  }
  return response.json();
}

export async function updateUser(id, data) {
  const response = await fetch(`/api/users/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to update user");
  }
  return response.json();
}

// utils/api.test.js
import { fetchUser, updateUser } from "./api";

// Mock fetch globally
global.fetch = jest.fn();

describe("API Utils", () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  describe("fetchUser", () => {
    it("should fetch user successfully", async () => {
      const mockUser = { id: 1, name: "John Doe" };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser,
      });

      const result = await fetchUser(1);

      expect(result).toEqual(mockUser);
      expect(fetch).toHaveBeenCalledWith("/api/users/1");
    });

    it("should throw error when response is not ok", async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      await expect(fetchUser(1)).rejects.toThrow("Failed to fetch user");
    });
  });

  describe("updateUser", () => {
    it("should update user successfully", async () => {
      const mockUser = { id: 1, name: "John Updated" };
      const updateData = { name: "John Updated" };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser,
      });

      const result = await updateUser(1, updateData);

      expect(result).toEqual(mockUser);
      expect(fetch).toHaveBeenCalledWith("/api/users/1", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData),
      });
    });
  });
});
```

### Mocking Components

```jsx
// components/UserProfile.jsx
import React from "react";
import UserAvatar from "./UserAvatar";
import UserDetails from "./UserDetails";

function UserProfile({ user }) {
  return (
    <div>
      <UserAvatar user={user} />
      <UserDetails user={user} />
    </div>
  );
}

// components/UserProfile.test.jsx
import React from "react";
import { render, screen } from "@testing-library/react";
import UserProfile from "./UserProfile";

// Mock child components
jest.mock("./UserAvatar", () => {
  return function MockUserAvatar({ user }) {
    return <div data-testid="user-avatar">{user.name}</div>;
  };
});

jest.mock("./UserDetails", () => {
  return function MockUserDetails({ user }) {
    return <div data-testid="user-details">{user.email}</div>;
  };
});

describe("UserProfile Component", () => {
  const mockUser = {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
  };

  it("renders user avatar and details", () => {
    render(<UserProfile user={mockUser} />);

    expect(screen.getByTestId("user-avatar")).toBeInTheDocument();
    expect(screen.getByTestId("user-details")).toBeInTheDocument();
  });

  it("passes user data to child components", () => {
    render(<UserProfile user={mockUser} />);

    expect(screen.getByTestId("user-avatar")).toHaveTextContent("John Doe");
    expect(screen.getByTestId("user-details")).toHaveTextContent(
      "john@example.com"
    );
  });
});
```

## Best Practices

### 1. **Test Structure (AAA Pattern)**

```javascript
describe("Component/Function Name", () => {
  it("should do something specific", () => {
    // Arrange - Set up test data and conditions
    const input = "test data";
    const expectedOutput = "expected result";

    // Act - Execute the function/component
    const result = someFunction(input);

    // Assert - Verify the results
    expect(result).toBe(expectedOutput);
  });
});
```

### 2. **Test Naming**

```javascript
describe("LoginForm", () => {
  it("should display validation error when email is empty", () => {
    // Test implementation
  });

  it("should call onSubmit with form data when valid", () => {
    // Test implementation
  });

  it("should disable submit button when loading", () => {
    // Test implementation
  });
});
```

### 3. **Testing User Interactions**

```javascript
import userEvent from "@testing-library/user-event";

it("should handle user input correctly", async () => {
  const user = userEvent.setup();
  render(<MyComponent />);

  const input = screen.getByRole("textbox");
  await user.type(input, "Hello World");

  expect(input).toHaveValue("Hello World");
});
```

### 4. **Testing Accessibility**

```javascript
it("should be accessible", () => {
  render(<MyComponent />);

  // Check for proper ARIA attributes
  expect(screen.getByRole("button")).toHaveAttribute("aria-label");

  // Check for proper focus management
  screen.getByRole("button").focus();
  expect(screen.getByRole("button")).toHaveFocus();
});
```

### 5. **Testing Error Boundaries**

```javascript
import { ErrorBoundary } from "react-error-boundary";

it("should handle component errors gracefully", () => {
  const ThrowError = () => {
    throw new Error("Test error");
  };

  render(
    <ErrorBoundary fallback={<div>Error occurred</div>}>
      <ThrowError />
    </ErrorBoundary>
  );

  expect(screen.getByText("Error occurred")).toBeInTheDocument();
});
```

---

This comprehensive testing guide covers all essential aspects of testing React applications. Practice writing tests for your components and explore advanced testing patterns to build robust, maintainable applications!
