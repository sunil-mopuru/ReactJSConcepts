import React, { useState, useEffect, useCallback } from 'react';

// ============================================================================
// BASIC EVENT HANDLERS
// ============================================================================

// Basic Event Handler
export function BasicEventHandler() {
  const handleClick = () => {
    console.log('Button clicked!');
  };

  return <button onClick={handleClick}>Click me</button>;
}

// Event Handler with Parameters
export function EventHandlerWithParams({ id, label }) {
  const handleClick = (event, id) => {
    console.log(`Button ${id} clicked!`);
    console.log('Event:', event);
  };

  return (
    <button onClick={(event) => handleClick(event, id)}>
      {label}
    </button>
  );
}

// Inline Event Handlers
export function InlineEventHandlers() {
  return (
    <div>
      <button onClick={() => console.log('Button 1 clicked')}>
        Button 1
      </button>
      <button onClick={() => alert('Button 2 clicked')}>
        Button 2
      </button>
    </div>
  );
}

// ============================================================================
// MOUSE EVENTS
// ============================================================================

// Mouse Events Demo
export function MouseEvents() {
  const handleClick = (e) => console.log('Clicked');
  const handleDoubleClick = (e) => console.log('Double clicked');
  const handleMouseEnter = (e) => console.log('Mouse entered');
  const handleMouseLeave = (e) => console.log('Mouse left');
  const handleMouseMove = (e) => console.log('Mouse moved');
  const handleMouseDown = (e) => console.log('Mouse down');
  const handleMouseUp = (e) => console.log('Mouse up');

  return (
    <div
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      style={{ padding: '20px', border: '1px solid black' }}
    >
      Mouse Event Demo
    </div>
  );
}

// Hover Effects
export function HoverEffects() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div>
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          padding: '20px',
          backgroundColor: isHovered ? 'lightblue' : 'lightgray',
          transition: 'background-color 0.3s ease'
        }}
      >
        Hover over me!
      </div>
      <p>Hovered: {isHovered ? 'Yes' : 'No'}</p>
    </div>
  );
}

// Drag and Drop (Basic)
export function DragAndDrop() {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - 50,
        y: e.clientY - 25
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging]);

  return (
    <div style={{ height: '300px', border: '1px solid black', position: 'relative' }}>
      <div
        onMouseDown={handleMouseDown}
        style={{
          position: 'absolute',
          left: position.x,
          top: position.y,
          width: '100px',
          height: '50px',
          backgroundColor: isDragging ? 'lightblue' : 'lightgray',
          cursor: 'move',
          userSelect: 'none'
        }}
      >
        Drag me
      </div>
    </div>
  );
}

// ============================================================================
// KEYBOARD EVENTS
// ============================================================================

// Keyboard Events
export function KeyboardEvents() {
  const handleKeyDown = (e) => {
    console.log('Key down:', e.key);
    if (e.key === 'Enter') {
      console.log('Enter pressed!');
    }
  };

  const handleKeyUp = (e) => console.log('Key up:', e.key);
  const handleKeyPress = (e) => console.log('Key press:', e.key);

  return (
    <input
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onKeyPress={handleKeyPress}
      placeholder="Type something..."
    />
  );
}

// Keyboard Navigation
export function KeyboardNavigation() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const items = ['Item 1', 'Item 2', 'Item 3', 'Item 4'];

  const handleKeyDown = (e) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < items.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : prev);
        break;
      case 'Enter':
        console.log('Selected:', items[selectedIndex]);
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
              backgroundColor: index === selectedIndex ? 'lightblue' : 'white',
              padding: '5px'
            }}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Keyboard Shortcuts
export function KeyboardShortcuts() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl/Cmd + S
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        console.log('Save triggered');
      }
      
      // Ctrl/Cmd + Z
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        console.log('Undo triggered');
      }

      // Escape
      if (e.key === 'Escape') {
        console.log('Escape pressed');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div>
      <h3>Keyboard Shortcuts Demo</h3>
      <p>Try: Ctrl+S, Ctrl+Z, Escape</p>
      <p>Count: {count}</p>
      <button onClick={() => setCount(prev => prev + 1)}>
        Increment
      </button>
    </div>
  );
}

