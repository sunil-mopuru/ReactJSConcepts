# React Introduction - Fundamentals and Core Concepts

## Table of Contents

1. [What is React?](#what-is-react)
2. [Why React?](#why-react)
3. [JSX - JavaScript XML](#jsx---javascript-xml)
4. [Virtual DOM](#virtual-dom)
5. [React Components](#react-components)
6. [React Element vs Component](#react-element-vs-component)
7. [Setting Up React](#setting-up-react)
8. [Basic React Application](#basic-react-application)
9. [Key Concepts Summary](#key-concepts-summary)
10. [Best Practices](#best-practices)

## What is React?

React is a JavaScript library for building user interfaces, particularly single-page applications. It was developed by Facebook (now Meta) and is used for creating interactive UIs efficiently.

### Core Characteristics:

- **Declarative**: You describe what you want, React handles the DOM updates
- **Component-Based**: Build encapsulated components that manage their own state
- **Learn Once, Write Anywhere**: Can be used for web, mobile, and desktop applications
- **Virtual DOM**: Efficient rendering through a lightweight representation of the DOM

## Why React?

### 1. **Component Reusability**

```jsx
// Reusable Button Component
function Button({ children, onClick, variant = 'primary' }) {
  return (
    <button
      className={`btn btn-${variant}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

// Used multiple times
<Button onClick={handleSave}>Save</Button>
<Button onClick={handleDelete} variant="danger">Delete</Button>
```

### 2. **Virtual DOM Performance**

- React creates a lightweight copy of the DOM
- Changes are first applied to Virtual DOM
- React efficiently updates only the changed parts of the real DOM

### 3. **Rich Ecosystem**

- Extensive library ecosystem
- Strong community support
- Excellent developer tools

## JSX - JavaScript XML

JSX is a syntax extension for JavaScript that allows you to write HTML-like code in JavaScript.

### Basic JSX Syntax

```jsx
// Simple JSX element
const element = <h1>Hello, React!</h1>;

// JSX with JavaScript expressions
const name = "John Doe";
const greeting = <h2>Hello, {name}!</h2>;

// JSX with attributes
const elementWithAttributes = (
  <div className="container" id="main">
    <h3>JSX with Attributes</h3>
    <p>This is a paragraph</p>
  </div>
);
```

### JSX Rules

#### 1. **Must Return Single Element**

```jsx
// ❌ Wrong - Multiple elements
function Component() {
  return (
    <h1>Title</h1>
    <p>Paragraph</p>
  );
}

// ✅ Correct - Single wrapper element
function Component() {
  return (
    <div>
      <h1>Title</h1>
      <p>Paragraph</p>
    </div>
  );
}

// ✅ Correct - React Fragment
function Component() {
  return (
    <>
      <h1>Title</h1>
      <p>Paragraph</p>
    </>
  );
}
```

#### 2. **JavaScript Expressions in JSX**

```jsx
const user = {
  name: "Alice",
  age: 25,
  isAdmin: true,
};

function UserProfile() {
  return (
    <div>
      <h2>{user.name}</h2>
      <p>Age: {user.age}</p>
      {user.isAdmin && <span className="admin-badge">Admin</span>}
      <p>Next year: {user.age + 1}</p>
    </div>
  );
}
```

#### 3. **Conditional Rendering**

```jsx
function ConditionalComponent({ isLoggedIn, user }) {
  return (
    <div>
      {isLoggedIn ? (
        <h2>Welcome back, {user.name}!</h2>
      ) : (
        <h2>Please log in</h2>
      )}

      {/* Using logical AND operator */}
      {isLoggedIn && <UserDashboard user={user} />}

      {/* Using logical OR operator */}
      {user.avatar || <DefaultAvatar />}
    </div>
  );
}
```

#### 4. **Rendering Lists**

```jsx
const fruits = ["Apple", "Banana", "Orange", "Mango"];

function FruitList() {
  return (
    <ul>
      {fruits.map((fruit, index) => (
        <li key={index}>{fruit}</li>
      ))}
    </ul>
  );
}

// With objects
const users = [
  { id: 1, name: "Alice", role: "admin" },
  { id: 2, name: "Bob", role: "user" },
  { id: 3, name: "Charlie", role: "user" },
];

function UserList() {
  return (
    <div>
      {users.map((user) => (
        <div key={user.id} className="user-card">
          <h3>{user.name}</h3>
          <p>Role: {user.role}</p>
        </div>
      ))}
    </div>
  );
}
```

## Virtual DOM

The Virtual DOM is a programming concept where an ideal, or "virtual", representation of a UI is kept in memory and synced with the "real" DOM.

### How Virtual DOM Works

```jsx
// 1. Initial render
const initialVirtualDOM = {
  type: "div",
  props: {
    children: [
      { type: "h1", props: { children: "Hello" } },
      { type: "p", props: { children: "World" } },
    ],
  },
};

// 2. State change triggers re-render
const updatedVirtualDOM = {
  type: "div",
  props: {
    children: [
      { type: "h1", props: { children: "Hello Updated" } },
      { type: "p", props: { children: "World" } },
    ],
  },
};

// 3. React compares and updates only the changed part
// Only the h1 content changes, p remains the same
```

### Virtual DOM Benefits

1. **Performance**: Batch updates and minimal DOM manipulation
2. **Cross-platform**: Same logic for web, mobile, and desktop
3. **Declarative**: Focus on what to render, not how
4. **Optimization**: Automatic performance optimizations

## React Components

Components are the building blocks of React applications. They let you split the UI into independent, reusable pieces.

### Functional Components (Modern React)

```jsx
// Simple functional component
function Welcome(props) {
  return <h1>Hello, {props.name}!</h1>;
}

// Component with destructuring
function UserCard({ name, age, email, role }) {
  return (
    <div className="user-card">
      <h3>{name}</h3>
      <p>Age: {age}</p>
      <p>Email: {email}</p>
      <p>Role: {role}</p>
    </div>
  );
}

// Component with default props
function Button({ children, onClick, variant = "primary", disabled = false }) {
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
```

### Class Components (Legacy)

```jsx
class Welcome extends React.Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}

class Counter extends React.Component {
  constructor(props) {
    super(props);
    this.state = { count: 0 };
  }

  increment = () => {
    this.setState({ count: this.state.count + 1 });
  };

  render() {
    return (
      <div>
        <p>Count: {this.state.count}</p>
        <button onClick={this.increment}>Increment</button>
      </div>
    );
  }
}
```

### Component Composition

```jsx
// Parent component
function App() {
  return (
    <div className="app">
      <Header title="My React App" />
      <MainContent>
        <Sidebar />
        <Content />
      </MainContent>
      <Footer />
    </div>
  );
}

// Child components
function Header({ title }) {
  return (
    <header className="app-header">
      <h1>{title}</h1>
      <Navigation />
    </header>
  );
}

function MainContent({ children }) {
  return <main className="app-main">{children}</main>;
}
```

## React Element vs Component

### React Element

- A plain object describing what you want to see on the screen
- Immutable
- Lightweight

```jsx
// React element
const element = React.createElement(
  "h1",
  { className: "greeting" },
  "Hello, world!"
);

// JSX equivalent
const element = <h1 className="greeting">Hello, world!</h1>;
```

### React Component

- A function or class that returns React elements
- Can have state and lifecycle methods
- Reusable

```jsx
// React component
function Welcome(props) {
  return <h1>Hello, {props.name}!</h1>;
}

// Using the component
const element = <Welcome name="Sara" />;
```

## Setting Up React

### Using Create React App

```bash
# Create a new React app
npx create-react-app my-react-app

# Navigate to the project
cd my-react-app

# Start development server
npm start
```

### Using Vite (Modern Alternative)

```bash
# Create a new React app with Vite
npm create vite@latest my-react-app -- --template react

# Navigate to the project
cd my-react-app

# Install dependencies
npm install

# Start development server
npm run dev
```

### Project Structure

```
my-react-app/
├── public/
│   ├── index.html
│   └── favicon.ico
├── src/
│   ├── App.js
│   ├── index.js
│   ├── components/
│   ├── hooks/
│   └── styles/
├── package.json
└── README.md
```

## Basic React Application

### Entry Point (index.js)

```jsx
import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### Main App Component (App.js)

```jsx
import React, { useState } from "react";
import "./App.css";
import Header from "./components/Header";
import TodoList from "./components/TodoList";
import TodoForm from "./components/TodoForm";

function App() {
  const [todos, setTodos] = useState([
    { id: 1, text: "Learn React", completed: false },
    { id: 2, text: "Build a project", completed: false },
    { id: 3, text: "Deploy to production", completed: false },
  ]);

  const addTodo = (text) => {
    const newTodo = {
      id: Date.now(),
      text,
      completed: false,
    };
    setTodos([...todos, newTodo]);
  };

  const toggleTodo = (id) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  return (
    <div className="App">
      <Header title="React Todo App" />
      <main className="App-main">
        <TodoForm onAdd={addTodo} />
        <TodoList todos={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
      </main>
    </div>
  );
}

export default App;
```

### Component Examples

```jsx
// Header Component
function Header({ title }) {
  return (
    <header className="app-header">
      <h1>{title}</h1>
    </header>
  );
}

// TodoForm Component
function TodoForm({ onAdd }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) {
      onAdd(text);
      setText("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="todo-form">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add a new todo..."
        className="todo-input"
      />
      <button type="submit" className="todo-button">
        Add Todo
      </button>
    </form>
  );
}

// TodoList Component
function TodoList({ todos, onToggle, onDelete }) {
  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <li key={todo.id} className="todo-item">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => onToggle(todo.id)}
          />
          <span className={todo.completed ? "completed" : ""}>{todo.text}</span>
          <button onClick={() => onDelete(todo.id)} className="delete-button">
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}
```

## Key Concepts Summary

### 1. **Declarative vs Imperative**

```jsx
// Imperative (DOM manipulation)
document.getElementById("button").addEventListener("click", function () {
  document.getElementById("counter").textContent =
    parseInt(document.getElementById("counter").textContent) + 1;
});

// Declarative (React)
function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  );
}
```

### 2. **Unidirectional Data Flow**

```jsx
// Data flows down from parent to child
function Parent() {
  const [data, setData] = useState("Hello");

  return <Child data={data} onDataChange={setData} />;
}

function Child({ data, onDataChange }) {
  return (
    <div>
      <p>{data}</p>
      <button onClick={() => onDataChange("Updated")}>Update Data</button>
    </div>
  );
}
```

### 3. **Component Lifecycle**

```jsx
function LifecycleExample() {
  const [count, setCount] = useState(0);

  // Component mounts
  useEffect(() => {
    console.log("Component mounted");

    // Component unmounts
    return () => {
      console.log("Component unmounted");
    };
  }, []);

  // Component updates when count changes
  useEffect(() => {
    console.log("Count changed:", count);
  }, [count]);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  );
}
```

## Best Practices

### 1. **Component Naming**

```jsx
// ✅ Good - PascalCase for components
function UserProfile() {}
function TodoItem() {}
function NavigationBar() {}

// ❌ Bad - camelCase or lowercase
function userProfile() {}
function todoItem() {}
function navigationbar() {}
```

### 2. **Props Destructuring**

```jsx
// ✅ Good - Destructure props
function UserCard({ name, age, email }) {
  return (
    <div>
      <h3>{name}</h3>
      <p>Age: {age}</p>
      <p>Email: {email}</p>
    </div>
  );
}

// ❌ Bad - Use props object directly
function UserCard(props) {
  return (
    <div>
      <h3>{props.name}</h3>
      <p>Age: {props.age}</p>
      <p>Email: {props.email}</p>
    </div>
  );
}
```

### 3. **Key Prop for Lists**

```jsx
// ✅ Good - Use unique, stable keys
{
  todos.map((todo) => <TodoItem key={todo.id} todo={todo} />);
}

// ❌ Bad - Use index as key (unless list is static)
{
  todos.map((todo, index) => <TodoItem key={index} todo={todo} />);
}
```

### 4. **Conditional Rendering**

```jsx
// ✅ Good - Use logical operators
{
  isLoggedIn && <UserDashboard />;
}
{
  user.avatar || <DefaultAvatar />;
}

// ✅ Good - Use ternary for complex conditions
{
  isAdmin ? <AdminPanel /> : <UserPanel />;
}

// ❌ Bad - Use if statements in JSX
{
  (() => {
    if (isLoggedIn) {
      return <UserDashboard />;
    } else {
      return <LoginForm />;
    }
  })();
}
```

### 5. **Event Handling**

```jsx
// ✅ Good - Use arrow functions or bind
function Button({ onClick }) {
  return <button onClick={onClick}>Click me</button>;
}

// ✅ Good - Inline arrow function
<button onClick={() => handleClick(id)}>Click me</button>;

// ❌ Bad - Direct function call
<button onClick={handleClick(id)}>Click me</button>;
```

## Next Steps

After understanding these fundamentals, explore:

1. **React Hooks** - Modern state management and side effects
2. **Component Patterns** - Higher-order components, render props
3. **State Management** - Context API, Redux, Zustand
4. **Performance Optimization** - React.memo, useMemo, useCallback
5. **Testing** - Jest, React Testing Library
6. **Advanced Patterns** - Compound components, custom hooks

---

This introduction covers the essential React concepts. Practice building small components and gradually work your way up to more complex applications. Remember, React is about building reusable, maintainable UI components!
