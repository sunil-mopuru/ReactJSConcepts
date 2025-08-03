# Form Validation

## Table of Contents

1. [Introduction to Form Validation](#introduction-to-form-validation)
2. [Built-in HTML Validation](#built-in-html-validation)
3. [Custom Validation](#custom-validation)
4. [Form Validation Libraries](#form-validation-libraries)
5. [Real-time Validation](#real-time-validation)
6. [Server-side Validation](#server-side-validation)
7. [Error Handling](#error-handling)
8. [Best Practices](#best-practices)
9. [Real-world Examples](#real-world-examples)
10. [Exercises](#exercises)

## Introduction to Form Validation

Form validation ensures data integrity and provides user feedback. It prevents invalid data submission and improves user experience.

### Why Form Validation Matters

- **Data Integrity**: Ensures only valid data is processed
- **User Experience**: Provides immediate feedback
- **Security**: Prevents malicious data submission
- **Accessibility**: Helps users understand requirements

## Built-in HTML Validation

### Basic HTML5 Validation

```jsx
function BasicForm() {
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    console.log("Form submitted:", Object.fromEntries(formData));
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          required
          placeholder="Enter your email"
        />
      </div>

      <div>
        <label htmlFor="password">Password:</label>
        <input
          type="password"
          id="password"
          name="password"
          required
          minLength={8}
          pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$"
          title="Password must be at least 8 characters with uppercase, lowercase, and number"
        />
      </div>

      <button type="submit">Submit</button>
    </form>
  );
}
```

## Custom Validation

### State-based Validation

```jsx
import { useState } from "react";

function StateValidationForm() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = (name, value) => {
    switch (name) {
      case "email":
        if (!value) return "Email is required";
        if (!/\S+@\S+\.\S+/.test(value)) return "Email is invalid";
        return "";

      case "password":
        if (!value) return "Password is required";
        if (value.length < 8) return "Password must be at least 8 characters";
        if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) {
          return "Password must contain uppercase, lowercase, and number";
        }
        return "";

      case "confirmPassword":
        if (!value) return "Please confirm your password";
        if (value !== formData.password) return "Passwords do not match";
        return "";

      default:
        return "";
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (touched[name]) {
      const error = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));

    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};
    Object.keys(formData).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    setErrors(newErrors);
    setTouched(
      Object.keys(formData).reduce((acc, key) => ({ ...acc, [key]: true }), {})
    );

    if (Object.keys(newErrors).length === 0) {
      console.log("Form submitted:", formData);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          onBlur={handleBlur}
          className={touched.email && errors.email ? "error" : ""}
        />
        {touched.email && errors.email && (
          <span className="error-message">{errors.email}</span>
        )}
      </div>

      <div>
        <label htmlFor="password">Password:</label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          onBlur={handleBlur}
          className={touched.password && errors.password ? "error" : ""}
        />
        {touched.password && errors.password && (
          <span className="error-message">{errors.password}</span>
        )}
      </div>

      <div>
        <label htmlFor="confirmPassword">Confirm Password:</label>
        <input
          type="password"
          id="confirmPassword"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          className={
            touched.confirmPassword && errors.confirmPassword ? "error" : ""
          }
        />
        {touched.confirmPassword && errors.confirmPassword && (
          <span className="error-message">{errors.confirmPassword}</span>
        )}
      </div>

      <button type="submit">Submit</button>
    </form>
  );
}
```

## Form Validation Libraries

### React Hook Form

```jsx
import { useForm } from "react-hook-form";

function ReactHookFormExample() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    reset,
  } = useForm({
    mode: "onBlur",
  });

  const password = watch("password");

  const onSubmit = async (data) => {
    try {
      console.log("Form submitted:", data);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      reset();
    } catch (error) {
      console.error("Submission error:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /\S+@\S+\.\S+/,
              message: "Please enter a valid email",
            },
          })}
        />
        {errors.email && (
          <span className="error-message">{errors.email.message}</span>
        )}
      </div>

      <div>
        <label htmlFor="password">Password:</label>
        <input
          type="password"
          id="password"
          {...register("password", {
            required: "Password is required",
            minLength: {
              value: 8,
              message: "Password must be at least 8 characters",
            },
            pattern: {
              value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
              message: "Password must contain uppercase, lowercase, and number",
            },
          })}
        />
        {errors.password && (
          <span className="error-message">{errors.password.message}</span>
        )}
      </div>

      <div>
        <label htmlFor="confirmPassword">Confirm Password:</label>
        <input
          type="password"
          id="confirmPassword"
          {...register("confirmPassword", {
            required: "Please confirm your password",
            validate: (value) => value === password || "Passwords do not match",
          })}
        />
        {errors.confirmPassword && (
          <span className="error-message">
            {errors.confirmPassword.message}
          </span>
        )}
      </div>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
}
```

### Formik with Yup

```jsx
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

const validationSchema = Yup.object({
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain uppercase, lowercase, and number"
    )
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Please confirm your password"),
});

function FormikExample() {
  const initialValues = {
    email: "",
    password: "",
    confirmPassword: "",
  };

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      console.log("Form submitted:", values);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      resetForm();
    } catch (error) {
      console.error("Submission error:", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({ isSubmitting, errors, touched }) => (
        <Form>
          <div>
            <label htmlFor="email">Email:</label>
            <Field
              type="email"
              id="email"
              name="email"
              className={touched.email && errors.email ? "error" : ""}
            />
            <ErrorMessage
              name="email"
              component="span"
              className="error-message"
            />
          </div>

          <div>
            <label htmlFor="password">Password:</label>
            <Field
              type="password"
              id="password"
              name="password"
              className={touched.password && errors.password ? "error" : ""}
            />
            <ErrorMessage
              name="password"
              component="span"
              className="error-message"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword">Confirm Password:</label>
            <Field
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              className={
                touched.confirmPassword && errors.confirmPassword ? "error" : ""
              }
            />
            <ErrorMessage
              name="confirmPassword"
              component="span"
              className="error-message"
            />
          </div>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </Form>
      )}
    </Formik>
  );
}
```

## Real-time Validation

### Debounced Validation

```jsx
import { useState, useEffect, useCallback } from "react";

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

function RealTimeValidationForm() {
  const [formData, setFormData] = useState({
    email: "",
    username: "",
  });
  const [errors, setErrors] = useState({});
  const [isValidating, setIsValidating] = useState({});

  const debouncedEmail = useDebounce(formData.email, 500);
  const debouncedUsername = useDebounce(formData.username, 300);

  const validateEmail = useCallback(async (email) => {
    if (!email) return "Email is required";
    if (!/\S+@\S+\.\S+/.test(email)) return "Email is invalid";

    setIsValidating((prev) => ({ ...prev, email: true }));
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      if (email === "test@example.com") {
        return "Email already exists";
      }
    } finally {
      setIsValidating((prev) => ({ ...prev, email: false }));
    }

    return "";
  }, []);

  const validateUsername = useCallback(async (username) => {
    if (!username) return "Username is required";
    if (username.length < 3) return "Username must be at least 3 characters";
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return "Username can only contain letters, numbers, and underscores";
    }

    setIsValidating((prev) => ({ ...prev, username: true }));
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      if (username === "admin") {
        return "Username already exists";
      }
    } finally {
      setIsValidating((prev) => ({ ...prev, username: false }));
    }

    return "";
  }, []);

  useEffect(() => {
    if (debouncedEmail) {
      validateEmail(debouncedEmail).then((error) => {
        setErrors((prev) => ({ ...prev, email: error }));
      });
    }
  }, [debouncedEmail, validateEmail]);

  useEffect(() => {
    if (debouncedUsername) {
      validateUsername(debouncedUsername).then((error) => {
        setErrors((prev) => ({ ...prev, username: error }));
      });
    }
  }, [debouncedUsername, validateUsername]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Object.keys(errors).length === 0) {
      console.log("Form submitted:", formData);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className={errors.email ? "error" : ""}
        />
        {isValidating.email && <span>Validating...</span>}
        {errors.email && <span className="error-message">{errors.email}</span>}
      </div>

      <div>
        <label htmlFor="username">Username:</label>
        <input
          type="text"
          id="username"
          name="username"
          value={formData.username}
          onChange={handleChange}
          className={errors.username ? "error" : ""}
        />
        {isValidating.username && <span>Validating...</span>}
        {errors.username && (
          <span className="error-message">{errors.username}</span>
        )}
      </div>

      <button
        type="submit"
        disabled={Object.keys(errors).some((key) => errors[key])}
      >
        Submit
      </button>
    </form>
  );
}
```

## Server-side Validation

### API Integration

```jsx
import { useState } from "react";

function ServerValidationForm() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.errors) {
          setErrors(data.errors);
        } else {
          setErrors({ general: data.message || "Registration failed" });
        }
      } else {
        console.log("Registration successful:", data);
      }
    } catch (error) {
      setErrors({ general: "Network error. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {errors.general && (
        <div className="error-message general">{errors.general}</div>
      )}

      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className={errors.email ? "error" : ""}
        />
        {errors.email && <span className="error-message">{errors.email}</span>}
      </div>

      <div>
        <label htmlFor="password">Password:</label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          className={errors.password ? "error" : ""}
        />
        {errors.password && (
          <span className="error-message">{errors.password}</span>
        )}
      </div>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Registering..." : "Register"}
      </button>
    </form>
  );
}
```

## Best Practices

### 1. Accessibility

```jsx
// ✅ Good: Proper ARIA labels and error associations
function AccessibleForm() {
  const [errors, setErrors] = useState({});

  return (
    <form>
      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          aria-describedby="email-error"
          aria-invalid={!!errors.email}
        />
        {errors.email && (
          <span id="email-error" role="alert" className="error-message">
            {errors.email}
          </span>
        )}
      </div>
    </form>
  );
}
```

### 2. Performance

```jsx
// ✅ Good: Debounced validation
const debouncedValidation = useCallback(
  debounce((value, validateFn) => {
    const error = validateFn(value);
    setErrors((prev) => ({ ...prev, [fieldName]: error }));
  }, 300),
  []
);

// ✅ Good: Memoized validation functions
const validationRules = useMemo(
  () => ({
    email: (value) => {
      if (!value) return "Email is required";
      if (!/\S+@\S+\.\S+/.test(value)) return "Email is invalid";
      return "";
    },
    password: (value) => {
      if (!value) return "Password is required";
      if (value.length < 8) return "Password must be at least 8 characters";
      return "";
    },
  }),
  []
);
```

## Real-world Examples

### Registration Form

```jsx
import { useState } from "react";
import { useForm } from "react-hook-form";

function RegistrationForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
  } = useForm({
    mode: "onBlur",
  });

  const password = watch("password");

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setServerErrors({});

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.errors) {
          setServerErrors(result.errors);
        } else {
          setServerErrors({ general: result.message });
        }
      } else {
        console.log("Registration successful");
        reset();
      }
    } catch (error) {
      setServerErrors({ general: "Network error. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {serverErrors.general && (
        <div className="error-message general">{serverErrors.general}</div>
      )}

      <div>
        <label htmlFor="firstName">First Name:</label>
        <input
          type="text"
          id="firstName"
          {...register("firstName", {
            required: "First name is required",
            minLength: {
              value: 2,
              message: "First name must be at least 2 characters",
            },
          })}
        />
        {errors.firstName && (
          <span className="error-message">{errors.firstName.message}</span>
        )}
        {serverErrors.firstName && (
          <span className="error-message">{serverErrors.firstName}</span>
        )}
      </div>

      <div>
        <label htmlFor="lastName">Last Name:</label>
        <input
          type="text"
          id="lastName"
          {...register("lastName", {
            required: "Last name is required",
            minLength: {
              value: 2,
              message: "Last name must be at least 2 characters",
            },
          })}
        />
        {errors.lastName && (
          <span className="error-message">{errors.lastName.message}</span>
        )}
        {serverErrors.lastName && (
          <span className="error-message">{serverErrors.lastName}</span>
        )}
      </div>

      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /\S+@\S+\.\S+/,
              message: "Please enter a valid email",
            },
          })}
        />
        {errors.email && (
          <span className="error-message">{errors.email.message}</span>
        )}
        {serverErrors.email && (
          <span className="error-message">{serverErrors.email}</span>
        )}
      </div>

      <div>
        <label htmlFor="password">Password:</label>
        <input
          type="password"
          id="password"
          {...register("password", {
            required: "Password is required",
            minLength: {
              value: 8,
              message: "Password must be at least 8 characters",
            },
            pattern: {
              value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
              message: "Password must contain uppercase, lowercase, and number",
            },
          })}
        />
        {errors.password && (
          <span className="error-message">{errors.password.message}</span>
        )}
        {serverErrors.password && (
          <span className="error-message">{serverErrors.password}</span>
        )}
      </div>

      <div>
        <label htmlFor="confirmPassword">Confirm Password:</label>
        <input
          type="password"
          id="confirmPassword"
          {...register("confirmPassword", {
            required: "Please confirm your password",
            validate: (value) => value === password || "Passwords do not match",
          })}
        />
        {errors.confirmPassword && (
          <span className="error-message">
            {errors.confirmPassword.message}
          </span>
        )}
      </div>

      <div>
        <label>
          <input
            type="checkbox"
            {...register("terms", {
              required: "You must accept the terms and conditions",
            })}
          />
          I accept the terms and conditions
        </label>
        {errors.terms && (
          <span className="error-message">{errors.terms.message}</span>
        )}
      </div>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Creating Account..." : "Create Account"}
      </button>
    </form>
  );
}
```

## Exercises

### Exercise 1: Basic Form Validation

Create a simple contact form with client-side validation for name, email, and message fields.

```jsx
// Your solution here
```

### Exercise 2: Password Strength Indicator

Build a password input with real-time strength validation and visual indicator.

```jsx
// Your solution here
```

### Exercise 3: Multi-step Form

Create a multi-step registration form with validation at each step.

```jsx
// Your solution here
```

### Exercise 4: File Upload Validation

Implement a file upload form with validation for file type, size, and dimensions.

```jsx
// Your solution here
```

### Exercise 5: Dynamic Form Validation

Build a form where validation rules change based on user selections.

```jsx
// Your solution here
```

---

This module covers essential form validation techniques in React. Understanding these patterns will help you create robust, user-friendly forms that provide excellent user experience while ensuring data integrity. Remember to always validate on both client and server sides for security and reliability.
