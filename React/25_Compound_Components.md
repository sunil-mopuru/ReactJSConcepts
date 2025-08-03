# Compound Components Pattern

## Introduction

Compound Components is a React pattern that allows you to create components that work together to form a complete UI. The pattern provides a flexible and intuitive API where related components can be composed together.

### What are Compound Components?

Compound Components are a set of components that work together to create a complete functionality. They share implicit state and provide a more flexible API than traditional prop drilling.

### Benefits

1. **Flexible API**: Components can be arranged in any order
2. **Implicit State Sharing**: No need for prop drilling
3. **Better Composition**: Natural component composition
4. **Reusable**: Easy to reuse and extend
5. **Intuitive**: More intuitive than complex prop interfaces

## Basic Structure

### Simple Compound Component

```jsx
import React, { createContext, useContext, useState } from 'react';

// Create context for shared state
const AccordionContext = createContext();

// Custom hook to use accordion context
function useAccordion() {
  const context = useContext(AccordionContext);
  if (!context) {
    throw new Error('Accordion components must be used within Accordion');
  }
  return context;
}

// Main container component
function Accordion({ children, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const value = {
    isOpen,
    toggle: () => setIsOpen(!isOpen),
  };

  return (
    <AccordionContext.Provider value={value}>
      <div className="accordion">{children}</div>
    </AccordionContext.Provider>
  );
}

// Header component
function AccordionHeader({ children }) {
  const { isOpen, toggle } = useAccordion();

  return (
    <button onClick={toggle} className="accordion-header">
      {children}
      <span>{isOpen ? '▼' : '▶'}</span>
    </button>
  );
}

// Content component
function AccordionContent({ children }) {
  const { isOpen } = useAccordion();

  if (!isOpen) return null;

  return <div className="accordion-content">{children}</div>;
}

// Usage
function App() {
  return (
    <Accordion defaultOpen={false}>
      <AccordionHeader>Click to expand</AccordionHeader>
      <AccordionContent>
        <p>This is the accordion content.</p>
      </AccordionContent>
    </Accordion>
  );
}
```

### Compound Component with Multiple Items

```jsx
import React, { createContext, useContext, useState } from 'react';

const TabsContext = createContext();

function useTabs() {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tab components must be used within Tabs');
  }
  return context;
}

function Tabs({ children, defaultIndex = 0 }) {
  const [activeIndex, setActiveIndex] = useState(defaultIndex);

  const value = {
    activeIndex,
    setActiveIndex,
  };

  return (
    <TabsContext.Provider value={value}>
      <div className="tabs">{children}</div>
    </TabsContext.Provider>
  );
}

function TabList({ children }) {
  return <div className="tab-list">{children}</div>;
}

function Tab({ index, children }) {
  const { activeIndex, setActiveIndex } = useTabs();
  const isActive = activeIndex === index;

  return (
    <button
      onClick={() => setActiveIndex(index)}
      className={`tab ${isActive ? 'active' : ''}`}
    >
      {children}
    </button>
  );
}

function TabPanels({ children }) {
  return <div className="tab-panels">{children}</div>;
}

function TabPanel({ index, children }) {
  const { activeIndex } = useTabs();
  
  if (activeIndex !== index) return null;
  
  return <div className="tab-panel">{children}</div>;
}

// Usage
function App() {
  return (
    <Tabs defaultIndex={0}>
      <TabList>
        <Tab index={0}>Tab 1</Tab>
        <Tab index={1}>Tab 2</Tab>
        <Tab index={2}>Tab 3</Tab>
      </TabList>
      <TabPanels>
        <TabPanel index={0}>Content for tab 1</TabPanel>
        <TabPanel index={1}>Content for tab 2</TabPanel>
        <TabPanel index={2}>Content for tab 3</TabPanel>
      </TabPanels>
    </Tabs>
  );
}
```

## Advanced Patterns

### Compound Component with Sub-components

```jsx
import React, { createContext, useContext, useState } from 'react';

const SelectContext = createContext();

function useSelect() {
  const context = useContext(SelectContext);
  if (!context) {
    throw new Error('Select components must be used within Select');
  }
  return context;
}

function Select({ children, value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);

  const contextValue = {
    value,
    onChange,
    isOpen,
    setIsOpen,
  };

  return (
    <SelectContext.Provider value={contextValue}>
      <div className="select">{children}</div>
    </SelectContext.Provider>
  );
}

function SelectTrigger({ children }) {
  const { value, isOpen, setIsOpen } = useSelect();

  return (
    <button
      onClick={() => setIsOpen(!isOpen)}
      className="select-trigger"
    >
      {children || value || 'Select an option'}
      <span>{isOpen ? '▲' : '▼'}</span>
    </button>
  );
}

function SelectContent({ children }) {
  const { isOpen } = useSelect();

  if (!isOpen) return null;

  return <div className="select-content">{children}</div>;
}

function SelectItem({ value, children }) {
  const { onChange, setIsOpen } = useSelect();

  const handleClick = () => {
    onChange(value);
    setIsOpen(false);
  };

  return (
    <div onClick={handleClick} className="select-item">
      {children}
    </div>
  );
}

// Usage
function App() {
  const [selectedValue, setSelectedValue] = useState('');

  return (
    <Select value={selectedValue} onChange={setSelectedValue}>
      <SelectTrigger />
      <SelectContent>
        <SelectItem value="option1">Option 1</SelectItem>
        <SelectItem value="option2">Option 2</SelectItem>
        <SelectItem value="option3">Option 3</SelectItem>
      </SelectContent>
    </Select>
  );
}
```

