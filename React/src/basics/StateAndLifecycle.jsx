import React, { useState, useEffect } from 'react';

// ============================================================================
// CLASS COMPONENT EXAMPLES
// ============================================================================

// Basic Counter with Class Component
export class ClassCounter extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      count: 0,
      name: 'Class Counter'
    };
  }

  increment = () => {
    this.setState(prevState => ({
      count: prevState.count + 1
    }));
  };

  decrement = () => {
    this.setState(prevState => ({
      count: prevState.count - 1
    }));
  };

  reset = () => {
    this.setState({ count: 0 });
  };

  render() {
    return (
      <div className="counter">
        <h2>{this.state.name}</h2>
        <p>Count: {this.state.count}</p>
        <button onClick={this.increment}>Increment</button>
        <button onClick={this.decrement}>Decrement</button>
        <button onClick={this.reset}>Reset</button>
      </div>
    );
  }
}

// Lifecycle Demo Class Component
export class LifecycleDemo extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      data: null,
      loading: true,
      count: 0
    };
    console.log('1. Constructor called');
  }

  componentDidMount() {
    console.log('3. Component did mount');
    // Simulate API call
    setTimeout(() => {
      this.setState({
        data: 'Hello from API!',
        loading: false
      });
    }, 2000);

    // Start timer
    this.timer = setInterval(() => {
      this.setState(prevState => ({
        count: prevState.count + 1
      }));
    }, 1000);
  }

  componentDidUpdate(prevProps, prevState) {
    console.log('4. Component did update');
    if (prevState.loading !== this.state.loading) {
      console.log('Loading state changed');
    }
    if (prevState.count !== this.state.count) {
      console.log('Count changed from', prevState.count, 'to', this.state.count);
    }
  }

  componentWillUnmount() {
    console.log('5. Component will unmount');
    clearInterval(this.timer);
  }

  render() {
    console.log('2. Render called');
    return (
      <div className="lifecycle-demo">
        <h2>Lifecycle Demo</h2>
        {this.state.loading ? (
          <p>Loading...</p>
        ) : (
          <p>{this.state.data}</p>
        )}
        <p>Timer: {this.state.count}</p>
      </div>
    );
  }
}

// Form with Class Component
export class ClassForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      formData: {
        name: '',
        email: '',
        message: ''
      },
      submitted: false
    };
  }

  handleChange = (e) => {
    const { name, value } = e.target;
    this.setState(prevState => ({
      formData: {
        ...prevState.formData,
        [name]: value
      }
    }));
  };

  handleSubmit = (e) => {
    e.preventDefault();
    this.setState({ submitted: true });
    console.log('Form submitted:', this.state.formData);
  };

  render() {
    const { formData, submitted } = this.state;

    if (submitted) {
      return (
        <div className="form-success">
          <h3>Form Submitted Successfully!</h3>
          <p>Name: {formData.name}</p>
          <p>Email: {formData.email}</p>
          <p>Message: {formData.message}</p>
          <button onClick={() => this.setState({ submitted: false })}>
            Submit Another
          </button>
        </div>
      );
    }

    return (
      <form onSubmit={this.handleSubmit} className="class-form">
        <h3>Contact Form (Class Component)</h3>
        <div>
          <label>Name:</label>
          <input
            name="name"
            value={formData.name}
            onChange={this.handleChange}
            placeholder="Enter your name"
          />
        </div>
        <div>
          <label>Email:</label>
          <input
            name="email"
            type="email"
            value={formData.email}
            onChange={this.handleChange}
            placeholder="Enter your email"
          />
        </div>
        <div>
          <label>Message:</label>
          <textarea
            name="message"
            value={formData.message}
            onChange={this.handleChange}
            placeholder="Enter your message"
          />
        </div>
        <button type="submit">Submit</button>
      </form>
    );
  }
}

// ============================================================================
// FUNCTIONAL COMPONENT EXAMPLES
// ============================================================================

