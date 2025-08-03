# Redux Toolkit (RTK)

## Table of Contents

1. [Introduction to Redux Toolkit](#introduction-to-redux-toolkit)
2. [Getting Started](#getting-started)
3. [configureStore](#configurestore)
4. [createSlice](#createslice)
5. [createAsyncThunk](#createasyncthunk)
6. [createEntityAdapter](#createentityadapter)
7. [createSelector](#createselector)
8. [RTK Query](#rtk-query)
9. [Best Practices](#best-practices)
10. [Real-world Examples](#real-world-examples)
11. [Exercises](#exercises)

## Introduction to Redux Toolkit

Redux Toolkit (RTK) is the official, opinionated, batteries-included toolset for efficient Redux development. It was created to address common issues with Redux setup and usage.

### Why Redux Toolkit?

- **Simplified Setup**: No need to manually configure store, middleware, or DevTools
- **Reduced Boilerplate**: Less code to write and maintain
- **Built-in Best Practices**: Implements Redux best practices by default
- **TypeScript Support**: Excellent TypeScript integration
- **Immutability**: Uses Immer for immutable updates
- **DevTools**: Built-in Redux DevTools Extension support

### Key Features

- `configureStore`: Simplified store setup
- `createSlice`: Reducer and action creators in one
- `createAsyncThunk`: Handle async logic
- `createEntityAdapter`: Normalized state management
- `createSelector`: Memoized selectors
- RTK Query: Data fetching and caching

## Getting Started

### Installation

```bash
npm install @reduxjs/toolkit react-redux
```

### Basic Setup

```jsx
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import todoReducer from "./todoSlice";

const store = configureStore({
  reducer: {
    todos: todoReducer,
  },
});

function App() {
  return (
    <Provider store={store}>
      <TodoApp />
    </Provider>
  );
}
```

## configureStore

`configureStore` is a function that provides a simplified way to set up a Redux store with good defaults.

### Basic Usage

```jsx
import { configureStore } from "@reduxjs/toolkit";
import todoReducer from "./todoSlice";
import userReducer from "./userSlice";

const store = configureStore({
  reducer: {
    todos: todoReducer,
    users: userReducer,
  },
});

export default store;
```

### Advanced Configuration

```jsx
import { configureStore } from "@reduxjs/toolkit";
import logger from "redux-logger";
import todoReducer from "./todoSlice";

const store = configureStore({
  reducer: {
    todos: todoReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(logger),
  devTools: process.env.NODE_ENV !== "production",
  preloadedState: {
    todos: {
      items: [],
      loading: false,
      error: null,
    },
  },
});

export default store;
```

### TypeScript Setup

```tsx
import { configureStore } from "@reduxjs/toolkit";
import todoReducer from "./todoSlice";
import userReducer from "./userSlice";

export const store = configureStore({
  reducer: {
    todos: todoReducer,
    users: userReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

## createSlice

`createSlice` is a function that accepts an initial state, an object of reducer functions, and a slice name, and automatically generates action creators and action types.

### Basic Slice

```jsx
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  loading: false,
  error: null,
};

const todoSlice = createSlice({
  name: "todos",
  initialState,
  reducers: {
    addTodo: (state, action) => {
      state.items.push({
        id: Date.now(),
        text: action.payload,
        completed: false,
      });
    },
    toggleTodo: (state, action) => {
      const todo = state.items.find((item) => item.id === action.payload);
      if (todo) {
        todo.completed = !todo.completed;
      }
    },
    deleteTodo: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { addTodo, toggleTodo, deleteTodo, setLoading, setError } =
  todoSlice.actions;
export default todoSlice.reducer;
```

### Slice with Immer

```jsx
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: {
    profile: {
      name: "",
      email: "",
      preferences: {
        theme: "light",
        notifications: true,
      },
    },
    settings: {
      language: "en",
      timezone: "UTC",
    },
  },
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    updateUserName: (state, action) => {
      // Immer allows direct mutations
      state.user.profile.name = action.payload;
    },
    updateTheme: (state, action) => {
      state.user.profile.preferences.theme = action.payload;
    },
    updateLanguage: (state, action) => {
      state.user.settings.language = action.payload;
    },
    updateProfile: (state, action) => {
      // Merge updates
      state.user.profile = { ...state.user.profile, ...action.payload };
    },
  },
});

export const { updateUserName, updateTheme, updateLanguage, updateProfile } =
  userSlice.actions;
export default userSlice.reducer;
```

### Slice with Extra Reducers

```jsx
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Async thunk
export const fetchTodos = createAsyncThunk("todos/fetchTodos", async () => {
  const response = await fetch("/api/todos");
  return response.json();
});

const todoSlice = createSlice({
  name: "todos",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    addTodo: (state, action) => {
      state.items.push({
        id: Date.now(),
        text: action.payload,
        completed: false,
      });
    },
    toggleTodo: (state, action) => {
      const todo = state.items.find((item) => item.id === action.payload);
      if (todo) {
        todo.completed = !todo.completed;
      }
    },
    deleteTodo: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { addTodo, toggleTodo, deleteTodo } = todoSlice.actions;
export default todoSlice.reducer;
```

## createAsyncThunk

`createAsyncThunk` is a function that helps handle async logic in Redux Toolkit.

### Basic Async Thunk

```jsx
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// Create async thunk
export const fetchTodos = createAsyncThunk("todos/fetchTodos", async () => {
  const response = await fetch("/api/todos");
  if (!response.ok) {
    throw new Error("Failed to fetch todos");
  }
  return response.json();
});

export const addTodoAsync = createAsyncThunk("todos/addTodo", async (text) => {
  const response = await fetch("/api/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) {
    throw new Error("Failed to add todo");
  }
  return response.json();
});

const todoSlice = createSlice({
  name: "todos",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch todos
      .addCase(fetchTodos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Add todo
      .addCase(addTodoAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addTodoAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
      })
      .addCase(addTodoAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { clearError } = todoSlice.actions;
export default todoSlice.reducer;
```

### Async Thunk with Parameters

```jsx
import { createAsyncThunk } from "@reduxjs/toolkit";

export const updateTodo = createAsyncThunk(
  "todos/updateTodo",
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message);
      }

      return response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteTodo = createAsyncThunk(
  "todos/deleteTodo",
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message);
      }

      return id; // Return the deleted ID
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);
```

### Async Thunk with Conditional Logic

```jsx
import { createAsyncThunk } from "@reduxjs/toolkit";

export const fetchUserData = createAsyncThunk(
  "user/fetchUserData",
  async (userId, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const token = state.auth.token;

      if (!token) {
        return rejectWithValue("No authentication token");
      }

      const response = await fetch(`/api/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message);
      }

      return response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);
```

## createEntityAdapter

`createEntityAdapter` provides a standardized way to store your data in a slice by taking a collection of items and putting them into the shape `{ ids: [], entities: {} }`.

### Basic Entity Adapter

```jsx
import {
  createSlice,
  createEntityAdapter,
  createAsyncThunk,
} from "@reduxjs/toolkit";

// Create entity adapter
const todosAdapter = createEntityAdapter({
  selectId: (todo) => todo.id,
  sortComparer: (a, b) => a.createdAt.localeCompare(b.createdAt),
});

// Initial state
const initialState = todosAdapter.getInitialState({
  loading: false,
  error: null,
});

// Async thunk
export const fetchTodos = createAsyncThunk("todos/fetchTodos", async () => {
  const response = await fetch("/api/todos");
  return response.json();
});

const todoSlice = createSlice({
  name: "todos",
  initialState,
  reducers: {
    addTodo: (state, action) => {
      todosAdapter.addOne(state, {
        id: Date.now(),
        text: action.payload,
        completed: false,
        createdAt: new Date().toISOString(),
      });
    },
    toggleTodo: (state, action) => {
      todosAdapter.updateOne(state, {
        id: action.payload,
        changes: { completed: !state.entities[action.payload].completed },
      });
    },
    deleteTodo: (state, action) => {
      todosAdapter.removeOne(state, action.payload);
    },
    updateTodo: (state, action) => {
      const { id, changes } = action.payload;
      todosAdapter.updateOne(state, { id, changes });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.loading = false;
        todosAdapter.setAll(state, action.payload);
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { addTodo, toggleTodo, deleteTodo, updateTodo } =
  todoSlice.actions;
export default todoSlice.reducer;

// Selectors
export const {
  selectAll: selectAllTodos,
  selectById: selectTodoById,
  selectIds: selectTodoIds,
  selectTotal: selectTotalTodos,
} = todosAdapter.getSelectors((state) => state.todos);
```

### Entity Adapter with Custom Selectors

```jsx
import {
  createSlice,
  createEntityAdapter,
  createSelector,
} from "@reduxjs/toolkit";

const usersAdapter = createEntityAdapter({
  selectId: (user) => user.id,
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

const initialState = usersAdapter.getInitialState({
  loading: false,
  error: null,
  currentUserId: null,
});

const userSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    setCurrentUser: (state, action) => {
      state.currentUserId = action.payload;
    },
    addUser: (state, action) => {
      usersAdapter.addOne(state, action.payload);
    },
    updateUser: (state, action) => {
      const { id, changes } = action.payload;
      usersAdapter.updateOne(state, { id, changes });
    },
    removeUser: (state, action) => {
      usersAdapter.removeOne(state, action.payload);
    },
  },
});

export const { setCurrentUser, addUser, updateUser, removeUser } =
  userSlice.actions;
export default userSlice.reducer;

// Base selectors
export const {
  selectAll: selectAllUsers,
  selectById: selectUserById,
  selectIds: selectUserIds,
  selectTotal: selectTotalUsers,
} = usersAdapter.getSelectors((state) => state.users);

// Custom selectors
export const selectCurrentUser = createSelector(
  [selectAllUsers, (state) => state.users.currentUserId],
  (users, currentUserId) => users.find((user) => user.id === currentUserId)
);

export const selectActiveUsers = createSelector([selectAllUsers], (users) =>
  users.filter((user) => user.status === "active")
);

export const selectUsersByRole = createSelector(
  [selectAllUsers, (state, role) => role],
  (users, role) => users.filter((user) => user.role === role)
);
```

## createSelector

`createSelector` creates a memoized selector that only recalculates when its inputs change.

### Basic Selector

```jsx
import { createSelector } from "@reduxjs/toolkit";

// Basic selector
const selectTodos = (state) => state.todos.items;

// Memoized selector
const selectCompletedTodos = createSelector([selectTodos], (todos) =>
  todos.filter((todo) => todo.completed)
);

const selectActiveTodos = createSelector([selectTodos], (todos) =>
  todos.filter((todo) => !todo.completed)
);

const selectTodoCount = createSelector([selectTodos], (todos) => todos.length);
```

### Complex Selectors

```jsx
import { createSelector } from "@reduxjs/toolkit";

// Multiple input selectors
const selectTodos = (state) => state.todos.items;
const selectFilter = (state) => state.todos.filter;
const selectSearchTerm = (state) => state.todos.searchTerm;

// Complex filtered selector
const selectFilteredTodos = createSelector(
  [selectTodos, selectFilter, selectSearchTerm],
  (todos, filter, searchTerm) => {
    let filtered = todos;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter((todo) =>
        todo.text.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    switch (filter) {
      case "active":
        filtered = filtered.filter((todo) => !todo.completed);
        break;
      case "completed":
        filtered = filtered.filter((todo) => todo.completed);
        break;
      default:
        // 'all' - no additional filtering
        break;
    }

    return filtered;
  }
);

// Derived selectors
const selectTodoStats = createSelector([selectTodos], (todos) => ({
  total: todos.length,
  completed: todos.filter((todo) => todo.completed).length,
  active: todos.filter((todo) => !todo.completed).length,
  completionRate:
    todos.length > 0
      ? (todos.filter((todo) => todo.completed).length / todos.length) * 100
      : 0,
}));

const selectTodosByCategory = createSelector([selectTodos], (todos) => {
  return todos.reduce((acc, todo) => {
    const category = todo.category || "uncategorized";
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(todo);
    return acc;
  }, {});
});
```

### Selector with Parameters

```jsx
import { createSelector } from "@reduxjs/toolkit";

const selectTodos = (state) => state.todos.items;

// Selector with parameters
const selectTodosByUser = createSelector(
  [selectTodos, (state, userId) => userId],
  (todos, userId) => todos.filter((todo) => todo.userId === userId)
);

const selectTodosByPriority = createSelector(
  [selectTodos, (state, priority) => priority],
  (todos, priority) => todos.filter((todo) => todo.priority === priority)
);

const selectTodoById = createSelector(
  [selectTodos, (state, todoId) => todoId],
  (todos, todoId) => todos.find((todo) => todo.id === todoId)
);

// Usage in components
function UserTodos({ userId }) {
  const userTodos = useSelector((state) => selectTodosByUser(state, userId));
  // ...
}

function PriorityTodos({ priority }) {
  const priorityTodos = useSelector((state) =>
    selectTodosByPriority(state, priority)
  );
  // ...
}
```

## RTK Query

RTK Query is a powerful data fetching and caching tool included in Redux Toolkit.

### Basic API Slice

```jsx
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Todo", "User"],
  endpoints: (builder) => ({
    getTodos: builder.query({
      query: () => "todos",
      providesTags: ["Todo"],
    }),
    getTodo: builder.query({
      query: (id) => `todos/${id}`,
      providesTags: (result, error, id) => [{ type: "Todo", id }],
    }),
    addTodo: builder.mutation({
      query: (todo) => ({
        url: "todos",
        method: "POST",
        body: todo,
      }),
      invalidatesTags: ["Todo"],
    }),
    updateTodo: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `todos/${id}`,
        method: "PUT",
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "Todo", id }],
    }),
    deleteTodo: builder.mutation({
      query: (id) => ({
        url: `todos/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Todo"],
    }),
  }),
});

export const {
  useGetTodosQuery,
  useGetTodoQuery,
  useAddTodoMutation,
  useUpdateTodoMutation,
  useDeleteTodoMutation,
} = apiSlice;
```

### Store Configuration with RTK Query

```jsx
import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "./apiSlice";
import todoReducer from "./todoSlice";

export const store = configureStore({
  reducer: {
    todos: todoReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

### Using RTK Query Hooks

```jsx
import React, { useState } from "react";
import {
  useGetTodosQuery,
  useAddTodoMutation,
  useUpdateTodoMutation,
  useDeleteTodoMutation,
} from "./apiSlice";

function TodoList() {
  const [newTodo, setNewTodo] = useState("");
  const { data: todos, isLoading, error } = useGetTodosQuery();
  const [addTodo] = useAddTodoMutation();
  const [updateTodo] = useUpdateTodoMutation();
  const [deleteTodo] = useDeleteTodoMutation();

  const handleAddTodo = async () => {
    if (newTodo.trim()) {
      try {
        await addTodo({ text: newTodo, completed: false }).unwrap();
        setNewTodo("");
      } catch (error) {
        console.error("Failed to add todo:", error);
      }
    }
  };

  const handleToggleTodo = async (todo) => {
    try {
      await updateTodo({
        id: todo.id,
        completed: !todo.completed,
      }).unwrap();
    } catch (error) {
      console.error("Failed to update todo:", error);
    }
  };

  const handleDeleteTodo = async (id) => {
    try {
      await deleteTodo(id).unwrap();
    } catch (error) {
      console.error("Failed to delete todo:", error);
    }
  };

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <div>
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="Add a todo"
        />
        <button onClick={handleAddTodo}>Add Todo</button>
      </div>

      <ul>
        {todos?.map((todo) => (
          <li key={todo.id}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => handleToggleTodo(todo)}
            />
            <span
              style={{
                textDecoration: todo.completed ? "line-through" : "none",
              }}
            >
              {todo.text}
            </span>
            <button onClick={() => handleDeleteTodo(todo.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

## Best Practices

### 1. Slice Organization

```jsx
// ✅ Good: Separate slices by feature
// todoSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchTodos = createAsyncThunk(
  'todos/fetchTodos',
  async () => {
    const response = await fetch('/api/todos');
    return response.json();
  }
);

const todoSlice = createSlice({
  name: 'todos',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    // ... reducers
  },
  extraReducers: (builder) => {
    // ... extra reducers
  },
});

export default todoSlice.reducer;

// userSlice.js
import { createSlice } from '@reduxjs/toolkit';

const userSlice = createSlice({
  name: 'user',
  initialState: {
    profile: null,
    settings: {},
  },
  reducers: {
    // ... reducers
  },
});

export default userSlice.reducer;
```

### 2. Selector Organization

```jsx
// ✅ Good: Group related selectors
// todoSelectors.js
import { createSelector } from "@reduxjs/toolkit";

const selectTodoState = (state) => state.todos;

export const selectAllTodos = createSelector(
  [selectTodoState],
  (todoState) => todoState.items
);

export const selectCompletedTodos = createSelector([selectAllTodos], (todos) =>
  todos.filter((todo) => todo.completed)
);

export const selectActiveTodos = createSelector([selectAllTodos], (todos) =>
  todos.filter((todo) => !todo.completed)
);

export const selectTodoStats = createSelector([selectAllTodos], (todos) => ({
  total: todos.length,
  completed: todos.filter((todo) => todo.completed).length,
  active: todos.filter((todo) => !todo.completed).length,
}));
```

### 3. TypeScript Integration

```tsx
// ✅ Good: TypeScript with RTK
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  createdAt: string;
}

interface TodoState {
  items: Todo[];
  loading: boolean;
  error: string | null;
}

const initialState: TodoState = {
  items: [],
  loading: false,
  error: null,
};

const todoSlice = createSlice({
  name: "todos",
  initialState,
  reducers: {
    addTodo: (state, action: PayloadAction<string>) => {
      state.items.push({
        id: Date.now(),
        text: action.payload,
        completed: false,
        createdAt: new Date().toISOString(),
      });
    },
    toggleTodo: (state, action: PayloadAction<number>) => {
      const todo = state.items.find((item) => item.id === action.payload);
      if (todo) {
        todo.completed = !todo.completed;
      }
    },
  },
});

export const { addTodo, toggleTodo } = todoSlice.actions;
export default todoSlice.reducer;
```

### 4. Error Handling

```jsx
// ✅ Good: Proper error handling
export const fetchTodos = createAsyncThunk(
  "todos/fetchTodos",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/todos");
      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message);
      }
      return response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const todoSlice = createSlice({
  name: "todos",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "An error occurred";
      });
  },
});
```

## Real-world Examples

### E-commerce Application

```jsx
import {
  createSlice,
  createAsyncThunk,
  createSelector,
} from "@reduxjs/toolkit";

// Async thunks
export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async () => {
    const response = await fetch("/api/products");
    return response.json();
  }
);

export const fetchProduct = createAsyncThunk(
  "products/fetchProduct",
  async (id) => {
    const response = await fetch(`/api/products/${id}`);
    return response.json();
  }
);

// Product slice
const productSlice = createSlice({
  name: "products",
  initialState: {
    items: [],
    currentProduct: null,
    loading: false,
    error: null,
  },
  reducers: {
    setCurrentProduct: (state, action) => {
      state.currentProduct = action.payload;
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(fetchProduct.fulfilled, (state, action) => {
        state.currentProduct = action.payload;
      });
  },
});

// Cart slice
const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: [],
    loading: false,
  },
  reducers: {
    addToCart: (state, action) => {
      const { product, quantity = 1 } = action.payload;
      const existingItem = state.items.find((item) => item.id === product.id);

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.items.push({ ...product, quantity });
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find((item) => item.id === productId);
      if (item) {
        item.quantity = Math.max(0, quantity);
      }
      state.items = state.items.filter((item) => item.quantity > 0);
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } =
  cartSlice.actions;
export const { setCurrentProduct, clearCurrentProduct } = productSlice.actions;

// Selectors
const selectCartItems = (state) => state.cart.items;
const selectProducts = (state) => state.products.items;

export const selectCartTotal = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.price * item.quantity, 0)
);

export const selectCartItemCount = createSelector([selectCartItems], (items) =>
  items.reduce((count, item) => count + item.quantity, 0)
);

export const selectProductById = createSelector(
  [selectProducts, (state, productId) => productId],
  (products, productId) => products.find((product) => product.id === productId)
);

// Component usage
function ProductList() {
  const dispatch = useDispatch();
  const products = useSelector(selectProducts);
  const loading = useSelector((state) => state.products.loading);
  const error = useSelector((state) => state.products.error);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const handleAddToCart = (product) => {
    dispatch(addToCart({ product, quantity: 1 }));
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {products.map((product) => (
        <div key={product.id}>
          <h3>{product.name}</h3>
          <p>${product.price}</p>
          <button onClick={() => handleAddToCart(product)}>Add to Cart</button>
        </div>
      ))}
    </div>
  );
}
```

### User Management System

```jsx
import {
  createSlice,
  createAsyncThunk,
  createEntityAdapter,
} from "@reduxjs/toolkit";

// Entity adapter
const usersAdapter = createEntityAdapter({
  selectId: (user) => user.id,
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

// Async thunks
export const fetchUsers = createAsyncThunk("users/fetchUsers", async () => {
  const response = await fetch("/api/users");
  return response.json();
});

export const createUser = createAsyncThunk(
  "users/createUser",
  async (userData) => {
    const response = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });
    return response.json();
  }
);

export const updateUser = createAsyncThunk(
  "users/updateUser",
  async ({ id, updates }) => {
    const response = await fetch(`/api/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    return response.json();
  }
);

export const deleteUser = createAsyncThunk("users/deleteUser", async (id) => {
  await fetch(`/api/users/${id}`, { method: "DELETE" });
  return id;
});

// User slice
const userSlice = createSlice({
  name: "users",
  initialState: usersAdapter.getInitialState({
    loading: false,
    error: null,
    currentUser: null,
  }),
  reducers: {
    setCurrentUser: (state, action) => {
      state.currentUser = action.payload;
    },
    clearCurrentUser: (state) => {
      state.currentUser = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        usersAdapter.setAll(state, action.payload);
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        usersAdapter.addOne(state, action.payload);
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        usersAdapter.updateOne(state, {
          id: action.payload.id,
          changes: action.payload,
        });
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        usersAdapter.removeOne(state, action.payload);
      });
  },
});

export const { setCurrentUser, clearCurrentUser } = userSlice.actions;
export default userSlice.reducer;

// Selectors
export const {
  selectAll: selectAllUsers,
  selectById: selectUserById,
  selectIds: selectUserIds,
  selectTotal: selectTotalUsers,
} = usersAdapter.getSelectors((state) => state.users);

export const selectCurrentUser = (state) => state.users.currentUser;
export const selectUsersLoading = (state) => state.users.loading;
export const selectUsersError = (state) => state.users.error;
```

## Exercises

### Exercise 1: Basic RTK Setup

Create a simple counter application using Redux Toolkit with increment, decrement, and reset functionality.

```jsx
// Your solution here
```

### Exercise 2: Todo List with RTK

Build a todo list application with add, toggle, delete, and filter functionality using Redux Toolkit.

```jsx
// Your solution here
```

### Exercise 3: Async Data Fetching

Implement a user management system with async thunks for fetching, creating, updating, and deleting users.

```jsx
// Your solution here
```

### Exercise 4: Entity Adapter

Create a product catalog using entity adapter for normalized state management.

```jsx
// Your solution here
```

### Exercise 5: RTK Query

Build a blog application using RTK Query for data fetching and caching.

```jsx
// Your solution here
```

---

This module covers the essential aspects of Redux Toolkit. Understanding these concepts will help you build modern, efficient Redux applications with less boilerplate and better developer experience. Remember to leverage RTK's built-in features for optimal performance and maintainability.
