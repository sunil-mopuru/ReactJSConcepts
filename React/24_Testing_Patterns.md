# Testing Patterns

## Table of Contents

1. [Introduction to Testing Patterns](#introduction-to-testing-patterns)
2. [Unit Testing Patterns](#unit-testing-patterns)
3. [Component Testing Patterns](#component-testing-patterns)
4. [Integration Testing Patterns](#integration-testing-patterns)
5. [Custom Hook Testing](#custom-hook-testing)
6. [Context Testing](#context-testing)
7. [Async Testing](#async-testing)
8. [Mocking Patterns](#mocking-patterns)
9. [Test Organization](#test-organization)
10. [Best Practices](#best-practices)
11. [Real-world Examples](#real-world-examples)
12. [Exercises](#exercises)

## Introduction to Testing Patterns

Testing patterns help ensure code quality, prevent regressions, and provide confidence when refactoring. They establish consistent approaches to testing React applications.

### Why Testing Patterns Matter

- **Code Quality**: Ensures reliable and maintainable code
- **Regression Prevention**: Catches bugs before they reach production
- **Refactoring Confidence**: Allows safe code changes
- **Documentation**: Tests serve as living documentation
- **Team Collaboration**: Consistent patterns improve team efficiency

### Testing Types

- **Unit Tests**: Test individual functions and components
- **Integration Tests**: Test component interactions
- **E2E Tests**: Test complete user workflows
- **Visual Tests**: Test UI appearance and behavior

## Unit Testing Patterns

### Function Testing

```jsx
// utils/calculator.js
export const add = (a, b) => a + b;
export const subtract = (a, b) => a - b;
export const multiply = (a, b) => a * b;
export const divide = (a, b) => {
  if (b === 0) {
    throw new Error("Division by zero");
  }
  return a / b;
};

// utils/calculator.test.js
import { add, subtract, multiply, divide } from "./calculator";

describe("Calculator", () => {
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

  describe("subtract", () => {
    it("should subtract two numbers", () => {
      expect(subtract(5, 3)).toBe(2);
    });

    it("should handle negative result", () => {
      expect(subtract(3, 5)).toBe(-2);
    });
  });

  describe("multiply", () => {
    it("should multiply two numbers", () => {
      expect(multiply(4, 3)).toBe(12);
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

    it("should handle decimal results", () => {
      expect(divide(5, 2)).toBe(2.5);
    });
  });
});
```

### Pure Function Testing

```jsx
// utils/stringUtils.js
export const capitalize = (str) => {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const reverse = (str) => {
  if (!str) return "";
  return str.split("").reverse().join("");
};

export const countWords = (str) => {
  if (!str) return 0;
  return str.trim().split(/\s+/).length;
};

// utils/stringUtils.test.js
import { capitalize, reverse, countWords } from "./stringUtils";

describe("String Utils", () => {
  describe("capitalize", () => {
    it("should capitalize first letter", () => {
      expect(capitalize("hello")).toBe("Hello");
    });

    it("should handle already capitalized string", () => {
      expect(capitalize("Hello")).toBe("Hello");
    });

    it("should handle empty string", () => {
      expect(capitalize("")).toBe("");
    });

    it("should handle null/undefined", () => {
      expect(capitalize(null)).toBe("");
      expect(capitalize(undefined)).toBe("");
    });
  });

  describe("reverse", () => {
    it("should reverse a string", () => {
      expect(reverse("hello")).toBe("olleh");
    });

    it("should handle palindrome", () => {
      expect(reverse("racecar")).toBe("racecar");
    });

    it("should handle empty string", () => {
      expect(reverse("")).toBe("");
    });
  });

  describe("countWords", () => {
    it("should count words in a string", () => {
      expect(countWords("hello world")).toBe(2);
    });

    it("should handle multiple spaces", () => {
      expect(countWords("hello   world")).toBe(2);
    });

    it("should handle empty string", () => {
      expect(countWords("")).toBe(0);
    });

    it("should handle single word", () => {
      expect(countWords("hello")).toBe(1);
    });
  });
});
```

## Component Testing Patterns

### Basic Component Testing

```jsx
// components/Button.jsx
import React from "react";

function Button({ children, onClick, disabled = false, variant = "primary" }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`btn btn-${variant}`}
      data-testid="button"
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

describe("Button", () => {
  it("should render with children", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText("Click me")).toBeInTheDocument();
  });

  it("should call onClick when clicked", () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    fireEvent.click(screen.getByTestId("button"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("should be disabled when disabled prop is true", () => {
    render(<Button disabled>Click me</Button>);
    expect(screen.getByTestId("button")).toBeDisabled();
  });

  it("should apply correct variant class", () => {
    render(<Button variant="secondary">Click me</Button>);
    expect(screen.getByTestId("button")).toHaveClass("btn-secondary");
  });

  it("should not call onClick when disabled", () => {
    const handleClick = jest.fn();
    render(
      <Button onClick={handleClick} disabled>
        Click me
      </Button>
    );

    fireEvent.click(screen.getByTestId("button"));
    expect(handleClick).not.toHaveBeenCalled();
  });
});
```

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
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = "Email is required";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    if (Object.keys(newErrors).length === 0) {
      onSubmit(formData);
    } else {
      setErrors(newErrors);
    }
  };

  return (
    <form onSubmit={handleSubmit} data-testid="login-form">
      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          data-testid="email-input"
        />
        {errors.email && (
          <span data-testid="email-error" className="error">
            {errors.email}
          </span>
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
          data-testid="password-input"
        />
        {errors.password && (
          <span data-testid="password-error" className="error">
            {errors.password}
          </span>
        )}
      </div>

      <button type="submit" disabled={loading} data-testid="submit-button">
        {loading ? "Logging in..." : "Login"}
      </button>
    </form>
  );
}

export default LoginForm;

// components/LoginForm.test.jsx
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LoginForm from "./LoginForm";

describe("LoginForm", () => {
  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
  });

  it("should render form fields", () => {
    render(<LoginForm onSubmit={mockOnSubmit} />);

    expect(screen.getByLabelText("Email:")).toBeInTheDocument();
    expect(screen.getByLabelText("Password:")).toBeInTheDocument();
    expect(screen.getByTestId("submit-button")).toBeInTheDocument();
  });

  it("should show validation errors for empty fields", async () => {
    render(<LoginForm onSubmit={mockOnSubmit} />);

    fireEvent.click(screen.getByTestId("submit-button"));

    await waitFor(() => {
      expect(screen.getByTestId("email-error")).toHaveTextContent(
        "Email is required"
      );
      expect(screen.getByTestId("password-error")).toHaveTextContent(
        "Password is required"
      );
    });
  });

  it("should call onSubmit with form data when valid", async () => {
    render(<LoginForm onSubmit={mockOnSubmit} />);

    fireEvent.change(screen.getByTestId("email-input"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByTestId("password-input"), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByTestId("submit-button"));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });
    });
  });

  it("should show loading state", () => {
    render(<LoginForm onSubmit={mockOnSubmit} loading={true} />);

    expect(screen.getByTestId("submit-button")).toBeDisabled();
    expect(screen.getByTestId("submit-button")).toHaveTextContent(
      "Logging in..."
    );
  });

  it("should clear errors when user starts typing", async () => {
    render(<LoginForm onSubmit={mockOnSubmit} />);

    // Submit empty form to show errors
    fireEvent.click(screen.getByTestId("submit-button"));

    await waitFor(() => {
      expect(screen.getByTestId("email-error")).toBeInTheDocument();
    });

    // Start typing to clear error
    fireEvent.change(screen.getByTestId("email-input"), {
      target: { value: "test@example.com" },
    });

    await waitFor(() => {
      expect(screen.queryByTestId("email-error")).not.toBeInTheDocument();
    });
  });
});
```

## Integration Testing Patterns

### Component Interaction Testing

```jsx
// components/TodoList.jsx
import React, { useState } from 'react';
import TodoItem from './TodoItem';

function TodoList() {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn React', completed: false },
    { id: 2, text: 'Write tests', completed: false },
  ]);
  const [newTodo, setNewTodo] = useState('');

  const addTodo = (e) => {
    e.preventDefault();
    if (newTodo.trim()) {
      setTodos(prev => [
        ...prev,
        { id: Date.now(), text: newTodo.trim(), completed: false },
      ]);
      setNewTodo('');
    }
  };

  const toggleTodo = (id) => {
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  return (
    <div data-testid="todo-list">
      <form onSubmit={addTodo} data-testid="add-todo-form">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="Add a new todo"
          data-testid="new-todo-input"
        />
        <button type="submit" data-testid="add-todo-button">
          Add Todo
        </button>
      </form>

      <ul data-testid="todos">
        {todos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
          />
        ))}
      </ul>
    </div>
  );
}

export default TodoList;

// components/TodoItem.jsx
import React from 'react';

function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li data-testid={`todo-item-${todo.id}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        data-testid={`todo-checkbox-${todo.id}`}
      />
      <span
        style={{ textDecoration: todo.completed ? 'line-through' : 'none' }}
        data-testid={`todo-text-${todo.id}`}
      >
        {todo.text}
      </span>
      <button
        onClick={() => onDelete(todo.id)}
        data-testid={`todo-delete-${todo.id}`}
      >
        Delete
      </button>
    </li>
  );
}

export default TodoItem;

// components/TodoList.test.jsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TodoList from './TodoList';

describe('TodoList Integration', () => {
  it('should add a new todo', async () => {
    render(<TodoList />);

    const input = screen.getByTestId('new-todo-input');
    const addButton = screen.getByTestId('add-todo-button');

    fireEvent.change(input, { target: { value: 'New todo item' } });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText('New todo item')).toBeInTheDocument();
    });

    expect(input).toHaveValue('');
  });

  it('should toggle todo completion', async () => {
    render(<TodoList />);

    const checkbox = screen.getByTestId('todo-checkbox-1');
    const todoText = screen.getByTestId('todo-text-1');

    expect(todoText).not.toHaveStyle('text-decoration: line-through');

    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(todoText).toHaveStyle('text-decoration: line-through');
    });
  });

  it('should delete a todo', async () => {
    render(<TodoList />);

    const deleteButton = screen.getByTestId('todo-delete-1');
    const todoItem = screen.getByTestId('todo-item-1');

    expect(todoItem).toBeInTheDocument();

    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(screen.queryByTestId('todo-item-1')).not.toBeInTheDocument();
    });
  });

  it('should not add empty todos', async () => {
    render(<TodoList />);

    const addButton = screen.getByTestId('add-todo-button');
    const initialTodos = screen.getAllByTestId(/todo-item-/);

    fireEvent.click(addButton);

    await waitFor(() => {
      const currentTodos = screen.getAllByTestId(/todo-item-/);
      expect(currentTodos).toHaveLength(initialTodos.length);
    });
  });
});
```

## Custom Hook Testing

### Hook Testing with renderHook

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

  const setValue = useCallback((value) => {
    setCount(value);
  }, []);

  return {
    count,
    increment,
    decrement,
    reset,
    setValue,
  };
}

export default useCounter;

// hooks/useCounter.test.js
import { renderHook, act } from "@testing-library/react";
import useCounter from "./useCounter";

describe("useCounter", () => {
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

  it("should set custom value", () => {
    const { result } = renderHook(() => useCounter(0));

    act(() => {
      result.current.setValue(25);
    });

    expect(result.current.count).toBe(25);
  });
});
```

### Async Hook Testing

```jsx
// hooks/useApi.js
import { useState, useEffect, useCallback } from "react";

function useApi(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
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
  }, [url]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch };
}

export default useApi;

// hooks/useApi.test.js
import { renderHook, waitFor } from "@testing-library/react";
import useApi from "./useApi";

// Mock fetch
global.fetch = jest.fn();

describe("useApi", () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  it("should fetch data successfully", async () => {
    const mockData = { id: 1, name: "Test" };
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    });

    const { result } = renderHook(() => useApi("/api/test"));

    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBe(null);
    expect(result.current.error).toBe(null);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData);
    expect(result.current.error).toBe(null);
  });

  it("should handle fetch error", async () => {
    fetch.mockRejectedValueOnce(new Error("Network error"));

    const { result } = renderHook(() => useApi("/api/test"));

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

    const { result } = renderHook(() => useApi("/api/test"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toBe(null);
    expect(result.current.error).toBe("HTTP error! status: 404");
  });

  it("should refetch data", async () => {
    const mockData1 = { id: 1, name: "Test 1" };
    const mockData2 = { id: 2, name: "Test 2" };

    fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockData1,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockData2,
      });

    const { result } = renderHook(() => useApi("/api/test"));

    await waitFor(() => {
      expect(result.current.data).toEqual(mockData1);
    });

    await act(async () => {
      result.current.refetch();
    });

    await waitFor(() => {
      expect(result.current.data).toEqual(mockData2);
    });
  });
});
```

## Context Testing

### Context Provider Testing

```jsx
// contexts/ThemeContext.jsx
import React, { createContext, useContext, useState } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const value = {
    theme,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}