// Interactive Counter with Keyboard
export function InteractiveCounter() {
  const [count, setCount] = useState(0);

  const handleKeyDown = (e) => {
    switch (e.key) {
      case ' ':
        e.preventDefault();
        setCount(prev => prev + 1);
        break;
      case 'r':
      case 'R':
        setCount(0);
        break;
      default:
        break;
    }
  };

  const getCountColor = () => {
    if (count > 0) return 'green';
    if (count < 0) return 'red';
    return 'black';
  };

  return (
    <div onKeyDown={handleKeyDown} tabIndex={0}>
      <h3>Interactive Counter</h3>
      <p style={{ color: getCountColor() }}>Count: {count}</p>
      <button onClick={() => setCount(prev => prev + 1)}>
        Click to increment
      </button>
      <p>Press spacebar to increment, 'r' to reset</p>
    </div>
  );
}

// ============================================================================
// FORM EVENTS
// ============================================================================

// Form Events
export function FormEvents() {
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted');
  };

  const handleChange = (e) => {
    console.log('Input changed:', e.target.value);
  };

  const handleFocus = (e) => console.log('Input focused');
  const handleBlur = (e) => console.log('Input blurred');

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

// Controlled Form
export function ControlledForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Name:</label>
        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
        />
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

// Form with Validation
export function FormWithValidation() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      console.log('Form is valid:', formData);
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
        {errors.email && <span style={{ color: 'red' }}>{errors.email}</span>}
      </div>
      <div>
        <label>Password:</label>
        <input
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
        />
        {errors.password && <span style={{ color: 'red' }}>{errors.password}</span>}
      </div>
      <button type="submit">Submit</button>
    </form>
  );
}

// ============================================================================
// FOCUS EVENTS
// ============================================================================

// Focus Events
export function FocusEvents() {
  const handleFocus = (e) => console.log('Element focused');
  const handleBlur = (e) => console.log('Element blurred');
  const handleFocusIn = (e) => console.log('Focus in');
  const handleFocusOut = (e) => console.log('Focus out');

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

// ============================================================================
// EVENT HANDLER PATTERNS
// ============================================================================

// Arrow Function Handlers
export function ArrowFunctionHandlers() {
  const [count, setCount] = useState(0);

  const increment = () => setCount(prev => prev + 1);
  const decrement = () => setCount(prev => prev - 1);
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

// Inline Arrow Functions
export function InlineArrowHandlers() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(prev => prev + 1)}>
        Increment
      </button>
      <button onClick={() => setCount(prev => prev - 1)}>
        Decrement
      </button>
      <button onClick={() => setCount(0)}>
        Reset
      </button>
    </div>
  );
}

// Event Handler with State
export function EventWithState() {
  const [inputValue, setInputValue] = useState('');
  const [submittedValue, setSubmittedValue] = useState('');

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmittedValue(inputValue);
    setInputValue('');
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
      {submittedValue && (
        <p>Submitted: {submittedValue}</p>
      )}
    </div>
  );
}

// ============================================================================
// EVENT HANDLER BEST PRACTICES
// ============================================================================

// Prevent Default Behavior
export function PreventDefaultExample() {
  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent form submission
    console.log('Form submitted');
  };

  const handleLinkClick = (e) => {
    e.preventDefault(); // Prevent navigation
    console.log('Link clicked');
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <button type="submit">Submit</button>
      </form>
      <a href="#" onClick={handleLinkClick}>Click me</a>
    </div>
  );
}

// Stop Event Propagation
export function EventPropagation() {
  const handleParentClick = () => {
    console.log('Parent clicked');
  };

  const handleChildClick = (e) => {
    e.stopPropagation(); // Prevent bubbling to parent
    console.log('Child clicked');
  };

  return (
    <div onClick={handleParentClick} style={{ padding: '20px', border: '1px solid black' }}>
      <p>Parent (click me)</p>
      <button onClick={handleChildClick}>
        Child (click me - won't trigger parent)
      </button>
    </div>
  );
}

// useCallback for Event Handlers
export function CallbackEventHandlers({ items }) {
  const handleClick = useCallback((id) => {
    console.log('Clicked:', id);
  }, []);

  return (
    <div>
      {items.map(item => (
        <button key={item.id} onClick={() => handleClick(item.id)}>
          {item.name}
        </button>
      ))}
    </div>
  );
}

// ============================================================================
// ADVANCED EVENT HANDLING
// ============================================================================

// Custom Event Handlers
export function CustomEventHandlers() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    setPosition({
      x: e.clientX,
      y: e.clientY
    });
  };

  const handleKeyDown = (e) => {
    switch (e.key) {
      case 'ArrowUp':
        setPosition(prev => ({ ...prev, y: prev.y - 10 }));
        break;
      case 'ArrowDown':
        setPosition(prev => ({ ...prev, y: prev.y + 10 }));
        break;
      case 'ArrowLeft':
        setPosition(prev => ({ ...prev, x: prev.x - 10 }));
        break;
      case 'ArrowRight':
        setPosition(prev => ({ ...prev, x: prev.x + 10 }));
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
        height: '200px', 
        border: '1px solid black',
        position: 'relative'
      }}
    >
      <p>Mouse position: {position.x}, {position.y}</p>
      <p>Use arrow keys to move the box</p>
      <div
        style={{
          position: 'absolute',
          left: position.x,
          top: position.y,
          width: '20px',
          height: '20px',
          backgroundColor: 'red'
        }}
      />
    </div>
  );
}

