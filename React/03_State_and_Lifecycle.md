# React State and Lifecycle

## Table of Contents

1. [Introduction to State](#introduction-to-state)
2. [Class Component State](#class-component-state)
3. [Component Lifecycle](#component-lifecycle)
4. [Lifecycle Methods](#lifecycle-methods)
5. [Functional Components with Hooks](#functional-components-with-hooks)
6. [State Best Practices](#state-best-practices)
7. [Common State Patterns](#common-state-patterns)
8. [Exercises](#exercises)

## Introduction to State

State is a fundamental concept in React that allows components to manage and respond to data changes over time. Unlike props, which are read-only and passed down from parent components, state is internal to a component and can be modified.

### Key Characteristics of State

- **Mutable**: State can be updated using setter functions
- **Asynchronous**: State updates are batched and may not be immediate
- **Local**: State belongs to the component that defines it
- **Triggers Re-renders**: When state changes, the component re-renders

### When to Use State

- Data that changes over time
- User interactions (form inputs, button clicks)
- API responses
- Timer intervals
- Component-specific data

## Class Component State

### Initializing State

```jsx
class Counter extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      count: 0,
      name: "Counter",
    };
  }

  render() {
    return (
      <div>
        <h2>{this.state.name}</h2>
        <p>Count: {this.state.count}</p>
      </div>
    );
  }
}
```

### Updating State

```jsx
class Counter extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      count: 0,
    };
  }

  increment = () => {
    // Correct way to update state
    this.setState((prevState) => ({
      count: prevState.count + 1,
    }));
  };

  decrement = () => {
    this.setState((prevState) => ({
      count: prevState.count - 1,
    }));
  };

  reset = () => {
    // Direct state update (only for simple cases)
    this.setState({ count: 0 });
  };

  render() {
    return (
      <div>
        <h2>Count: {this.state.count}</h2>
        <button onClick={this.increment}>Increment</button>
        <button onClick={this.decrement}>Decrement</button>
        <button onClick={this.reset}>Reset</button>
      </div>
    );
  }
}
```

### State Update Patterns

#### 1. Functional Updates (Recommended)

```jsx
// Use when new state depends on previous state
this.setState((prevState) => ({
  count: prevState.count + 1,
}));
```

#### 2. Object Updates

```jsx
// Use when new state doesn't depend on previous state
this.setState({ count: 0 });
```

#### 3. Multiple State Updates

```jsx
this.setState((prevState) => ({
  count: prevState.count + 1,
  lastUpdated: new Date(),
}));
```

## Component Lifecycle

React components go through different phases during their existence:

1. **Mounting**: Component is being created and inserted into the DOM
2. **Updating**: Component is re-rendering due to props or state changes
3. **Unmounting**: Component is being removed from the DOM

### Lifecycle Diagram

```
Mounting:
constructor() → render() → componentDidMount()

Updating:
render() → componentDidUpdate()

Unmounting:
componentWillUnmount()
```

## Lifecycle Methods

### Mounting Phase

#### constructor()

```jsx
constructor(props) {
  super(props);
  this.state = { count: 0 };
  // Initialize state, bind methods
}
```

#### componentDidMount()

```jsx
componentDidMount() {
  // Perfect place for API calls, subscriptions, timers
  this.timer = setInterval(() => {
    this.setState(prevState => ({
      count: prevState.count + 1
    }));
  }, 1000);
}
```

### Updating Phase

#### componentDidUpdate()

```jsx
componentDidUpdate(prevProps, prevState) {
  // Called after component updates
  if (prevState.count !== this.state.count) {
    console.log('Count changed from', prevState.count, 'to', this.state.count);
  }
}
```

### Unmounting Phase

#### componentWillUnmount()

```jsx
componentWillUnmount() {
  // Clean up subscriptions, timers, event listeners
  clearInterval(this.timer);
}
```

### Complete Lifecycle Example

```jsx
class LifecycleDemo extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      data: null,
      loading: true,
    };
    console.log("1. Constructor called");
  }

  componentDidMount() {
    console.log("3. Component did mount");
    // Simulate API call
    setTimeout(() => {
      this.setState({
        data: "Hello from API!",
        loading: false,
      });
    }, 2000);
  }

  componentDidUpdate(prevProps, prevState) {
    console.log("4. Component did update");
    if (prevState.loading !== this.state.loading) {
      console.log("Loading state changed");
    }
  }

  componentWillUnmount() {
    console.log("5. Component will unmount");
  }

  render() {
    console.log("2. Render called");
    return (
      <div>
        <h2>Lifecycle Demo</h2>
        {this.state.loading ? <p>Loading...</p> : <p>{this.state.data}</p>}
      </div>
    );
  }
}
```

## Functional Components with Hooks

### useState Hook

```jsx
import React, { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);
  const [name, setName] = useState("Counter");

  const increment = () => {
    setCount((prevCount) => prevCount + 1);
  };

  const decrement = () => {
    setCount((prevCount) => prevCount - 1);
  };

  return (
    <div>
      <h2>{name}</h2>
      <p>Count: {count}</p>
      <button onClick={increment}>Increment</button>
      <button onClick={decrement}>Decrement</button>
    </div>
  );
}
```

### Multiple State Variables

```jsx
function UserProfile() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState(0);

  return (
    <div>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Name"
      />
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        type="number"
        value={age}
        onChange={(e) => setAge(parseInt(e.target.value))}
        placeholder="Age"
      />
    </div>
  );
}
```

### Object State

```jsx
function UserForm() {
  const [user, setUser] = useState({
    name: "",
    email: "",
    age: 0,
  });

  const updateUser = (field, value) => {
    setUser((prevUser) => ({
      ...prevUser,
      [field]: value,
    }));
  };

  return (
    <div>
      <input
        value={user.name}
        onChange={(e) => updateUser("name", e.target.value)}
        placeholder="Name"
      />
      <input
        value={user.email}
        onChange={(e) => updateUser("email", e.target.value)}
        placeholder="Email"
      />
      <input
        type="number"
        value={user.age}
        onChange={(e) => updateUser("age", parseInt(e.target.value))}
        placeholder="Age"
      />
    </div>
  );
}
```

### useEffect Hook (Lifecycle Replacement)

```jsx
import React, { useState, useEffect } from "react";

function Timer() {
  const [count, setCount] = useState(0);

  // componentDidMount + componentWillUnmount
  useEffect(() => {
    const timer = setInterval(() => {
      setCount((prevCount) => prevCount + 1);
    }, 1000);

    // Cleanup function (componentWillUnmount)
    return () => clearInterval(timer);
  }, []); // Empty dependency array = run only on mount

  // componentDidUpdate (runs on every render)
  useEffect(() => {
    console.log("Count changed to:", count);
  });

  // componentDidUpdate with condition
  useEffect(() => {
    if (count > 10) {
      console.log("Count is greater than 10!");
    }
  }, [count]); // Only run when count changes

  return (
    <div>
      <h2>Timer: {count}</h2>
    </div>
  );
}
```

## State Best Practices

### 1. Don't Modify State Directly

```jsx
// ❌ Wrong
this.state.count = this.state.count + 1;

// ✅ Correct
this.setState((prevState) => ({
  count: prevState.count + 1,
}));
```

### 2. State Updates are Asynchronous

```jsx
// ❌ Wrong - may not work as expected
this.setState({ count: this.state.count + 1 });
this.setState({ count: this.state.count + 1 });

// ✅ Correct - use functional updates
this.setState((prevState) => ({ count: prevState.count + 1 }));
this.setState((prevState) => ({ count: prevState.count + 1 }));
```

### 3. State Updates are Merged

```jsx
// Only updates the specified properties
this.setState({ count: 5 }); // Keeps other state properties unchanged
```

### 4. Use Multiple useState Calls for Unrelated State

```jsx
// ✅ Good - separate concerns
const [count, setCount] = useState(0);
const [name, setName] = useState("");

// ❌ Avoid - complex object state for simple cases
const [state, setState] = useState({
  count: 0,
  name: "",
});
```

### 5. Lazy Initial State

```jsx
// ✅ Good for expensive initial state
const [state, setState] = useState(() => {
  const initialState = someExpensiveComputation();
  return initialState;
});
```

## Common State Patterns

### 1. Loading States

```jsx
function DataFetcher() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData()
      .then((result) => {
        setData(result);
        setLoading(false);
      })
      .catch((err) => {
        setError(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  return <div>{data}</div>;
}
```

### 2. Form State

```jsx
function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        name="name"
        value={formData.name}
        onChange={handleChange}
        placeholder="Name"
      />
      <input
        name="email"
        value={formData.email}
        onChange={handleChange}
        placeholder="Email"
      />
      <textarea
        name="message"
        value={formData.message}
        onChange={handleChange}
        placeholder="Message"
      />
      <button type="submit">Submit</button>
    </form>
  );
}
```

### 3. Toggle State

```jsx
function ToggleButton() {
  const [isOn, setIsOn] = useState(false);

  const toggle = () => setIsOn((prev) => !prev);

  return <button onClick={toggle}>{isOn ? "ON" : "OFF"}</button>;
}
```

### 4. Counter with Reset

```jsx
function Counter() {
  const [count, setCount] = useState(0);
  const [initialValue, setInitialValue] = useState(0);

  const increment = () => setCount((prev) => prev + 1);
  const decrement = () => setCount((prev) => prev - 1);
  const reset = () => setCount(initialValue);
  const setInitial = (value) => {
    setInitialValue(value);
    setCount(value);
  };

  return (
    <div>
      <h2>Count: {count}</h2>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
      <button onClick={reset}>Reset</button>
      <input
        type="number"
        value={initialValue}
        onChange={(e) => setInitial(parseInt(e.target.value))}
      />
    </div>
  );
}
```

## Exercises

### Exercise 1: Basic Counter

Create a counter component that:

- Displays a count
- Has increment and decrement buttons
- Has a reset button
- Shows the count in different colors based on whether it's positive, negative, or zero

### Exercise 2: Todo List

Create a simple todo list that:

- Allows adding new todos
- Allows marking todos as complete
- Allows deleting todos
- Shows the total count of todos and completed todos

### Exercise 3: Timer Component

Create a timer component that:

- Starts at 0 and counts up
- Has start, pause, and reset functionality
- Displays time in MM:SS format
- Automatically stops at 60 seconds

### Exercise 4: Form with Validation

Create a contact form that:

- Has name, email, and message fields
- Shows validation errors
- Has a submit button that's disabled when form is invalid
- Shows a success message after successful submission

### Exercise 5: Lifecycle Demo

Create a component that demonstrates all lifecycle methods:

- Logs when each lifecycle method is called
- Fetches data from an API on mount
- Updates a counter every second
- Cleans up the timer on unmount

## Summary

State and lifecycle are fundamental concepts in React that enable components to be dynamic and interactive. Understanding how to properly manage state and use lifecycle methods (or their hook equivalents) is crucial for building effective React applications.

Key takeaways:

- State is mutable and triggers re-renders
- Always use setState or setter functions to update state
- State updates are asynchronous and batched
- Use functional updates when new state depends on previous state
- useEffect replaces lifecycle methods in functional components
- Follow best practices for clean and maintainable state management

In the next module, we'll explore event handling in React, which works closely with state to create interactive user interfaces.
