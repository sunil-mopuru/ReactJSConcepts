# React Event Handling

## Table of Contents

1. [Introduction to Event Handling](#introduction-to-event-handling)
2. [Synthetic Events](#synthetic-events)
3. [Event Handler Basics](#event-handler-basics)
4. [Common Event Types](#common-event-types)
5. [Event Handler Patterns](#event-handler-patterns)
6. [Event Handler Best Practices](#event-handler-best-practices)
7. [Advanced Event Handling](#advanced-event-handling)
8. [Form Events](#form-events)
9. [Keyboard Events](#keyboard-events)
10. [Mouse Events](#mouse-events)
11. [Exercises](#exercises)

## Introduction to Event Handling

Event handling is a crucial part of building interactive React applications. React provides a cross-browser wrapper around native DOM events called "Synthetic Events" that ensures consistent behavior across different browsers.

### Key Concepts

- **Synthetic Events**: React's wrapper around native DOM events
- **Event Handlers**: Functions that respond to events
- **Event Object**: Contains information about the event
- **Event Bubbling**: Events propagate up the component tree
- **Event Capturing**: Events can be captured on the way down

## Synthetic Events

React's SyntheticEvent is a cross-browser wrapper around the browser's native event. It has the same interface as the browser's native event, including `stopPropagation()` and `preventDefault()`.

### SyntheticEvent Properties

```jsx
function handleClick(event) {
  console.log(event.type); // "click"
  console.log(event.target); // DOM element that triggered the event
  console.log(event.currentTarget); // Element that the handler is attached to
  console.log(event.nativeEvent); // Native DOM event
}
```

### Event Pooling (React 16 and earlier)

In React 16 and earlier, SyntheticEvent objects were pooled, meaning they were reused. This is no longer the case in React 17+.

```jsx
// React 16 (deprecated pattern)
function handleClick(event) {
  // ❌ This would fail in React 16 due to event pooling
  setTimeout(() => {
    console.log(event.type); // event.type would be null
  }, 0);
}

// ✅ Correct way (React 16)
function handleClick(event) {
  const eventType = event.type; // Store the value
  setTimeout(() => {
    console.log(eventType); // Works correctly
  }, 0);
}

// React 17+ (no pooling, works as expected)
function handleClick(event) {
  setTimeout(() => {
    console.log(event.type); // Works correctly
  }, 0);
}
```

## Event Handler Basics

### Basic Event Handler

```jsx
function Button() {
  const handleClick = () => {
    console.log("Button clicked!");
  };

  return <button onClick={handleClick}>Click me</button>;
}
```

### Event Handler with Parameters

```jsx
function Button({ id, label }) {
  const handleClick = (event, id) => {
    console.log(`Button ${id} clicked!`);
    console.log("Event:", event);
  };

  return <button onClick={(event) => handleClick(event, id)}>{label}</button>;
}
```

### Inline Event Handlers

```jsx
function InlineHandlers() {
  return (
    <div>
      <button onClick={() => console.log("Button 1 clicked")}>Button 1</button>
      <button onClick={() => alert("Button 2 clicked")}>Button 2</button>
    </div>
  );
}
```

## Common Event Types

### Mouse Events

```jsx
function MouseEvents() {
  const handleClick = (e) => console.log("Clicked");
  const handleDoubleClick = (e) => console.log("Double clicked");
  const handleMouseEnter = (e) => console.log("Mouse entered");
  const handleMouseLeave = (e) => console.log("Mouse left");
  const handleMouseMove = (e) => console.log("Mouse moved");
  const handleMouseDown = (e) => console.log("Mouse down");
  const handleMouseUp = (e) => console.log("Mouse up");

  return (
    <div
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      style={{ padding: "20px", border: "1px solid black" }}
    >
      Mouse Event Demo
    </div>
  );
}
```

### Keyboard Events

```jsx
function KeyboardEvents() {
  const handleKeyDown = (e) => {
    console.log("Key down:", e.key);
    if (e.key === "Enter") {
      console.log("Enter pressed!");
    }
  };

  const handleKeyUp = (e) => console.log("Key up:", e.key);
  const handleKeyPress = (e) => console.log("Key press:", e.key);

  return (
    <input
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onKeyPress={handleKeyPress}
      placeholder="Type something..."
    />
  );
}
```

### Form Events

```jsx
function FormEvents() {
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted");
  };

  const handleChange = (e) => {
    console.log("Input changed:", e.target.value);
  };

  const handleFocus = (e) => console.log("Input focused");
  const handleBlur = (e) => console.log("Input blurred");

  return (
    <form onSubmit={handleSubmit}>
      <input
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder="Type here..."
      />
      <button type="submit">Submit</button>
    </form>
  );
}
```

### Focus Events

```jsx
function FocusEvents() {
  const handleFocus = (e) => console.log("Element focused");
  const handleBlur = (e) => console.log("Element blurred");
  const handleFocusIn = (e) => console.log("Focus in");
  const handleFocusOut = (e) => console.log("Focus out");

  return (
    <div>
      <input
        onFocus={handleFocus}
        onBlur={handleBlur}
        onFocusIn={handleFocusIn}
        onFocusOut={handleFocusOut}
        placeholder="Focus events demo"
      />
    </div>
  );
}
```

## Event Handler Patterns

### 1. Arrow Function Handlers

```jsx
function ArrowFunctionHandlers() {
  const [count, setCount] = useState(0);

  const increment = () => setCount((prev) => prev + 1);
  const decrement = () => setCount((prev) => prev - 1);
  const reset = () => setCount(0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={increment}>Increment</button>
      <button onClick={decrement}>Decrement</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}
```

### 2. Inline Arrow Functions

```jsx
function InlineArrowHandlers() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount((prev) => prev + 1)}>Increment</button>
      <button onClick={() => setCount((prev) => prev - 1)}>Decrement</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
```

### 3. Class Method Handlers

```jsx
class ClassEventHandlers extends React.Component {
  constructor(props) {
    super(props);
    this.state = { count: 0 };
  }

  increment = () => {
    this.setState((prevState) => ({ count: prevState.count + 1 }));
  };

  decrement = () => {
    this.setState((prevState) => ({ count: prevState.count - 1 }));
  };

  render() {
    return (
      <div>
        <p>Count: {this.state.count}</p>
        <button onClick={this.increment}>Increment</button>
        <button onClick={this.decrement}>Decrement</button>
      </div>
    );
  }
}
```

### 4. Event Handler with State

```jsx
function EventWithState() {
  const [inputValue, setInputValue] = useState("");
  const [submittedValue, setSubmittedValue] = useState("");

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmittedValue(inputValue);
    setInputValue("");
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input
          value={inputValue}
          onChange={handleInputChange}
          placeholder="Enter text..."
        />
        <button type="submit">Submit</button>
      </form>
      {submittedValue && <p>Submitted: {submittedValue}</p>}
    </div>
  );
}
```

## Event Handler Best Practices

### 1. Use Arrow Functions for Class Methods

```jsx
// ✅ Good - arrow function preserves 'this'
class GoodExample extends React.Component {
  handleClick = () => {
    console.log(this.props);
  };

  render() {
    return <button onClick={this.handleClick}>Click</button>;
  }
}

// ❌ Bad - need to bind in constructor
class BadExample extends React.Component {
  constructor(props) {
    super(props);
    this.handleClick = this.handleClick.bind(this);
  }

  handleClick() {
    console.log(this.props);
  }

  render() {
    return <button onClick={this.handleClick}>Click</button>;
  }
}
```

### 2. Avoid Inline Function Creation in Render

```jsx
// ❌ Bad - creates new function on every render
function BadExample({ items }) {
  return (
    <div>
      {items.map((item) => (
        <button key={item.id} onClick={() => handleClick(item.id)}>
          {item.name}
        </button>
      ))}
    </div>
  );
}

// ✅ Good - use useCallback or move outside component
function GoodExample({ items }) {
  const handleClick = useCallback((id) => {
    console.log("Clicked:", id);
  }, []);

  return (
    <div>
      {items.map((item) => (
        <button key={item.id} onClick={() => handleClick(item.id)}>
          {item.name}
        </button>
      ))}
    </div>
  );
}
```

### 3. Prevent Default Behavior When Needed

```jsx
function FormExample() {
  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent form submission
    console.log("Form submitted");
  };

  const handleLinkClick = (e) => {
    e.preventDefault(); // Prevent navigation
    console.log("Link clicked");
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <button type="submit">Submit</button>
      </form>
      <a href="#" onClick={handleLinkClick}>
        Click me
      </a>
    </div>
  );
}
```

### 4. Stop Event Propagation When Needed

```jsx
function EventPropagation() {
  const handleParentClick = () => {
    console.log("Parent clicked");
  };

  const handleChildClick = (e) => {
    e.stopPropagation(); // Prevent bubbling to parent
    console.log("Child clicked");
  };

  return (
    <div
      onClick={handleParentClick}
      style={{ padding: "20px", border: "1px solid black" }}
    >
      <p>Parent (click me)</p>
      <button onClick={handleChildClick}>
        Child (click me - won't trigger parent)
      </button>
    </div>
  );
}
```

## Advanced Event Handling

### 1. Custom Event Handlers

```jsx
function CustomEventHandlers() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    setPosition({
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handleKeyDown = (e) => {
    switch (e.key) {
      case "ArrowUp":
        setPosition((prev) => ({ ...prev, y: prev.y - 10 }));
        break;
      case "ArrowDown":
        setPosition((prev) => ({ ...prev, y: prev.y + 10 }));
        break;
      case "ArrowLeft":
        setPosition((prev) => ({ ...prev, x: prev.x - 10 }));
        break;
      case "ArrowRight":
        setPosition((prev) => ({ ...prev, x: prev.x + 10 }));
        break;
      default:
        break;
    }
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      style={{
        height: "200px",
        border: "1px solid black",
        position: "relative",
      }}
    >
      <p>
        Mouse position: {position.x}, {position.y}
      </p>
      <p>Use arrow keys to move the box</p>
      <div
        style={{
          position: "absolute",
          left: position.x,
          top: position.y,
          width: "20px",
          height: "20px",
          backgroundColor: "red",
        }}
      />
    </div>
  );
}
```

### 2. Event Delegation

```jsx
function EventDelegation() {
  const [selectedItem, setSelectedItem] = useState(null);

  const handleListClick = (e) => {
    if (e.target.tagName === "LI") {
      setSelectedItem(e.target.textContent);
    }
  };

  const items = ["Apple", "Banana", "Cherry", "Date"];

  return (
    <div>
      <h3>Event Delegation Example</h3>
      <ul onClick={handleListClick}>
        {items.map((item) => (
          <li key={item} style={{ cursor: "pointer" }}>
            {item}
          </li>
        ))}
      </ul>
      {selectedItem && <p>Selected: {selectedItem}</p>}
    </div>
  );
}
```

### 3. Debounced Event Handlers

```jsx
function DebouncedInput() {
  const [value, setValue] = useState("");
  const [debouncedValue, setDebouncedValue] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, 500);

    return () => clearTimeout(timer);
  }, [value]);

  const handleChange = (e) => {
    setValue(e.target.value);
  };

  return (
    <div>
      <input
        value={value}
        onChange={handleChange}
        placeholder="Type to see debouncing..."
      />
      <p>Current value: {value}</p>
      <p>Debounced value: {debouncedValue}</p>
    </div>
  );
}
```

## Form Events

### Controlled Components

```jsx
function ControlledForm() {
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
      <div>
        <label>Name:</label>
        <input name="name" value={formData.name} onChange={handleChange} />
      </div>
      <div>
        <label>Email:</label>
        <input
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
        />
      </div>
      <div>
        <label>Message:</label>
        <textarea
          name="message"
          value={formData.message}
          onChange={handleChange}
        />
      </div>
      <button type="submit">Submit</button>
    </form>
  );
}
```

### Form Validation

```jsx
function FormWithValidation() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      console.log("Form is valid:", formData);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Email:</label>
        <input
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
        />
        {errors.email && <span style={{ color: "red" }}>{errors.email}</span>}
      </div>
      <div>
        <label>Password:</label>
        <input
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
        />
        {errors.password && (
          <span style={{ color: "red" }}>{errors.password}</span>
        )}
      </div>
      <button type="submit">Submit</button>
    </form>
  );
}
```

## Keyboard Events

### Keyboard Navigation

```jsx
function KeyboardNavigation() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const items = ["Item 1", "Item 2", "Item 3", "Item 4"];

  const handleKeyDown = (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) => (prev < items.length - 1 ? prev + 1 : prev));
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
        break;
      case "Enter":
        console.log("Selected:", items[selectedIndex]);
        break;
      default:
        break;
    }
  };

  return (
    <div onKeyDown={handleKeyDown} tabIndex={0}>
      <h3>Use arrow keys to navigate, Enter to select</h3>
      <ul>
        {items.map((item, index) => (
          <li
            key={index}
            style={{
              backgroundColor: index === selectedIndex ? "lightblue" : "white",
              padding: "5px",
            }}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### Keyboard Shortcuts

```jsx
function KeyboardShortcuts() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl/Cmd + S
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        console.log("Save triggered");
      }

      // Ctrl/Cmd + Z
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault();
        console.log("Undo triggered");
      }

      // Escape
      if (e.key === "Escape") {
        console.log("Escape pressed");
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div>
      <h3>Keyboard Shortcuts Demo</h3>
      <p>Try: Ctrl+S, Ctrl+Z, Escape</p>
      <p>Count: {count}</p>
      <button onClick={() => setCount((prev) => prev + 1)}>Increment</button>
    </div>
  );
}
```

## Mouse Events

### Drag and Drop (Basic)

```jsx
function DragAndDrop() {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - 50,
        y: e.clientY - 25,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);

      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging]);

  return (
    <div
      style={{
        height: "300px",
        border: "1px solid black",
        position: "relative",
      }}
    >
      <div
        onMouseDown={handleMouseDown}
        style={{
          position: "absolute",
          left: position.x,
          top: position.y,
          width: "100px",
          height: "50px",
          backgroundColor: isDragging ? "lightblue" : "lightgray",
          cursor: "move",
          userSelect: "none",
        }}
      >
        Drag me
      </div>
    </div>
  );
}
```

### Hover Effects

```jsx
function HoverEffects() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div>
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          padding: "20px",
          backgroundColor: isHovered ? "lightblue" : "lightgray",
          transition: "background-color 0.3s ease",
        }}
      >
        Hover over me!
      </div>
      <p>Hovered: {isHovered ? "Yes" : "No"}</p>
    </div>
  );
}
```

## Exercises

### Exercise 1: Interactive Counter

Create a counter component that:

- Increments on click
- Increments on spacebar press
- Resets on 'r' key press
- Shows the count in different colors based on value

### Exercise 2: Form with Real-time Validation

Create a form that:

- Has name, email, and password fields
- Shows validation errors in real-time
- Prevents submission if invalid
- Shows success message on valid submission

### Exercise 3: Keyboard-controlled Game

Create a simple game where:

- A character moves with arrow keys
- Collects items by moving over them
- Shows score
- Has boundaries

### Exercise 4: Drag and Drop List

Create a list where:

- Items can be reordered by dragging
- Shows visual feedback during drag
- Maintains order after drop

### Exercise 5: Event Delegation Table

Create a table where:

- Rows can be selected by clicking
- Multiple rows can be selected with Ctrl/Cmd+click
- Selected rows are highlighted
- Uses event delegation for efficiency

## Summary

Event handling is essential for creating interactive React applications. Understanding how to properly handle events, use synthetic events, and implement common patterns will help you build responsive and user-friendly interfaces.

Key takeaways:

- React uses SyntheticEvent for cross-browser compatibility
- Event handlers can be defined as functions or inline
- Use arrow functions to preserve 'this' context in class components
- Prevent default behavior and stop propagation when needed
- Implement proper form handling with controlled components
- Use event delegation for better performance with many elements
- Handle keyboard and mouse events for enhanced user experience

In the next module, we'll explore advanced hooks like useReducer, useCallback, and useMemo for more complex state management and performance optimization.