// Event Delegation
export function EventDelegation() {
  const [selectedItem, setSelectedItem] = useState(null);

  const handleListClick = (e) => {
    if (e.target.tagName === 'LI') {
      setSelectedItem(e.target.textContent);
    }
  };

  const items = ['Apple', 'Banana', 'Cherry', 'Date'];

  return (
    <div>
      <h3>Event Delegation Example</h3>
      <ul onClick={handleListClick}>
        {items.map(item => (
          <li key={item} style={{ cursor: 'pointer' }}>
            {item}
          </li>
        ))}
      </ul>
      {selectedItem && (
        <p>Selected: {selectedItem}</p>
      )}
    </div>
  );
}

// Debounced Event Handlers
export function DebouncedInput() {
  const [value, setValue] = useState('');
  const [debouncedValue, setDebouncedValue] = useState('');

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

// ============================================================================
// CLASS COMPONENT EVENT HANDLERS
// ============================================================================

// Class Method Handlers
export class ClassEventHandlers extends React.Component {
  constructor(props) {
    super(props);
    this.state = { count: 0 };
  }

  increment = () => {
    this.setState(prevState => ({ count: prevState.count + 1 }));
  };

  decrement = () => {
    this.setState(prevState => ({ count: prevState.count - 1 }));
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

// ============================================================================
// MAIN DEMO COMPONENT
// ============================================================================

export function EventHandlingDemo() {
  const [activeTab, setActiveTab] = useState('basic');

  const tabs = [
    { id: 'basic', label: 'Basic Events' },
    { id: 'mouse', label: 'Mouse Events' },
    { id: 'keyboard', label: 'Keyboard Events' },
    { id: 'form', label: 'Form Events' },
    { id: 'advanced', label: 'Advanced Patterns' }
  ];

  const sampleItems = [
    { id: 1, name: 'Item 1' },
    { id: 2, name: 'Item 2' },
    { id: 3, name: 'Item 3' }
  ];

  return (
    <div className="event-handling-demo">
      <h1>React Event Handling Examples</h1>
      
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
        {activeTab === 'basic' && (
          <div className="basic-examples">
            <h2>Basic Event Handlers</h2>
            <BasicEventHandler />
            <EventHandlerWithParams id="1" label="Parameter Example" />
            <InlineEventHandlers />
            <ArrowFunctionHandlers />
            <InlineArrowHandlers />
            <EventWithState />
          </div>
        )}

        {activeTab === 'mouse' && (
          <div className="mouse-examples">
            <h2>Mouse Events</h2>
            <MouseEvents />
            <HoverEffects />
            <DragAndDrop />
          </div>
        )}

        {activeTab === 'keyboard' && (
          <div className="keyboard-examples">
            <h2>Keyboard Events</h2>
            <KeyboardEvents />
            <KeyboardNavigation />
            <KeyboardShortcuts />
            <InteractiveCounter />
          </div>
        )}

        {activeTab === 'form' && (
          <div className="form-examples">
            <h2>Form Events</h2>
            <FormEvents />
            <ControlledForm />
            <FormWithValidation />
            <FocusEvents />
          </div>
        )}

        {activeTab === 'advanced' && (
          <div className="advanced-examples">
            <h2>Advanced Event Patterns</h2>
            <PreventDefaultExample />
            <EventPropagation />
            <CallbackEventHandlers items={sampleItems} />
            <CustomEventHandlers />
            <EventDelegation />
            <DebouncedInput />
            <ClassEventHandlers />
          </div>
        )}
      </div>
    </div>
  );
}

export default EventHandlingDemo; 