# Redux Basics

## Table of Contents
1. [Introduction to Redux](#introduction-to-redux)
2. [Core Concepts](#core-concepts)
3. [Store](#store)
4. [Actions](#actions)
5. [Reducers](#reducers)
6. [Connecting Redux to React](#connecting-redux-to-react)
7. [Middleware](#middleware)
8. [Async Actions](#async-actions)
9. [Best Practices](#best-practices)
10. [Real-world Examples](#real-world-examples)
11. [Exercises](#exercises)

## Introduction to Redux

Redux is a predictable state container for JavaScript applications. It helps you write applications that behave consistently and run in different environments (client, server, and native).

### Why Redux?
- **Predictable State Management**: Single source of truth for application state
- **Debugging**: Time-travel debugging and state inspection
- **Middleware**: Extensible architecture for side effects
- **Developer Experience**: Great tooling and ecosystem
- **Scalability**: Handles complex state management in large applications

### When to Use Redux
- **Complex State**: Applications with complex state logic
- **Shared State**: Multiple components need access to the same state
- **Predictable Updates**: Need for predictable state transitions
- **Debugging**: Need for advanced debugging capabilities

## Core Concepts

### Three Principles
1. **Single Source of Truth**: The entire application state is stored in one object tree
2. **State is Read-Only**: The only way to change state is to emit an action
3. **Changes are Made with Pure Functions**: Reducers are pure functions that take previous state and action, and return new state

### Data Flow
```
Action → Reducer → Store → View
  ↑                           ↓
  └─── Dispatch ←─── State ←──┘
```

## Store

The store is the object that brings together actions and reducers. It holds the application state and provides methods to access and update it.

### Creating a Store
```jsx
import { createStore } from 'redux';
import rootReducer from './reducers';

const store = createStore(rootReducer);

export default store;
```

### Store Methods
```jsx
// Get current state
const currentState = store.getState();

// Dispatch an action
store.dispatch({ type: 'ADD_TODO', payload: 'Learn Redux' });

// Subscribe to store changes
const unsubscribe = store.subscribe(() => {
  console.log('State updated:', store.getState());
});

// Unsubscribe when done
unsubscribe();
```

### Complete Store Setup
```jsx
import { createStore, applyMiddleware, compose } from 'redux';
import thunk from 'redux-thunk';
import rootReducer from './reducers';

// Enable Redux DevTools Extension
const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;

const store = createStore(
  rootReducer,
  composeEnhancers(applyMiddleware(thunk))
);

export default store;
```

## Actions

Actions are plain JavaScript objects that describe what happened. They are the only way to send data to the store.

### Action Structure
```jsx
// Basic action
const addTodoAction = {
  type: 'ADD_TODO',
  payload: 'Learn Redux'
};

// Action with additional data
const updateUserAction = {
  type: 'UPDATE_USER',
  payload: {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com'
  }
};
```

### Action Creators
```jsx
// Action creators are functions that create actions
const addTodo = (text) => ({
  type: 'ADD_TODO',
  payload: text
});

const updateUser = (user) => ({
  type: 'UPDATE_USER',
  payload: user
});

const deleteTodo = (id) => ({
  type: 'DELETE_TODO',
  payload: id
});

// Usage
store.dispatch(addTodo('Learn Redux'));
store.dispatch(updateUser({ id: 1, name: 'John' }));
store.dispatch(deleteTodo(123));
```

### Action Types Constants
```jsx
// Define action types as constants to avoid typos
export const ADD_TODO = 'ADD_TODO';
export const UPDATE_TODO = 'UPDATE_TODO';
export const DELETE_TODO = 'DELETE_TODO';
export const TOGGLE_TODO = 'TOGGLE_TODO';

// Use constants in action creators
const addTodo = (text) => ({
  type: ADD_TODO,
  payload: text
});

const updateTodo = (id, text) => ({
  type: UPDATE_TODO,
  payload: { id, text }
});

const deleteTodo = (id) => ({
  type: DELETE_TODO,
  payload: id
});

const toggleTodo = (id) => ({
  type: TOGGLE_TODO,
  payload: id
});
```

### Async Action Creators
```jsx
// Async action creator using thunk middleware
const fetchTodos = () => {
  return async (dispatch) => {
    dispatch({ type: 'FETCH_TODOS_START' });
    
    try {
      const response = await fetch('/api/todos');
      const todos = await response.json();
      
      dispatch({
        type: 'FETCH_TODOS_SUCCESS',
        payload: todos
      });
    } catch (error) {
      dispatch({
        type: 'FETCH_TODOS_ERROR',
        payload: error.message
      });
    }
  };
};

// Usage
store.dispatch(fetchTodos());
```

## Reducers

Reducers are pure functions that specify how the application's state changes in response to actions.

### Basic Reducer
```jsx
const initialState = {
  todos: [],
  loading: false,
  error: null
};

const todoReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'ADD_TODO':
      return {
        ...state,
        todos: [...state.todos, {
          id: Date.now(),
          text: action.payload,
          completed: false
        }]
      };
      
    case 'TOGGLE_TODO':
      return {
        ...state,
        todos: state.todos.map(todo =>
          todo.id === action.payload
            ? { ...todo, completed: !todo.completed }
            : todo
        )
      };
      
    case 'DELETE_TODO':
      return {
        ...state,
        todos: state.todos.filter(todo => todo.id !== action.payload)
      };
      
    case 'FETCH_TODOS_START':
      return {
        ...state,
        loading: true,
        error: null
      };
      
    case 'FETCH_TODOS_SUCCESS':
      return {
        ...state,
        loading: false,
        todos: action.payload
      };
      
    case 'FETCH_TODOS_ERROR':
      return {
        ...state,
        loading: false,
        error: action.payload
      };
      
    default:
      return state;
  }
};

export default todoReducer;
```

### Combining Reducers
```jsx
import { combineReducers } from 'redux';
import todoReducer from './todoReducer';
import userReducer from './userReducer';
import filterReducer from './filterReducer';

const rootReducer = combineReducers({
  todos: todoReducer,
  user: userReducer,
  filter: filterReducer
});

export default rootReducer;
```

### Immutable Updates
```jsx
// ❌ Bad: Mutating state directly
const badReducer = (state = { todos: [] }, action) => {
  switch (action.type) {
    case 'ADD_TODO':
      state.todos.push({ id: Date.now(), text: action.payload }); // Mutation!
      return state;
    default:
      return state;
  }
};

// ✅ Good: Creating new state objects
const goodReducer = (state = { todos: [] }, action) => {
  switch (action.type) {
    case 'ADD_TODO':
      return {
        ...state,
        todos: [...state.todos, { id: Date.now(), text: action.payload }]
      };
    default:
      return state;
  }
};
```

### Nested State Updates
```jsx
const initialState = {
  user: {
    profile: {
      name: '',
      email: '',
      preferences: {
        theme: 'light',
        notifications: true
      }
    },
    settings: {
      language: 'en',
      timezone: 'UTC'
    }
  }
};

const userReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'UPDATE_USER_NAME':
      return {
        ...state,
        user: {
          ...state.user,
          profile: {
            ...state.user.profile,
            name: action.payload
          }
        }
      };
      
    case 'UPDATE_THEME':
      return {
        ...state,
        user: {
          ...state.user,
          profile: {
            ...state.user.profile,
            preferences: {
              ...state.user.profile.preferences,
              theme: action.payload
            }
          }
        }
      };
      
    case 'UPDATE_LANGUAGE':
      return {
        ...state,
        user: {
          ...state.user,
          settings: {
            ...state.user.settings,
            language: action.payload
          }
        }
      };
      
    default:
      return state;
  }
};
```

## Connecting Redux to React

### Provider Setup
```jsx
import React from 'react';
import ReactDOM from 'react-dom';
import { Provider } from 'react-redux';
import store from './store';
import App from './App';

ReactDOM.render(
  <Provider store={store}>
    <App />
  </Provider>,
  document.getElementById('root')
);
```

### Using connect (Class Components)
```jsx
import React from 'react';
import { connect } from 'react-redux';
import { addTodo, toggleTodo, deleteTodo } from './actions';

class TodoList extends React.Component {
  constructor(props) {
    super(props);
    this.state = { inputValue: '' };
  }
  
  handleSubmit = (e) => {
    e.preventDefault();
    if (this.state.inputValue.trim()) {
      this.props.addTodo(this.state.inputValue);
      this.setState({ inputValue: '' });
    }
  };
  
  handleToggle = (id) => {
    this.props.toggleTodo(id);
  };
  
  handleDelete = (id) => {
    this.props.deleteTodo(id);
  };
  
  render() {
    const { todos, loading, error } = this.props;
    
    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;
    
    return (
      <div>
        <form onSubmit={this.handleSubmit}>
          <input
            type="text"
            value={this.state.inputValue}
            onChange={(e) => this.setState({ inputValue: e.target.value })}
            placeholder="Add a todo"
          />
          <button type="submit">Add Todo</button>
        </form>
        
        <ul>
          {todos.map(todo => (
            <li key={todo.id}>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => this.handleToggle(todo.id)}
              />
              <span style={{ 
                textDecoration: todo.completed ? 'line-through' : 'none' 
              }}>
                {todo.text}
              </span>
              <button onClick={() => this.handleDelete(todo.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }
}

// Map state to props
const mapStateToProps = (state) => ({
  todos: state.todos.todos,
  loading: state.todos.loading,
  error: state.todos.error
});

// Map dispatch to props
const mapDispatchToProps = {
  addTodo,
  toggleTodo,
  deleteTodo
};

export default connect(mapStateToProps, mapDispatchToProps)(TodoList);
```

### Using useSelector and useDispatch (Hooks)
```jsx
import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { addTodo, toggleTodo, deleteTodo } from './actions';

function TodoList() {
  const [inputValue, setInputValue] = useState('');
  const dispatch = useDispatch();
  
  // Select state from store
  const todos = useSelector(state => state.todos.todos);
  const loading = useSelector(state => state.todos.loading);
  const error = useSelector(state => state.todos.error);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      dispatch(addTodo(inputValue));
      setInputValue('');
    }
  };
  
  const handleToggle = (id) => {
    dispatch(toggleTodo(id));
  };
  
  const handleDelete = (id) => {
    dispatch(deleteTodo(id));
  };
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add a todo"
        />
        <button type="submit">Add Todo</button>
      </form>
      
      <ul>
        {todos.map(todo => (
          <li key={todo.id}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => handleToggle(todo.id)}
            />
            <span style={{ 
              textDecoration: todo.completed ? 'line-through' : 'none' 
            }}>
              {todo.text}
            </span>
            <button onClick={() => handleDelete(todo.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TodoList;
```

### Custom Hooks for Redux
```jsx
import { useSelector, useDispatch } from 'react-redux';
import { addTodo, toggleTodo, deleteTodo, fetchTodos } from './actions';

// Custom hook for todos
export function useTodos() {
  const dispatch = useDispatch();
  const todos = useSelector(state => state.todos.todos);
  const loading = useSelector(state => state.todos.loading);
  const error = useSelector(state => state.todos.error);
  
  return {
    todos,
    loading,
    error,
    addTodo: (text) => dispatch(addTodo(text)),
    toggleTodo: (id) => dispatch(toggleTodo(id)),
    deleteTodo: (id) => dispatch(deleteTodo(id)),
    fetchTodos: () => dispatch(fetchTodos())
  };
}

// Custom hook for user
export function useUser() {
  const dispatch = useDispatch();
  const user = useSelector(state => state.user);
  
  return {
    user,
    updateUser: (userData) => dispatch({ type: 'UPDATE_USER', payload: userData }),
    logout: () => dispatch({ type: 'LOGOUT' })
  };
}

// Usage in components
function TodoApp() {
  const { todos, loading, error, addTodo, toggleTodo, deleteTodo, fetchTodos } = useTodos();
  const { user, updateUser } = useUser();
  
  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);
  
  // Component logic...
}
```

## Middleware

Middleware provides a way to interact with actions that have been dispatched to the store before they reach the reducer.

### Logger Middleware
```jsx
const loggerMiddleware = store => next => action => {
  console.log('Previous State:', store.getState());
  console.log('Action:', action);
  
  const result = next(action);
  
  console.log('Next State:', store.getState());
  
  return result;
};

// Apply middleware
const store = createStore(
  rootReducer,
  applyMiddleware(loggerMiddleware)
);
```

### Custom Middleware
```jsx
// Analytics middleware
const analyticsMiddleware = store => next => action => {
  // Track specific actions
  if (action.type === 'ADD_TODO') {
    // Send analytics data
    console.log('Todo added:', action.payload);
  }
  
  return next(action);
};

// Error handling middleware
const errorMiddleware = store => next => action => {
  try {
    return next(action);
  } catch (error) {
    console.error('Action error:', error);
    // Dispatch error action
    store.dispatch({ type: 'ERROR', payload: error.message });
    throw error;
  }
};

// Apply multiple middleware
const store = createStore(
  rootReducer,
  applyMiddleware(loggerMiddleware, analyticsMiddleware, errorMiddleware)
);
```

## Async Actions

### Using Redux Thunk
```jsx
import thunk from 'redux-thunk';

// Async action creators
const fetchTodos = () => {
  return async (dispatch) => {
    dispatch({ type: 'FETCH_TODOS_START' });
    
    try {
      const response = await fetch('/api/todos');
      const todos = await response.json();
      
      dispatch({
        type: 'FETCH_TODOS_SUCCESS',
        payload: todos
      });
    } catch (error) {
      dispatch({
        type: 'FETCH_TODOS_ERROR',
        payload: error.message
      });
    }
  };
};

const addTodoAsync = (text) => {
  return async (dispatch) => {
    dispatch({ type: 'ADD_TODO_START' });
    
    try {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      
      const todo = await response.json();
      
      dispatch({
        type: 'ADD_TODO_SUCCESS',
        payload: todo
      });
    } catch (error) {
      dispatch({
        type: 'ADD_TODO_ERROR',
        payload: error.message
      });
    }
  };
};

// Apply thunk middleware
const store = createStore(
  rootReducer,
  applyMiddleware(thunk)
);
```

### Using Redux Saga
```jsx
import createSagaMiddleware from 'redux-saga';
import { takeLatest, call, put } from 'redux-saga/effects';

// Saga for fetching todos
function* fetchTodosSaga() {
  try {
    yield put({ type: 'FETCH_TODOS_START' });
    
    const response = yield call(fetch, '/api/todos');
    const todos = yield call([response, 'json']);
    
    yield put({
      type: 'FETCH_TODOS_SUCCESS',
      payload: todos
    });
  } catch (error) {
    yield put({
      type: 'FETCH_TODOS_ERROR',
      payload: error.message
    });
  }
}

// Root saga
function* rootSaga() {
  yield takeLatest('FETCH_TODOS_REQUEST', fetchTodosSaga);
}

// Apply saga middleware
const sagaMiddleware = createSagaMiddleware();
const store = createStore(
  rootReducer,
  applyMiddleware(sagaMiddleware)
);

sagaMiddleware.run(rootSaga);
```

## Best Practices

### 1. Action Naming
```jsx
// ✅ Good: Clear, descriptive action types
export const FETCH_USER_PROFILE = 'FETCH_USER_PROFILE';
export const FETCH_USER_PROFILE_SUCCESS = 'FETCH_USER_PROFILE_SUCCESS';
export const FETCH_USER_PROFILE_ERROR = 'FETCH_USER_PROFILE_ERROR';

// ❌ Bad: Vague action types
export const FETCH = 'FETCH';
export const SUCCESS = 'SUCCESS';
export const ERROR = 'ERROR';
```

### 2. State Structure
```jsx
// ✅ Good: Normalized state structure
const state = {
  todos: {
    byId: {
      1: { id: 1, text: 'Learn Redux', completed: false },
      2: { id: 2, text: 'Build app', completed: true }
    },
    allIds: [1, 2],
    loading: false,
    error: null
  }
};

// ❌ Bad: Nested arrays
const state = {
  todos: [
    { id: 1, text: 'Learn Redux', completed: false },
    { id: 2, text: 'Build app', completed: true }
  ]
};
```

### 3. Selector Functions
```jsx
// ✅ Good: Use selectors for derived state
const selectAllTodos = state => state.todos.allIds.map(id => state.todos.byId[id]);
const selectCompletedTodos = state => selectAllTodos(state).filter(todo => todo.completed);
const selectActiveTodos = state => selectAllTodos(state).filter(todo => !todo.completed);

// Usage
const todos = useSelector(selectAllTodos);
const completedTodos = useSelector(selectCompletedTodos);
```

### 4. Immutable Updates
```jsx
// ✅ Good: Use spread operator and immutable methods
const todoReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'ADD_TODO':
      return {
        ...state,
        todos: [...state.todos, action.payload]
      };
      
    case 'UPDATE_TODO':
      return {
        ...state,
        todos: state.todos.map(todo =>
          todo.id === action.payload.id
            ? { ...todo, ...action.payload }
            : todo
        )
      };
      
    default:
      return state;
  }
};
```

## Real-world Examples

### E-commerce Cart
```jsx
// Actions
export const ADD_TO_CART = 'ADD_TO_CART';
export const REMOVE_FROM_CART = 'REMOVE_FROM_CART';
export const UPDATE_QUANTITY = 'UPDATE_QUANTITY';
export const CLEAR_CART = 'CLEAR_CART';

// Action creators
const addToCart = (product, quantity = 1) => ({
  type: ADD_TO_CART,
  payload: { product, quantity }
});

const removeFromCart = (productId) => ({
  type: REMOVE_FROM_CART,
  payload: productId
});

const updateQuantity = (productId, quantity) => ({
  type: UPDATE_QUANTITY,
  payload: { productId, quantity }
});

const clearCart = () => ({
  type: CLEAR_CART
});

// Reducer
const cartReducer = (state = { items: [], total: 0 }, action) => {
  switch (action.type) {
    case ADD_TO_CART: {
      const { product, quantity } = action.payload;
      const existingItem = state.items.find(item => item.id === product.id);
      
      if (existingItem) {
        return {
          ...state,
          items: state.items.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        };
      } else {
        return {
          ...state,
          items: [...state.items, { ...product, quantity }]
        };
      }
    }
    
    case REMOVE_FROM_CART:
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload)
      };
      
    case UPDATE_QUANTITY: {
      const { productId, quantity } = action.payload;
      return {
        ...state,
        items: state.items.map(item =>
          item.id === productId
            ? { ...item, quantity: Math.max(0, quantity) }
            : item
        ).filter(item => item.quantity > 0)
      };
    }
    
    case CLEAR_CART:
      return { items: [], total: 0 };
      
    default:
      return state;
  }
};

// Selectors
const selectCartItems = state => state.cart.items;
const selectCartTotal = state => 
  state.cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
const selectCartItemCount = state => 
  state.cart.items.reduce((count, item) => count + item.quantity, 0);

// Component
function ShoppingCart() {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const cartTotal = useSelector(selectCartTotal);
  const itemCount = useSelector(selectCartItemCount);
  
  const handleRemoveItem = (productId) => {
    dispatch(removeFromCart(productId));
  };
  
  const handleUpdateQuantity = (productId, quantity) => {
    dispatch(updateQuantity(productId, quantity));
  };
  
  return (
    <div>
      <h2>Shopping Cart ({itemCount} items)</h2>
      
      {cartItems.map(item => (
        <div key={item.id}>
          <h3>{item.name}</h3>
          <p>${item.price}</p>
          <input
            type="number"
            value={item.quantity}
            onChange={(e) => handleUpdateQuantity(item.id, parseInt(e.target.value))}
            min="0"
          />
          <button onClick={() => handleRemoveItem(item.id)}>Remove</button>
        </div>
      ))}
      
      <div>
        <h3>Total: ${cartTotal.toFixed(2)}</h3>
        <button onClick={() => dispatch(clearCart())}>Clear Cart</button>
      </div>
    </div>
  );
}
```

### User Authentication
```jsx
// Actions
export const LOGIN_REQUEST = 'LOGIN_REQUEST';
export const LOGIN_SUCCESS = 'LOGIN_SUCCESS';
export const LOGIN_ERROR = 'LOGIN_ERROR';
export const LOGOUT = 'LOGOUT';

// Action creators
const loginRequest = (credentials) => ({
  type: LOGIN_REQUEST,
  payload: credentials
});

const loginSuccess = (user) => ({
  type: LOGIN_SUCCESS,
  payload: user
});

const loginError = (error) => ({
  type: LOGIN_ERROR,
  payload: error
});

const logout = () => ({
  type: LOGOUT
});

// Async action creator
const login = (credentials) => {
  return async (dispatch) => {
    dispatch(loginRequest(credentials));
    
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      
      if (!response.ok) {
        throw new Error('Login failed');
      }
      
      const user = await response.json();
      dispatch(loginSuccess(user));
      
      // Save token to localStorage
      localStorage.setItem('token', user.token);
    } catch (error) {
      dispatch(loginError(error.message));
    }
  };
};

// Reducer
const authReducer = (state = {
  user: null,
  token: localStorage.getItem('token'),
  loading: false,
  error: null
}, action) => {
  switch (action.type) {
    case LOGIN_REQUEST:
      return {
        ...state,
        loading: true,
        error: null
      };
      
    case LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload,
        token: action.payload.token,
        loading: false,
        error: null
      };
      
    case LOGIN_ERROR:
      return {
        ...state,
        loading: false,
        error: action.payload
      };
      
    case LOGOUT:
      localStorage.removeItem('token');
      return {
        ...state,
        user: null,
        token: null,
        loading: false,
        error: null
      };
      
    default:
      return state;
  }
};

// Selectors
const selectUser = state => state.auth.user;
const selectIsAuthenticated = state => !!state.auth.token;
const selectAuthLoading = state => state.auth.loading;
const selectAuthError = state => state.auth.error;

// Component
function LoginForm() {
  const dispatch = useDispatch();
  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  
  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(login(credentials));
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        placeholder="Email"
        value={credentials.email}
        onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
      />
      <input
        type="password"
        placeholder="Password"
        value={credentials.password}
        onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
      {error && <div style={{ color: 'red' }}>{error}</div>}
    </form>
  );
}
```

## Exercises

### Exercise 1: Basic Redux Setup
Create a simple counter application using Redux with increment, decrement, and reset functionality.

```jsx
// Your solution here
```

### Exercise 2: Todo List with Redux
Build a todo list application with add, toggle, delete, and filter functionality using Redux.

```jsx
// Your solution here
```

### Exercise 3: Shopping Cart
Create a shopping cart with products, add to cart, remove from cart, and calculate total functionality.

```jsx
// Your solution here
```

### Exercise 4: Async Actions
Implement a user management system with async actions for fetching, creating, updating, and deleting users.

```jsx
// Your solution here
```

### Exercise 5: Complex State Management
Build a dashboard application with multiple features (todos, users, analytics) using Redux for state management.

```jsx
// Your solution here
```

---

This module covers the essential aspects of Redux basics. Understanding these concepts will help you build scalable and maintainable React applications with predictable state management. Remember to follow Redux best practices and use the Redux DevTools for debugging. 