### Compound Component with Validation

```jsx
import React, { createContext, useContext, useState } from 'react';

const FormContext = createContext();

function useForm() {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('Form components must be used within Form');
  }
  return context;
}

function Form({ children, onSubmit, initialValues = {} }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const setValue = (name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
  };

  const setError = (name, error) => {
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const setFieldTouched = (name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(values);
  };

  const contextValue = {
    values,
    errors,
    touched,
    setValue,
    setError,
    setFieldTouched,
  };

  return (
    <FormContext.Provider value={contextValue}>
      <form onSubmit={handleSubmit}>{children}</form>
    </FormContext.Provider>
  );
}

function FormField({ name, children }) {
  const { values, errors, touched, setValue, setError, setFieldTouched } = useForm();

  const fieldProps = {
    value: values[name] || '',
    onChange: (e) => setValue(name, e.target.value),
    onBlur: () => setFieldTouched(name),
    error: touched[name] ? errors[name] : null,
  };

  return children(fieldProps);
}

function FormSubmit({ children }) {
  return <button type="submit">{children}</button>;
}

// Usage
function App() {
  const handleSubmit = (values) => {
    console.log('Form submitted:', values);
  };

  return (
    <Form onSubmit={handleSubmit}>
      <FormField name="email">
        {({ value, onChange, onBlur, error }) => (
          <div>
            <input
              type="email"
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              placeholder="Email"
            />
            {error && <span className="error">{error}</span>}
          </div>
        )}
      </FormField>
      <FormSubmit>Submit</FormSubmit>
    </Form>
  );
}
```

## Best Practices

### 1. Use Context for State Sharing

```jsx
// Good: Using Context
const ComponentContext = createContext();

function Component({ children }) {
  const [state, setState] = useState();
  
  return (
    <ComponentContext.Provider value={{ state, setState }}>
      {children}
    </ComponentContext.Provider>
  );
}

// Bad: Prop drilling
function Component({ children, state, setState }) {
  return <div>{children}</div>;
}
```

### 2. Provide Meaningful Error Messages

```jsx
function useComponent() {
  const context = useContext(ComponentContext);
  if (!context) {
    throw new Error('Component parts must be used within Component');
  }
  return context;
}
```

### 3. Use Render Props for Flexibility

```jsx
function Component({ children, render }) {
  const [state, setState] = useState();
  
  const contextValue = { state, setState };
  
  return (
    <ComponentContext.Provider value={contextValue}>
      {children || render?.(contextValue)}
    </ComponentContext.Provider>
  );
}
```

### 4. Handle Edge Cases

```jsx
function Component({ children, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  // Handle controlled vs uncontrolled
  const controlled = 'open' in props;
  const isOpen = controlled ? props.open : state;
  
  return (
    <ComponentContext.Provider value={{ isOpen, setIsOpen }}>
      {children}
    </ComponentContext.Provider>
  );
}
```

## Real-world Examples

### Modal Compound Component

```jsx
import React, { createContext, useContext, useState } from 'react';

const ModalContext = createContext();

function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('Modal components must be used within Modal');
  }
  return context;
}

function Modal({ children, isOpen, onClose }) {
  const [internalOpen, setInternalOpen] = useState(false);
  
  const controlled = isOpen !== undefined;
  const open = controlled ? isOpen : internalOpen;
  const close = controlled ? onClose : () => setInternalOpen(false);

  const contextValue = { open, close };

  if (!open) return null;

  return (
    <ModalContext.Provider value={contextValue}>
      <div className="modal-overlay" onClick={close}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          {children}
        </div>
      </div>
    </ModalContext.Provider>
  );
}

function ModalHeader({ children }) {
  const { close } = useModal();
  
  return (
    <div className="modal-header">
      {children}
      <button onClick={close} className="modal-close">×</button>
    </div>
  );
}

function ModalContent({ children }) {
  return <div className="modal-content">{children}</div>;
}

function ModalFooter({ children }) {
  return <div className="modal-footer">{children}</div>;
}

// Usage
function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setIsOpen(true)}>Open Modal</button>
      
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <ModalHeader>Modal Title</ModalHeader>
        <ModalContent>
          <p>This is the modal content.</p>
        </ModalContent>
        <ModalFooter>
          <button onClick={() => setIsOpen(false)}>Close</button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
```

