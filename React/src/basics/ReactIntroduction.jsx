import React from 'react';
import ReactDOM from 'react-dom/client';

// 1. JSX - JavaScript XML
// JSX allows us to write HTML-like code in JavaScript
const element = <h1>Hello, React!</h1>;

// 2. JSX with JavaScript expressions
const name = 'John Doe';
const greeting = <h2>Hello, {name}!</h2>;

// 3. JSX with attributes
const elementWithAttributes = (
  <div className="container" id="main">
    <h3>JSX with Attributes</h3>
    <p>This is a paragraph with custom styling</p>
  </div>
);

// 4. JSX with children
const elementWithChildren = (
  <div>
    <h4>Parent Element</h4>
    <p>Child paragraph 1</p>
    <p>Child paragraph 2</p>
    <ul>
      <li>List item 1</li>
      <li>List item 2</li>
      <li>List item 3</li>
    </ul>
  </div>
);

// 5. JSX with conditional rendering
const isLoggedIn = true;
const conditionalElement = (
  <div>
    {isLoggedIn ? (
      <h5>Welcome back, User!</h5>
    ) : (
      <h5>Please log in</h5>
    )}
  </div>
);

// 6. JSX with lists
const fruits = ['Apple', 'Banana', 'Orange', 'Mango'];
const fruitList = (
  <ul>
    {fruits.map((fruit, index) => (
      <li key={index}>{fruit}</li>
    ))}
  </ul>
);

// 7. Basic React Component
function Welcome(props) {
  return <h1>Hello, {props.name}!</h1>;
}

// 8. Component with multiple props
function UserCard(props) {
  return (
    <div className="user-card">
      <h3>{props.name}</h3>
      <p>Age: {props.age}</p>
      <p>Email: {props.email}</p>
      <p>Role: {props.role}</p>
    </div>
  );
}

// 9. Component with default props
function Button(props) {
  return (
    <button 
      className={props.className || 'btn-default'}
      onClick={props.onClick}
    >
      {props.children || 'Click me'}
    </button>
  );
}

// 10. Component with event handling
function Counter() {
  const [count, setCount] = React.useState(0);

  const handleIncrement = () => {
    setCount(count + 1);
  };

  const handleDecrement = () => {
    setCount(count - 1);
  };

  const handleReset = () => {
    setCount(0);
  };

  return (
    <div className="counter">
      <h3>Counter: {count}</h3>
      <div className="button-group">
        <Button onClick={handleIncrement} className="btn-primary">
          Increment
        </Button>
        <Button onClick={handleDecrement} className="btn-secondary">
          Decrement
        </Button>
        <Button onClick={handleReset} className="btn-danger">
          Reset
        </Button>
      </div>
    </div>
  );
}

// 11. Component with conditional rendering
function ConditionalComponent() {
  const [isVisible, setIsVisible] = React.useState(true);
  const [userType, setUserType] = React.useState('admin');

  return (
    <div className="conditional-demo">
      <h3>Conditional Rendering Demo</h3>
      
      <div className="visibility-toggle">
        <Button onClick={() => setIsVisible(!isVisible)}>
          {isVisible ? 'Hide' : 'Show'} Content
        </Button>
        
        {isVisible && (
          <div className="content">
            <p>This content is conditionally rendered!</p>
          </div>
        )}
      </div>

      <div className="user-type-demo">
        <h4>User Type: {userType}</h4>
        <Button onClick={() => setUserType(userType === 'admin' ? 'user' : 'admin')}>
          Toggle User Type
        </Button>
        
        {userType === 'admin' ? (
          <div className="admin-panel">
            <h5>Admin Panel</h5>
            <p>You have access to admin features</p>
            <Button className="btn-danger">Delete All</Button>
          </div>
        ) : (
          <div className="user-panel">
            <h5>User Panel</h5>
            <p>You have limited access</p>
            <Button className="btn-primary">View Profile</Button>
          </div>
        )}
      </div>
    </div>
  );
}

// 12. Main App Component
function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>React Introduction Demo</h1>
        <p>Understanding React fundamentals with practical examples</p>
      </header>

      <main className="app-main">
        <section className="jsx-examples">
          <h2>JSX Examples</h2>
          {element}
          {greeting}
          {elementWithAttributes}
          {elementWithChildren}
          {conditionalElement}
          
          <div className="list-example">
            <h4>Fruit List:</h4>
            {fruitList}
          </div>
        </section>

        <section className="component-examples">
          <h2>Component Examples</h2>
          <Welcome name="React Developer" />
          
          <div className="user-cards">
            <UserCard 
              name="Alice Johnson"
              age={28}
              email="alice@example.com"
              role="Developer"
            />
            <UserCard 
              name="Bob Smith"
              age={32}
              email="bob@example.com"
              role="Designer"
            />
          </div>
        </section>

        <section className="interactive-examples">
          <h2>Interactive Examples</h2>
          <Counter />
          <ConditionalComponent />
        </section>
      </main>
    </div>
  );
}

// 13. Virtual DOM Explanation Component
function VirtualDOMExplanation() {
  return (
    <div className="virtual-dom-explanation">
      <h2>Understanding Virtual DOM</h2>
      
      <div className="concept">
        <h3>What is Virtual DOM?</h3>
        <p>
          The Virtual DOM is a lightweight copy of the actual DOM. React uses it to:
        </p>
        <ul>
          <li>Track changes efficiently</li>
          <li>Minimize direct DOM manipulation</li>
          <li>Optimize rendering performance</li>
          <li>Enable cross-platform rendering</li>
        </ul>
      </div>

      <div className="process">
        <h3>Virtual DOM Process</h3>
        <ol>
          <li>React creates a Virtual DOM tree</li>
          <li>When state changes, React creates a new Virtual DOM tree</li>
          <li>React compares the old and new Virtual DOM trees (diffing)</li>
          <li>React updates only the changed parts in the real DOM</li>
        </ol>
      </div>

      <div className="benefits">
        <h3>Benefits of Virtual DOM</h3>
        <ul>
          <li><strong>Performance:</strong> Batch updates and minimal DOM manipulation</li>
          <li><strong>Cross-platform:</strong> Same logic for web, mobile, and desktop</li>
          <li><strong>Declarative:</strong> Focus on what to render, not how</li>
          <li><strong>Optimization:</strong> Automatic performance optimizations</li>
        </ul>
      </div>
    </div>
  );
}

// Export components for use in other files
export {
  Welcome,
  UserCard,
  Button,
  Counter,
  ConditionalComponent,
  VirtualDOMExplanation,
  App
};

// For direct rendering (if this file is used as entry point)
if (typeof document !== 'undefined') {
  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(<App />);
} 