// contexts/ThemeContext.test.jsx
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider, useTheme } from "./ThemeContext";

// Test component that uses the context
function TestComponent() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-display">{theme}</span>
      <button onClick={toggleTheme} data-testid="toggle-theme">
        Toggle Theme
      </button>
    </div>
  );
}

describe("ThemeContext", () => {
  it("should provide default theme", () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    expect(screen.getByTestId("theme-display")).toHaveTextContent("light");
  });

  it("should toggle theme", () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    expect(screen.getByTestId("theme-display")).toHaveTextContent("light");

    fireEvent.click(screen.getByTestId("toggle-theme"));

    expect(screen.getByTestId("theme-display")).toHaveTextContent("dark");

    fireEvent.click(screen.getByTestId("toggle-theme"));

    expect(screen.getByTestId("theme-display")).toHaveTextContent("light");
  });

  it("should throw error when used outside provider", () => {
    const consoleSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    expect(() => {
      render(<TestComponent />);
    }).toThrow("useTheme must be used within ThemeProvider");

    consoleSpy.mockRestore();
  });
});
```

## Async Testing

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
    return <div data-testid="loading">Loading...</div>;
  }

  if (error) {
    return <div data-testid="error">Error: {error}</div>;
  }

  if (!user) {
    return <div data-testid="no-user">No user found</div>;
  }

  return (
    <div data-testid="user-profile">
      <h2 data-testid="user-name">{user.name}</h2>
      <p data-testid="user-email">{user.email}</p>
      <p data-testid="user-role">{user.role}</p>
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

describe("UserProfile", () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  it("should show loading state initially", () => {
    fetch.mockImplementation(() => new Promise(() => {})); // Never resolves

    render(<UserProfile userId={1} />);
    expect(screen.getByTestId("loading")).toBeInTheDocument();
  });

  it("should display user data when fetch succeeds", async () => {
    const mockUser = {
      id: 1,
      name: "John Doe",
      email: "john@example.com",
      role: "admin",
    };

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockUser,
    });

    render(<UserProfile userId={1} />);

    await waitFor(() => {
      expect(screen.getByTestId("user-name")).toHaveTextContent("John Doe");
    });

    expect(screen.getByTestId("user-email")).toHaveTextContent(
      "john@example.com"
    );
    expect(screen.getByTestId("user-role")).toHaveTextContent("admin");
  });

  it("should show error when fetch fails", async () => {
    fetch.mockRejectedValueOnce(new Error("Network error"));

    render(<UserProfile userId={1} />);

    await waitFor(() => {
      expect(screen.getByTestId("error")).toHaveTextContent(
        "Error: Network error"
      );
    });
  });

  it("should show error for HTTP error response", async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
    });

    render(<UserProfile userId={1} />);

    await waitFor(() => {
      expect(screen.getByTestId("error")).toHaveTextContent(
        "Error: Failed to fetch user"
      );
    });
  });

  it("should refetch when userId changes", async () => {
    const mockUser1 = {
      id: 1,
      name: "User 1",
      email: "user1@example.com",
      role: "user",
    };
    const mockUser2 = {
      id: 2,
      name: "User 2",
      email: "user2@example.com",
      role: "admin",
    };

    fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser1,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser2,
      });

    const { rerender } = render(<UserProfile userId={1} />);

    await waitFor(() => {
      expect(screen.getByTestId("user-name")).toHaveTextContent("User 1");
    });

    rerender(<UserProfile userId={2} />);

    await waitFor(() => {
      expect(screen.getByTestId("user-name")).toHaveTextContent("User 2");
    });

    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
```