### Data Table Compound Component

```jsx
import React, { createContext, useContext, useState } from 'react';

const TableContext = createContext();

function useTable() {
  const context = useContext(TableContext);
  if (!context) {
    throw new Error('Table components must be used within Table');
  }
  return context;
}

function Table({ children, data = [] }) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [filterConfig, setFilterConfig] = useState({});

  const contextValue = {
    data,
    sortConfig,
    setSortConfig,
    filterConfig,
    setFilterConfig,
  };

  return (
    <TableContext.Provider value={contextValue}>
      <table className="table">{children}</table>
    </TableContext.Provider>
  );
}

function TableHeader({ children }) {
  return <thead>{children}</thead>;
}

function TableBody({ children }) {
  return <tbody>{children}</tbody>;
}

function TableRow({ children }) {
  return <tr>{children}</tr>;
}

function TableCell({ children }) {
  return <td>{children}</td>;
}

function SortableHeader({ field, children }) {
  const { sortConfig, setSortConfig } = useTable();
  
  const handleSort = () => {
    const direction = 
      sortConfig.key === field && sortConfig.direction === 'asc' 
        ? 'desc' 
        : 'asc';
    
    setSortConfig({ key: field, direction });
  };

  return (
    <th onClick={handleSort} className="sortable">
      {children}
      {sortConfig.key === field && (
        <span>{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
      )}
    </th>
  );
}

// Usage
function App() {
  const data = [
    { id: 1, name: 'John', age: 30 },
    { id: 2, name: 'Jane', age: 25 },
    { id: 3, name: 'Bob', age: 35 },
  ];

  return (
    <Table data={data}>
      <TableHeader>
        <TableRow>
          <SortableHeader field="id">ID</SortableHeader>
          <SortableHeader field="name">Name</SortableHeader>
          <SortableHeader field="age">Age</SortableHeader>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map(row => (
          <TableRow key={row.id}>
            <TableCell>{row.id}</TableCell>
            <TableCell>{row.name}</TableCell>
            <TableCell>{row.age}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

## Exercises

### Exercise 1: Create a Dropdown Component

Create a compound dropdown component with the following structure:

```jsx
<Dropdown>
  <DropdownTrigger>Click me</DropdownTrigger>
  <DropdownContent>
    <DropdownItem value="option1">Option 1</DropdownItem>
    <DropdownItem value="option2">Option 2</DropdownItem>
  </DropdownContent>
</Dropdown>
```

### Exercise 2: Create a Stepper Component

Create a compound stepper component:

```jsx
<Stepper currentStep={1}>
  <Step number={1} title="Step 1" />
  <Step number={2} title="Step 2" />
  <Step number={3} title="Step 3" />
  <StepContent step={1}>Content for step 1</StepContent>
  <StepContent step={2}>Content for step 2</StepContent>
  <StepContent step={3}>Content for step 3</StepContent>
</Stepper>
```

### Exercise 3: Create a Menu Component

Create a compound menu component with nested items:

```jsx
<Menu>
  <MenuItem>Home</MenuItem>
  <MenuItem>
    Products
    <SubMenu>
      <MenuItem>Category 1</MenuItem>
      <MenuItem>Category 2</MenuItem>
    </SubMenu>
  </MenuItem>
  <MenuItem>About</MenuItem>
</Menu>
```

### Exercise 4: Create a Wizard Component

Create a compound wizard component with navigation:

```jsx
<Wizard>
  <WizardStep title="Personal Info">
    <PersonalInfoForm />
  </WizardStep>
  <WizardStep title="Address">
    <AddressForm />
  </WizardStep>
  <WizardStep title="Review">
    <ReviewForm />
  </WizardStep>
  <WizardNavigation>
    <WizardPrev />
    <WizardNext />
    <WizardFinish />
  </WizardNavigation>
</Wizard>
```

## Summary

Compound Components provide a powerful and flexible way to create reusable UI components. They offer:

- **Flexible API**: Components can be arranged in any order
- **Implicit State Sharing**: No need for prop drilling
- **Better Composition**: Natural component composition
- **Reusable**: Easy to reuse and extend
- **Intuitive**: More intuitive than complex prop interfaces

Key patterns include:
- Using Context for state sharing
- Providing meaningful error messages
- Using render props for flexibility
- Handling controlled vs uncontrolled components
- Managing edge cases properly

This pattern is particularly useful for complex UI components like modals, forms, data tables, and navigation components. 