// Basic Counter with Hooks
export function FunctionalCounter() {
  const [count, setCount] = useState(0);
  const [name, setName] = useState('Functional Counter');

  const increment = () => {
    setCount(prevCount => prevCount + 1);
  };

  const decrement = () => {
    setCount(prevCount => prevCount - 1);
  };

  const reset = () => {
    setCount(0);
  };

  return (
    <div className="counter">
      <h2>{name}</h2>
      <p>Count: {count}</p>
      <button onClick={increment}>Increment</button>
      <button onClick={decrement}>Decrement</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}

// Timer with useEffect
export function Timer() {
  const [count, setCount] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    let timer;
    if (isRunning) {
      timer = setInterval(() => {
        setCount(prevCount => prevCount + 1);
      }, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRunning]);

  const start = () => setIsRunning(true);
  const pause = () => setIsRunning(false);
  const reset = () => {
    setCount(0);
    setIsRunning(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="timer">
      <h2>Timer: {formatTime(count)}</h2>
      <div>
        <button onClick={start} disabled={isRunning}>Start</button>
        <button onClick={pause} disabled={!isRunning}>Pause</button>
        <button onClick={reset}>Reset</button>
      </div>
    </div>
  );
}

// Data Fetcher with Loading States
export function DataFetcher() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        const mockData = {
          id: 1,
          title: 'Sample Post',
          body: 'This is a sample post body content.',
          userId: 1
        };
        setData(mockData);
        setError(null);
      } catch (err) {
        setError('Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  
  return (
    <div className="data-fetcher">
      <h2>Data Fetcher</h2>
      <div className="post">
        <h3>{data.title}</h3>
        <p>{data.body}</p>
        <small>User ID: {data.userId}</small>
      </div>
    </div>
  );
}

// Form with Hooks
export function FunctionalForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    console.log('Form submitted:', formData);
  };

  if (submitted) {
    return (
      <div className="form-success">
        <h3>Form Submitted Successfully!</h3>
        <p>Name: {formData.name}</p>
        <p>Email: {formData.email}</p>
        <p>Message: {formData.message}</p>
        <button onClick={() => setSubmitted(false)}>
          Submit Another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="functional-form">
      <h3>Contact Form (Functional Component)</h3>
      <div>
        <label>Name:</label>
        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter your name"
        />
      </div>
      <div>
        <label>Email:</label>
        <input
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter your email"
        />
      </div>
      <div>
        <label>Message:</label>
        <textarea
          name="message"
          value={formData.message}
          onChange={handleChange}
          placeholder="Enter your message"
        />
      </div>
      <button type="submit">Submit</button>
    </form>
  );
}

// Todo List with State
export function TodoList() {
  const [todos, setTodos] = useState([]);
  const [inputValue, setInputValue] = useState('');

  const addTodo = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      const newTodo = {
        id: Date.now(),
        text: inputValue.trim(),
        completed: false
      };
      setTodos(prev => [...prev, newTodo]);
      setInputValue('');
    }
  };

  const toggleTodo = (id) => {
    setTodos(prev => 
      prev.map(todo => 
        todo.id === id 
          ? { ...todo, completed: !todo.completed }
          : todo
      )
    );
  };

  const deleteTodo = (id) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  const completedCount = todos.filter(todo => todo.completed).length;

  return (
    <div className="todo-list">
      <h2>Todo List</h2>
      <form onSubmit={addTodo}>
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add a new todo"
        />
        <button type="submit">Add</button>
      </form>
      
      <div className="todo-stats">
        <p>Total: {todos.length} | Completed: {completedCount}</p>
      </div>

      <ul>
        {todos.map(todo => (
          <li key={todo.id} className={todo.completed ? 'completed' : ''}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
            />
            <span>{todo.text}</span>
            <button onClick={() => deleteTodo(todo.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Toggle Button
export function ToggleButton() {
  const [isOn, setIsOn] = useState(false);

  const toggle = () => setIsOn(prev => !prev);

  return (
    <div className="toggle-button">
      <h3>Toggle Button</h3>
      <button 
        onClick={toggle}
        className={isOn ? 'on' : 'off'}
      >
        {isOn ? 'ON' : 'OFF'}
      </button>
    </div>
  );
}

// Counter with Reset Value
export function CounterWithReset() {
  const [count, setCount] = useState(0);
  const [initialValue, setInitialValue] = useState(0);

  const increment = () => setCount(prev => prev + 1);
  const decrement = () => setCount(prev => prev - 1);
  const reset = () => setCount(initialValue);
  
  const setInitial = (value) => {
    setInitialValue(value);
    setCount(value);
  };

  const getCountColor = () => {
    if (count > 0) return 'green';
    if (count < 0) return 'red';
    return 'black';
  };

  return (
    <div className="counter-with-reset">
      <h2>Counter with Reset</h2>
      <p style={{ color: getCountColor() }}>Count: {count}</p>
      <div>
        <button onClick={increment}>+</button>
        <button onClick={decrement}>-</button>
        <button onClick={reset}>Reset</button>
      </div>
      <div>
        <label>Set Initial Value: </label>
        <input
          type="number"
          value={initialValue}
          onChange={(e) => setInitial(parseInt(e.target.value) || 0)}
        />
      </div>
    </div>
  );
}

// Main Demo Component
export function StateAndLifecycleDemo() {
  const [activeTab, setActiveTab] = useState('functional');

  const tabs = [
    { id: 'functional', label: 'Functional Components' },
    { id: 'class', label: 'Class Components' },
    { id: 'lifecycle', label: 'Lifecycle Demo' }
  ];

  return (
    <div className="state-lifecycle-demo">
      <h1>React State and Lifecycle Examples</h1>
      
      <div className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={activeTab === tab.id ? 'active' : ''}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'functional' && (
          <div className="functional-examples">
            <h2>Functional Components with Hooks</h2>
            <FunctionalCounter />
            <Timer />
            <DataFetcher />
            <FunctionalForm />
            <TodoList />
            <ToggleButton />
            <CounterWithReset />
          </div>
        )}

        {activeTab === 'class' && (
          <div className="class-examples">
            <h2>Class Components</h2>
            <ClassCounter />
            <ClassForm />
          </div>
        )}

        {activeTab === 'lifecycle' && (
          <div className="lifecycle-examples">
            <h2>Lifecycle Demo</h2>
            <p>Check the console to see lifecycle method calls</p>
            <LifecycleDemo />
          </div>
        )}
      </div>
    </div>
  );
}

export default StateAndLifecycleDemo; 