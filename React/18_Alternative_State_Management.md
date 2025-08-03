# Alternative State Management

## Table of Contents

1. [Introduction to Alternative State Management](#introduction-to-alternative-state-management)
2. [Zustand](#zustand)
3. [Recoil](#recoil)
4. [Jotai](#jotai)
5. [Valtio](#valtio)
6. [XState](#xstate)
7. [Comparison and When to Use Each](#comparison-and-when-to-use-each)
8. [Migration Strategies](#migration-strategies)
9. [Best Practices](#best-practices)
10. [Real-world Examples](#real-world-examples)
11. [Exercises](#exercises)

## Introduction to Alternative State Management

While Redux has been the dominant state management solution for React applications, several modern alternatives have emerged that offer different approaches to state management. These alternatives often provide simpler APIs, better performance, and more intuitive patterns.

### Why Consider Alternatives?

- **Simpler Setup**: Less boilerplate code
- **Better Performance**: More efficient re-renders
- **Modern APIs**: Built for modern React patterns
- **TypeScript Support**: Better type inference
- **Bundle Size**: Smaller footprint
- **Learning Curve**: Easier to understand and use

### Popular Alternatives

- **Zustand**: Minimalist state management
- **Recoil**: Facebook's experimental state management
- **Jotai**: Atomic state management
- **Valtio**: Proxy-based state management
- **XState**: State machine-based management

## Zustand

Zustand is a small, fast, and scalable state management solution with a minimal API.

### Installation

```bash
npm install zustand
```

### Basic Store

```jsx
import { create } from "zustand";

const useStore = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  reset: () => set({ count: 0 }),
}));

function Counter() {
  const { count, increment, decrement, reset } = useStore();

  return (
    <div>
      <h2>Count: {count}</h2>
      <button onClick={increment}>Increment</button>
      <button onClick={decrement}>Decrement</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}
```

### Store with Actions and State

```jsx
import { create } from "zustand";

const useTodoStore = create((set, get) => ({
  todos: [],
  loading: false,
  error: null,

  addTodo: (text) => {
    const newTodo = {
      id: Date.now(),
      text,
      completed: false,
    };
    set((state) => ({
      todos: [...state.todos, newTodo],
    }));
  },

  toggleTodo: (id) => {
    set((state) => ({
      todos: state.todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      ),
    }));
  },

  deleteTodo: (id) => {
    set((state) => ({
      todos: state.todos.filter((todo) => todo.id !== id),
    }));
  },

  fetchTodos: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetch("/api/todos");
      const todos = await response.json();
      set({ todos, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  getCompletedTodos: () => {
    const { todos } = get();
    return todos.filter((todo) => todo.completed);
  },

  getActiveTodos: () => {
    const { todos } = get();
    return todos.filter((todo) => !todo.completed);
  },
}));
```

### Store with Middleware

```jsx
import { create } from "zustand";
import { devtools, persist, subscribeWithSelector } from "zustand/middleware";

const useStore = create(
  devtools(
    persist(
      subscribeWithSelector((set, get) => ({
        count: 0,
        increment: () => set((state) => ({ count: state.count + 1 })),
        decrement: () => set((state) => ({ count: state.count - 1 })),
        reset: () => set({ count: 0 }),
      })),
      {
        name: "counter-storage",
        partialize: (state) => ({ count: state.count }),
      }
    ),
    {
      name: "counter-store",
    }
  )
);
```

### TypeScript Support

```tsx
import { create } from "zustand";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

interface TodoStore {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  addTodo: (text: string) => void;
  toggleTodo: (id: number) => void;
  deleteTodo: (id: number) => void;
  fetchTodos: () => Promise<void>;
}

const useTodoStore = create<TodoStore>((set, get) => ({
  todos: [],
  loading: false,
  error: null,

  addTodo: (text) => {
    const newTodo: Todo = {
      id: Date.now(),
      text,
      completed: false,
    };
    set((state) => ({
      todos: [...state.todos, newTodo],
    }));
  },

  toggleTodo: (id) => {
    set((state) => ({
      todos: state.todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      ),
    }));
  },

  deleteTodo: (id) => {
    set((state) => ({
      todos: state.todos.filter((todo) => todo.id !== id),
    }));
  },

  fetchTodos: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetch("/api/todos");
      const todos: Todo[] = await response.json();
      set({ todos, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },
}));
```

## Recoil

Recoil is Facebook's experimental state management library that provides a way to share state across components using atoms and selectors.

### Installation

```bash
npm install recoil
```

### Basic Setup

```jsx
import { RecoilRoot } from "recoil";

function App() {
  return (
    <RecoilRoot>
      <TodoApp />
    </RecoilRoot>
  );
}
```

### Atoms and Selectors

```jsx
import { atom, selector, useRecoilState, useRecoilValue } from "recoil";

// Atoms
const todoListState = atom({
  key: "todoListState",
  default: [],
});

const todoListFilterState = atom({
  key: "todoListFilterState",
  default: "Show All",
});

// Selectors
const filteredTodoListState = selector({
  key: "filteredTodoListState",
  get: ({ get }) => {
    const filter = get(todoListFilterState);
    const list = get(todoListState);

    switch (filter) {
      case "Show Completed":
        return list.filter((item) => item.isComplete);
      case "Show Uncompleted":
        return list.filter((item) => !item.isComplete);
      default:
        return list;
    }
  },
});

const todoListStatsState = selector({
  key: "todoListStatsState",
  get: ({ get }) => {
    const todoList = get(todoListState);
    const totalNum = todoList.length;
    const totalCompletedNum = todoList.filter((item) => item.isComplete).length;
    const totalUncompletedNum = totalNum - totalCompletedNum;
    const percentCompleted = totalNum === 0 ? 0 : totalCompletedNum / totalNum;

    return {
      totalNum,
      totalCompletedNum,
      totalUncompletedNum,
      percentCompleted,
    };
  },
});

function TodoList() {
  const [todoList, setTodoList] = useRecoilState(todoListState);
  const [filter, setFilter] = useRecoilState(todoListFilterState);
  const filteredTodoList = useRecoilValue(filteredTodoListState);
  const stats = useRecoilValue(todoListStatsState);

  const addTodo = (text) => {
    const newTodo = {
      id: Date.now(),
      text,
      isComplete: false,
    };
    setTodoList((oldTodoList) => [...oldTodoList, newTodo]);
  };

  const toggleTodo = (id) => {
    setTodoList((oldTodoList) =>
      oldTodoList.map((todo) =>
        todo.id === id ? { ...todo, isComplete: !todo.isComplete } : todo
      )
    );
  };

  const deleteTodo = (id) => {
    setTodoList((oldTodoList) => oldTodoList.filter((todo) => todo.id !== id));
  };

  return (
    <div>
      <TodoListFilters />
      <TodoItemCreator addTodo={addTodo} />
      <TodoListItems
        items={filteredTodoList}
        toggleTodo={toggleTodo}
        deleteTodo={deleteTodo}
      />
      <TodoListStats stats={stats} />
    </div>
  );
}

function TodoListFilters() {
  const [filter, setFilter] = useRecoilState(todoListFilterState);

  return (
    <div>
      Filter:
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="Show All">All</option>
        <option value="Show Completed">Completed</option>
        <option value="Show Uncompleted">Uncompleted</option>
      </select>
    </div>
  );
}

function TodoItemCreator({ addTodo }) {
  const [inputValue, setInputValue] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      addTodo(inputValue);
      setInputValue("");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Add a todo"
      />
      <button type="submit">Add</button>
    </form>
  );
}

function TodoListItems({ items, toggleTodo, deleteTodo }) {
  return (
    <ul>
      {items.map((todo) => (
        <li key={todo.id}>
          <input
            type="checkbox"
            checked={todo.isComplete}
            onChange={() => toggleTodo(todo.id)}
          />
          <span
            style={{
              textDecoration: todo.isComplete ? "line-through" : "none",
            }}
          >
            {todo.text}
          </span>
          <button onClick={() => deleteTodo(todo.id)}>Delete</button>
        </li>
      ))}
    </ul>
  );
}

function TodoListStats({ stats }) {
  return (
    <div>
      <h3>Stats:</h3>
      <p>Total items: {stats.totalNum}</p>
      <p>Completed: {stats.totalCompletedNum}</p>
      <p>Uncompleted: {stats.totalUncompletedNum}</p>
      <p>Percent completed: {Math.round(stats.percentCompleted * 100)}%</p>
    </div>
  );
}
```

### Async State with Recoil

```jsx
import { atom, selector, useRecoilValue } from "recoil";

const todoListQuery = selector({
  key: "todoListQuery",
  get: async () => {
    const response = await fetch("/api/todos");
    return response.json();
  },
});

function TodoListWithQuery() {
  const todoList = useRecoilValue(todoListQuery);

  return (
    <ul>
      {todoList.map((todo) => (
        <li key={todo.id}>{todo.text}</li>
      ))}
    </ul>
  );
}
```

## Jotai

Jotai is a state management library that uses atoms as the basic unit of state. It's inspired by Recoil but with a simpler API.

### Installation

```bash
npm install jotai
```

### Basic Atoms

```jsx
import { atom, useAtom } from "jotai";

const countAtom = atom(0);
const doubleCountAtom = atom((get) => get(countAtom) * 2);

function Counter() {
  const [count, setCount] = useAtom(countAtom);
  const [doubleCount] = useAtom(doubleCountAtom);

  return (
    <div>
      <h2>Count: {count}</h2>
      <h3>Double Count: {doubleCount}</h3>
      <button onClick={() => setCount(count + 1)}>Increment</button>
      <button onClick={() => setCount(count - 1)}>Decrement</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
```

### Todo App with Jotai

```jsx
import { atom, useAtom } from "jotai";

const todosAtom = atom([]);
const filterAtom = atom("all");

const filteredTodosAtom = atom((get) => {
  const todos = get(todosAtom);
  const filter = get(filterAtom);

  switch (filter) {
    case "completed":
      return todos.filter((todo) => todo.completed);
    case "active":
      return todos.filter((todo) => !todo.completed);
    default:
      return todos;
  }
});

const todoStatsAtom = atom((get) => {
  const todos = get(todosAtom);
  const total = todos.length;
  const completed = todos.filter((todo) => todo.completed).length;
  const active = total - completed;

  return { total, completed, active };
});

function TodoApp() {
  const [todos, setTodos] = useAtom(todosAtom);
  const [filter, setFilter] = useAtom(filterAtom);
  const [filteredTodos] = useAtom(filteredTodosAtom);
  const [stats] = useAtom(todoStatsAtom);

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
    <div>
      <TodoFilters filter={filter} setFilter={setFilter} />
      <TodoInput addTodo={addTodo} />
      <TodoList
        todos={filteredTodos}
        toggleTodo={toggleTodo}
        deleteTodo={deleteTodo}
      />
      <TodoStats stats={stats} />
    </div>
  );
}

function TodoFilters({ filter, setFilter }) {
  return (
    <div>
      <button
        onClick={() => setFilter("all")}
        style={{ fontWeight: filter === "all" ? "bold" : "normal" }}
      >
        All
      </button>
      <button
        onClick={() => setFilter("active")}
        style={{ fontWeight: filter === "active" ? "bold" : "normal" }}
      >
        Active
      </button>
      <button
        onClick={() => setFilter("completed")}
        style={{ fontWeight: filter === "completed" ? "bold" : "normal" }}
      >
        Completed
      </button>
    </div>
  );
}

function TodoInput({ addTodo }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) {
      addTodo(text);
      setText("");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add a todo"
      />
      <button type="submit">Add</button>
    </form>
  );
}

function TodoList({ todos, toggleTodo, deleteTodo }) {
  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id}>
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => toggleTodo(todo.id)}
          />
          <span
            style={{
              textDecoration: todo.completed ? "line-through" : "none",
            }}
          >
            {todo.text}
          </span>
          <button onClick={() => deleteTodo(todo.id)}>Delete</button>
        </li>
      ))}
    </ul>
  );
}

function TodoStats({ stats }) {
  return (
    <div>
      <p>Total: {stats.total}</p>
      <p>Active: {stats.active}</p>
      <p>Completed: {stats.completed}</p>
    </div>
  );
}
```

### Async Atoms

```jsx
import { atom } from "jotai";
import { atomWithQuery } from "jotai/query";

const todosQueryAtom = atomWithQuery((get) => ({
  queryKey: ["todos"],
  queryFn: async () => {
    const response = await fetch("/api/todos");
    return response.json();
  },
}));

function TodoListWithQuery() {
  const [todos] = useAtom(todosQueryAtom);

  if (todos.isLoading) return <div>Loading...</div>;
  if (todos.error) return <div>Error: {todos.error.message}</div>;

  return (
    <ul>
      {todos.data.map((todo) => (
        <li key={todo.id}>{todo.text}</li>
      ))}
    </ul>
  );
}
```

## Valtio

Valtio is a proxy-based state management library that allows you to mutate state directly while maintaining immutability.

### Installation

```bash
npm install valtio
```

### Basic Store

```jsx
import { proxy, useSnapshot } from "valtio";

const state = proxy({
  count: 0,
  increment() {
    this.count++;
  },
  decrement() {
    this.count--;
  },
  reset() {
    this.count = 0;
  },
});

function Counter() {
  const snap = useSnapshot(state);

  return (
    <div>
      <h2>Count: {snap.count}</h2>
      <button onClick={() => state.increment()}>Increment</button>
      <button onClick={() => state.decrement()}>Decrement</button>
      <button onClick={() => state.reset()}>Reset</button>
    </div>
  );
}
```

### Todo App with Valtio

```jsx
import { proxy, useSnapshot } from "valtio";

const todoStore = proxy({
  todos: [],
  filter: "all",

  addTodo(text) {
    this.todos.push({
      id: Date.now(),
      text,
      completed: false,
    });
  },

  toggleTodo(id) {
    const todo = this.todos.find((t) => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
    }
  },

  deleteTodo(id) {
    this.todos = this.todos.filter((t) => t.id !== id);
  },

  setFilter(filter) {
    this.filter = filter;
  },

  get filteredTodos() {
    switch (this.filter) {
      case "completed":
        return this.todos.filter((todo) => todo.completed);
      case "active":
        return this.todos.filter((todo) => !todo.completed);
      default:
        return this.todos;
    }
  },

  get stats() {
    const total = this.todos.length;
    const completed = this.todos.filter((todo) => todo.completed).length;
    const active = total - completed;

    return { total, completed, active };
  },
});

function TodoApp() {
  const snap = useSnapshot(todoStore);

  return (
    <div>
      <TodoFilters />
      <TodoInput />
      <TodoList />
      <TodoStats />
    </div>
  );
}

function TodoFilters() {
  const snap = useSnapshot(todoStore);

  return (
    <div>
      <button
        onClick={() => todoStore.setFilter("all")}
        style={{ fontWeight: snap.filter === "all" ? "bold" : "normal" }}
      >
        All
      </button>
      <button
        onClick={() => todoStore.setFilter("active")}
        style={{ fontWeight: snap.filter === "active" ? "bold" : "normal" }}
      >
        Active
      </button>
      <button
        onClick={() => todoStore.setFilter("completed")}
        style={{ fontWeight: snap.filter === "completed" ? "bold" : "normal" }}
      >
        Completed
      </button>
    </div>
  );
}

function TodoInput() {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) {
      todoStore.addTodo(text);
      setText("");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add a todo"
      />
      <button type="submit">Add</button>
    </form>
  );
}

function TodoList() {
  const snap = useSnapshot(todoStore);

  return (
    <ul>
      {snap.filteredTodos.map((todo) => (
        <li key={todo.id}>
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => todoStore.toggleTodo(todo.id)}
          />
          <span
            style={{
              textDecoration: todo.completed ? "line-through" : "none",
            }}
          >
            {todo.text}
          </span>
          <button onClick={() => todoStore.deleteTodo(todo.id)}>Delete</button>
        </li>
      ))}
    </ul>
  );
}

function TodoStats() {
  const snap = useSnapshot(todoStore);

  return (
    <div>
      <p>Total: {snap.stats.total}</p>
      <p>Active: {snap.stats.active}</p>
      <p>Completed: {snap.stats.completed}</p>
    </div>
  );
}
```

## XState

XState is a library for creating, interpreting, and executing finite state machines and statecharts.

### Installation

```bash
npm install xstate @xstate/react
```

### Basic State Machine

```jsx
import { createMachine } from "xstate";
import { useMachine } from "@xstate/react";

const toggleMachine = createMachine({
  id: "toggle",
  initial: "inactive",
  states: {
    inactive: {
      on: { TOGGLE: "active" },
    },
    active: {
      on: { TOGGLE: "inactive" },
    },
  },
});

function Toggle() {
  const [state, send] = useMachine(toggleMachine);

  return (
    <button onClick={() => send("TOGGLE")}>
      {state.value === "inactive" ? "Off" : "On"}
    </button>
  );
}
```

### Todo State Machine

```jsx
import { createMachine, assign } from "xstate";
import { useMachine } from "@xstate/react";

const todoMachine = createMachine({
  id: "todo",
  initial: "idle",
  context: {
    todos: [],
    filter: "all",
    error: null,
  },
  states: {
    idle: {
      on: {
        FETCH: "loading",
        ADD_TODO: {
          actions: assign({
            todos: (context, event) => [
              ...context.todos,
              {
                id: Date.now(),
                text: event.text,
                completed: false,
              },
            ],
          }),
        },
        TOGGLE_TODO: {
          actions: assign({
            todos: (context, event) =>
              context.todos.map((todo) =>
                todo.id === event.id
                  ? { ...todo, completed: !todo.completed }
                  : todo
              ),
          }),
        },
        DELETE_TODO: {
          actions: assign({
            todos: (context, event) =>
              context.todos.filter((todo) => todo.id !== event.id),
          }),
        },
        SET_FILTER: {
          actions: assign({
            filter: (context, event) => event.filter,
          }),
        },
      },
    },
    loading: {
      invoke: {
        src: "fetchTodos",
        onDone: {
          target: "idle",
          actions: assign({
            todos: (context, event) => event.data,
          }),
        },
        onError: {
          target: "error",
          actions: assign({
            error: (context, event) => event.data,
          }),
        },
      },
    },
    error: {
      on: {
        RETRY: "loading",
      },
    },
  },
});
```

## Comparison and When to Use Each

### Zustand

**Best for:**

- Simple to medium complexity applications
- When you want minimal boilerplate
- When you need good TypeScript support
- When you want a lightweight solution

**Pros:**

- Minimal API
- Small bundle size
- Great TypeScript support
- Easy to learn

**Cons:**

- Limited built-in features
- No built-in dev tools

### Recoil

**Best for:**

- Large applications with complex state
- When you need fine-grained reactivity
- When you want Facebook's backing

**Pros:**

- Fine-grained updates
- Powerful selectors
- Good for complex state

**Cons:**

- Experimental status
- Steeper learning curve
- Larger bundle size

### Jotai

**Best for:**

- When you like Recoil but want something simpler
- Atomic state management
- Good TypeScript support

**Pros:**

- Simple API
- Atomic approach
- Good performance
- TypeScript friendly

**Cons:**

- Smaller ecosystem
- Less documentation

### Valtio

**Best for:**

- When you want mutable-style code
- Simple state management
- Proxy-based approach

**Pros:**

- Mutable-style API
- Simple to use
- Good performance

**Cons:**

- Proxy-based (browser support)
- Less predictable
- Harder to debug

### XState

**Best for:**

- Complex state logic
- When you need state machines
- Business logic heavy applications

**Pros:**

- Visual debugging
- Formal state management
- Great for complex logic

**Cons:**

- Steep learning curve
- Overkill for simple apps
- Larger bundle size

## Migration Strategies

### From Redux to Zustand

```jsx
// Before (Redux)
const mapStateToProps = (state) => ({
  todos: state.todos.items,
  loading: state.todos.loading,
});

const mapDispatchToProps = (dispatch) => ({
  addTodo: (text) => dispatch(addTodo(text)),
  toggleTodo: (id) => dispatch(toggleTodo(id)),
});

// After (Zustand)
const useStore = create((set) => ({
  todos: [],
  loading: false,
  addTodo: (text) =>
    set((state) => ({
      todos: [...state.todos, { id: Date.now(), text, completed: false }],
    })),
  toggleTodo: (id) =>
    set((state) => ({
      todos: state.todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      ),
    })),
}));

function TodoList() {
  const { todos, loading, addTodo, toggleTodo } = useStore();
  // ...
}
```

### From Context to Recoil

```jsx
// Before (Context)
const TodoContext = createContext();

function TodoProvider({ children }) {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all");

  return (
    <TodoContext.Provider value={{ todos, setTodos, filter, setFilter }}>
      {children}
    </TodoContext.Provider>
  );
}

// After (Recoil)
const todosAtom = atom({
  key: "todosAtom",
  default: [],
});

const filterAtom = atom({
  key: "filterAtom",
  default: "all",
});

function TodoApp() {
  return (
    <RecoilRoot>
      <TodoList />
    </RecoilRoot>
  );
}
```

## Best Practices

### 1. Choose the Right Tool

```jsx
// ✅ Good: Use Zustand for simple state
const useCounterStore = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}));

// ✅ Good: Use XState for complex state logic
const orderMachine = createMachine({
  id: "order",
  initial: "pending",
  states: {
    pending: { on: { CONFIRM: "confirmed" } },
    confirmed: { on: { SHIP: "shipped" } },
    shipped: { on: { DELIVER: "delivered" } },
    delivered: { type: "final" },
  },
});
```

### 2. Organize State by Feature

```jsx
// ✅ Good: Separate stores by feature
const useUserStore = create((set) => ({
  user: null,
  login: (user) => set({ user }),
  logout: () => set({ user: null }),
}));

const useCartStore = create((set) => ({
  items: [],
  addItem: (item) =>
    set((state) => ({
      items: [...state.items, item],
    })),
}));
```

### 3. Use Selectors for Derived State

```jsx
// ✅ Good: Use selectors for computed values
const useTodoStore = create((set, get) => ({
  todos: [],
  filter: "all",

  get filteredTodos() {
    const { todos, filter } = get();
    switch (filter) {
      case "completed":
        return todos.filter((todo) => todo.completed);
      case "active":
        return todos.filter((todo) => !todo.completed);
      default:
        return todos;
    }
  },
}));
```

### 4. Handle Async Operations

```jsx
// ✅ Good: Handle async operations properly
const useTodoStore = create((set) => ({
  todos: [],
  loading: false,
  error: null,

  fetchTodos: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetch("/api/todos");
      const todos = await response.json();
      set({ todos, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },
}));
```

## Real-world Examples

### E-commerce with Zustand

```jsx
import { create } from "zustand";
import { persist } from "zustand/middleware";

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, quantity = 1) => {
        const { items } = get();
        const existingItem = items.find((item) => item.id === product.id);

        if (existingItem) {
          set({
            items: items.map((item) =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          });
        } else {
          set({
            items: [...items, { ...product, quantity }],
          });
        }
      },

      removeItem: (productId) => {
        set({
          items: get().items.filter((item) => item.id !== productId),
        });
      },

      updateQuantity: (productId, quantity) => {
        set({
          items: get()
            .items.map((item) =>
              item.id === productId
                ? { ...item, quantity: Math.max(0, quantity) }
                : item
            )
            .filter((item) => item.quantity > 0),
        });
      },

      clearCart: () => set({ items: [] }),

      get totalItems() {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      get totalPrice() {
        return get().items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );
      },
    }),
    {
      name: "cart-storage",
    }
  )
);

function Cart() {
  const { items, removeItem, updateQuantity, totalItems, totalPrice } =
    useCartStore();

  return (
    <div>
      <h2>Cart ({totalItems} items)</h2>
      {items.map((item) => (
        <div key={item.id}>
          <h3>{item.name}</h3>
          <p>${item.price}</p>
          <input
            type="number"
            value={item.quantity}
            onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
            min="1"
          />
          <button onClick={() => removeItem(item.id)}>Remove</button>
        </div>
      ))}
      <h3>Total: ${totalPrice}</h3>
    </div>
  );
}
```

### Authentication with Recoil

```jsx
import { atom, selector, useRecoilState } from "recoil";

const userState = atom({
  key: "userState",
  default: null,
});

const isAuthenticatedState = selector({
  key: "isAuthenticatedState",
  get: ({ get }) => {
    const user = get(userState);
    return user !== null;
  },
});

function AuthProvider({ children }) {
  const [user, setUser] = useRecoilState(userState);

  const login = async (credentials) => {
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        localStorage.setItem("token", userData.token);
      } else {
        throw new Error("Login failed");
      }
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("token");
  };

  return children;
}
```

## Exercises

### Exercise 1: Zustand Counter

Create a counter application using Zustand with increment, decrement, reset, and a custom increment amount.

```jsx
// Your solution here
```

### Exercise 2: Recoil Todo App

Build a todo application using Recoil with atoms, selectors, and async state management.

```jsx
// Your solution here
```

### Exercise 3: Jotai Shopping Cart

Implement a shopping cart using Jotai with products, quantities, and total calculation.

```jsx
// Your solution here
```

### Exercise 4: Valtio User Management

Create a user management system using Valtio with user profiles, settings, and preferences.

```jsx
// Your solution here
```

### Exercise 5: XState Order System

Build an order management system using XState with states like pending, confirmed, shipped, and delivered.

```jsx
// Your solution here
```

---

This module covers the essential alternative state management solutions in React. Understanding these options will help you choose the right tool for your specific use case and build more efficient, maintainable applications. Each solution has its strengths, so consider your project requirements when making a choice.