## Mocking Patterns

### Mocking Dependencies

```jsx
// services/api.js
export const fetchUser = async (id) => {
  const response = await fetch(`/api/users/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch user");
  }
  return response.json();
};

export const updateUser = async (id, data) => {
  const response = await fetch(`/api/users/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to update user");
  }
  return response.json();
};

// components/UserEditor.jsx
import React, { useState, useEffect } from "react";
import { fetchUser, updateUser } from "../services/api";

function UserEditor({ userId, onSave }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        setLoading(true);
        const userData = await fetchUser(userId);
        setUser(userData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [userId]);

  const handleSave = async (updatedData) => {
    try {
      setSaving(true);
      const savedUser = await updateUser(userId, updatedData);
      setUser(savedUser);
      onSave(savedUser);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!user) return <div>No user found</div>;

  return (
    <div>
      <h2>Edit User</h2>
      <UserForm user={user} onSave={handleSave} saving={saving} />
    </div>
  );
}

// components/UserEditor.test.jsx
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import UserEditor from "./UserEditor";
import * as api from "../services/api";

// Mock the API module
jest.mock("../services/api");

describe("UserEditor", () => {
  const mockUser = {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
  };

  const mockOnSave = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should load and display user data", async () => {
    api.fetchUser.mockResolvedValue(mockUser);

    render(<UserEditor userId={1} onSave={mockOnSave} />);

    await waitFor(() => {
      expect(screen.getByText("John Doe")).toBeInTheDocument();
    });

    expect(api.fetchUser).toHaveBeenCalledWith(1);
  });

  it("should handle save successfully", async () => {
    api.fetchUser.mockResolvedValue(mockUser);
    api.updateUser.mockResolvedValue({ ...mockUser, name: "Jane Doe" });

    render(<UserEditor userId={1} onSave={mockOnSave} />);

    await waitFor(() => {
      expect(screen.getByText("John Doe")).toBeInTheDocument();
    });

    // Simulate form submission
    fireEvent.click(screen.getByText("Save"));

    await waitFor(() => {
      expect(api.updateUser).toHaveBeenCalledWith(1, expect.any(Object));
      expect(mockOnSave).toHaveBeenCalledWith({
        ...mockUser,
        name: "Jane Doe",
      });
    });
  });

  it("should handle fetch error", async () => {
    api.fetchUser.mockRejectedValue(new Error("Network error"));

    render(<UserEditor userId={1} onSave={mockOnSave} />);

    await waitFor(() => {
      expect(screen.getByText("Error: Network error")).toBeInTheDocument();
    });
  });

  it("should handle save error", async () => {
    api.fetchUser.mockResolvedValue(mockUser);
    api.updateUser.mockRejectedValue(new Error("Save failed"));

    render(<UserEditor userId={1} onSave={mockOnSave} />);

    await waitFor(() => {
      expect(screen.getByText("John Doe")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("Save"));

    await waitFor(() => {
      expect(screen.getByText("Error: Save failed")).toBeInTheDocument();
    });
  });
});
```

## Test Organization

### Test File Structure

```jsx
// __tests__/components/Button.test.jsx
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import Button from "../../components/Button";

describe("Button Component", () => {
  // Setup
  const defaultProps = {
    children: "Click me",
    onClick: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test cases
  describe("Rendering", () => {
    it("should render with children", () => {
      render(<Button {...defaultProps} />);
      expect(screen.getByText("Click me")).toBeInTheDocument();
    });

    it("should render with custom className", () => {
      render(<Button {...defaultProps} className="custom-class" />);
      expect(screen.getByRole("button")).toHaveClass("custom-class");
    });
  });

  describe("Interactions", () => {
    it("should call onClick when clicked", () => {
      render(<Button {...defaultProps} />);

      fireEvent.click(screen.getByRole("button"));
      expect(defaultProps.onClick).toHaveBeenCalledTimes(1);
    });

    it("should not call onClick when disabled", () => {
      render(<Button {...defaultProps} disabled />);

      fireEvent.click(screen.getByRole("button"));
      expect(defaultProps.onClick).not.toHaveBeenCalled();
    });
  });

  describe("Accessibility", () => {
    it("should have proper ARIA attributes", () => {
      render(<Button {...defaultProps} aria-label="Submit form" />);

      expect(screen.getByRole("button")).toHaveAttribute(
        "aria-label",
        "Submit form"
      );
    });

    it("should be focusable", () => {
      render(<Button {...defaultProps} />);

      const button = screen.getByRole("button");
      button.focus();
      expect(button).toHaveFocus();
    });
  });

  describe("Edge Cases", () => {
    it("should handle null children", () => {
      render(<Button onClick={jest.fn()} />);
      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("should handle undefined onClick", () => {
      render(<Button>Click me</Button>);

      expect(() => {
        fireEvent.click(screen.getByRole("button"));
      }).not.toThrow();
    });
  });
});
```

## Best Practices

### 1. Test Organization

```jsx
// ✅ Good: Group related tests
describe("UserForm", () => {
  describe("Validation", () => {
    it("should show error for invalid email", () => {});
    it("should show error for empty name", () => {});
  });

  describe("Submission", () => {
    it("should submit valid form", () => {});
    it("should not submit invalid form", () => {});
  });
});

// ✅ Good: Use descriptive test names
it("should display error message when email is invalid", () => {});
it("should call onSubmit with form data when validation passes", () => {});
```

### 2. Test Data Management

```jsx
// ✅ Good: Use test data factories
const createUser = (overrides = {}) => ({
  id: 1,
  name: "John Doe",
  email: "john@example.com",
  role: "user",
  ...overrides,
});

// ✅ Good: Use beforeEach for setup
describe("UserProfile", () => {
  let mockUser;

  beforeEach(() => {
    mockUser = createUser();
    api.fetchUser.mockResolvedValue(mockUser);
  });
});
```

### 3. Async Testing

```jsx
// ✅ Good: Use waitFor for async operations
it("should load user data", async () => {
  render(<UserProfile userId={1} />);

  await waitFor(() => {
    expect(screen.getByText("John Doe")).toBeInTheDocument();
  });
});

// ✅ Good: Test loading states
it("should show loading state", () => {
  render(<UserProfile userId={1} />);
  expect(screen.getByText("Loading...")).toBeInTheDocument();
});
```

## Real-world Examples

### E-commerce Product Component

```jsx
// components/ProductCard.jsx
import React from "react";

function ProductCard({ product, onAddToCart, onAddToWishlist }) {
  const { id, name, price, image, inStock } = product;

  const handleAddToCart = () => {
    if (inStock) {
      onAddToCart(product);
    }
  };

  const handleAddToWishlist = () => {
    onAddToWishlist(product);
  };

  return (
    <div className="product-card" data-testid={`product-${id}`}>
      <img src={image} alt={name} data-testid={`product-image-${id}`} />
      <h3 data-testid={`product-name-${id}`}>{name}</h3>
      <p data-testid={`product-price-${id}`}>${price}</p>

      <div className="product-actions">
        <button
          onClick={handleAddToCart}
          disabled={!inStock}
          data-testid={`add-to-cart-${id}`}
        >
          {inStock ? "Add to Cart" : "Out of Stock"}
        </button>

        <button
          onClick={handleAddToWishlist}
          data-testid={`add-to-wishlist-${id}`}
        >
          Add to Wishlist
        </button>
      </div>
    </div>
  );
}

// components/ProductCard.test.jsx
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import ProductCard from "./ProductCard";

describe("ProductCard", () => {
  const mockProduct = {
    id: 1,
    name: "Test Product",
    price: 29.99,
    image: "/test-image.jpg",
    inStock: true,
  };

  const mockOnAddToCart = jest.fn();
  const mockOnAddToWishlist = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render product information", () => {
    render(
      <ProductCard
        product={mockProduct}
        onAddToCart={mockOnAddToCart}
        onAddToWishlist={mockOnAddToWishlist}
      />
    );

    expect(screen.getByText("Test Product")).toBeInTheDocument();
    expect(screen.getByText("$29.99")).toBeInTheDocument();
    expect(screen.getByAltText("Test Product")).toHaveAttribute(
      "src",
      "/test-image.jpg"
    );
  });

  it("should call onAddToCart when Add to Cart is clicked", () => {
    render(
      <ProductCard
        product={mockProduct}
        onAddToCart={mockOnAddToCart}
        onAddToWishlist={mockOnAddToWishlist}
      />
    );

    fireEvent.click(screen.getByTestId("add-to-cart-1"));
    expect(mockOnAddToCart).toHaveBeenCalledWith(mockProduct);
  });

  it("should call onAddToWishlist when Add to Wishlist is clicked", () => {
    render(
      <ProductCard
        product={mockProduct}
        onAddToCart={mockOnAddToCart}
        onAddToWishlist={mockOnAddToWishlist}
      />
    );

    fireEvent.click(screen.getByTestId("add-to-wishlist-1"));
    expect(mockOnAddToWishlist).toHaveBeenCalledWith(mockProduct);
  });

  it("should disable Add to Cart button when product is out of stock", () => {
    const outOfStockProduct = { ...mockProduct, inStock: false };

    render(
      <ProductCard
        product={outOfStockProduct}
        onAddToCart={mockOnAddToCart}
        onAddToWishlist={mockOnAddToWishlist}
      />
    );

    const addToCartButton = screen.getByTestId("add-to-cart-1");
    expect(addToCartButton).toBeDisabled();
    expect(addToCartButton).toHaveTextContent("Out of Stock");
  });

  it("should not call onAddToCart when product is out of stock", () => {
    const outOfStockProduct = { ...mockProduct, inStock: false };

    render(
      <ProductCard
        product={outOfStockProduct}
        onAddToCart={mockOnAddToCart}
        onAddToWishlist={mockOnAddToWishlist}
      />
    );

    fireEvent.click(screen.getByTestId("add-to-cart-1"));
    expect(mockOnAddToCart).not.toHaveBeenCalled();
  });
});
```

## Exercises

### Exercise 1: Basic Component Testing

Create a simple component and write comprehensive tests for it.

```jsx
// Your solution here
```

### Exercise 2: Form Testing

Build a form component and test all its interactions and validations.

```jsx
// Your solution here
```

### Exercise 3: Custom Hook Testing

Create a custom hook and write tests using renderHook.

```jsx
// Your solution here
```

### Exercise 4: Async Testing

Build a component that fetches data and test all its states.

```jsx
// Your solution here
```

### Exercise 5: Integration Testing

Create multiple components that work together and test their integration.

```jsx
// Your solution here
```

---

This module covers essential testing patterns for React applications. Understanding these patterns will help you write reliable, maintainable tests that provide confidence in your code quality and prevent regressions. Remember to test behavior, not implementation, and focus on user interactions and outcomes.
