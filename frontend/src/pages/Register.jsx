import React, { useState } from "react";
import axios from "axios";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    event: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Name: allow only letters and spaces
    if (name === "name") {
      const onlyLetters = value.replace(/[^A-Za-z ]/g, "");

      setForm({
        ...form,
        name: onlyLetters,
      });

      return;
    }

    // Phone: allow only numbers, maximum 10 digits
    if (name === "phone") {
      const onlyNumbers = value.replace(/\D/g, "");

      if (onlyNumbers.length <= 10) {
        setForm({
          ...form,
          phone: onlyNumbers,
        });
      }

      return;
    }

    setForm({
      ...form,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    // Name validation
    if (form.name.trim().length < 3) {
      setMessage("Name must contain at least 3 characters.");
      setMessageType("error");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email.trim())) {
      setMessage("Please enter a valid email address.");
      setMessageType("error");
      return;
    }

    // Phone validation
    const phoneRegex = /^[0-9]{10}$/;

    if (!phoneRegex.test(form.phone)) {
      setMessage("Phone number must contain exactly 10 digits.");
      setMessageType("error");
      return;
    }

    // Event validation
    if (!form.event) {
      setMessage("Please select an event.");
      setMessageType("error");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:5000/register",
        {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone,
          event: form.event,
        }
      );

      // Success
      setMessage(response.data.message || "Registration Successful!");
      setMessageType("success");

      // Clear form
      setForm({
        name: "",
        email: "",
        phone: "",
        event: "",
      });
    } catch (error) {
      console.error("Registration error:", error);

      // Backend returned an error response
      if (error.response) {
        setMessage(
          error.response.data?.message || "Registration Failed."
        );
      }
      // Request was sent but no response received
      else if (error.request) {
        setMessage(
          "Backend server is not responding. Please make sure the Express server is running."
        );
      }
      // Something went wrong before sending the request
      else {
        setMessage("Registration Failed.");
      }

      setMessageType("error");
    }
  };

  return (
    <div className="register">
      <h1>Event Registration</h1>

      {message && (
        <p
          style={{
            color:
              messageType === "success"
                ? "#4CAF50"
                : "#ff4d4d",
            fontWeight: "600",
            marginBottom: "20px",
            fontSize: "18px",
          }}
        >
          {message}
        </p>
      )}

      <form
        className="register-form"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          name="name"
          placeholder="Enter your name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          type="tel"
          name="phone"
          placeholder="Enter your phone number"
          value={form.phone}
          onChange={handleChange}
          maxLength={10}
          required
        />

        <select
          name="event"
          value={form.event}
          onChange={handleChange}
          required
        >
          <option value="">Select an Event</option>
          <option value="Web Development">
            Web Development
          </option>
          <option value="Artificial Intelligence">
            Artificial Intelligence
          </option>
          <option value="Cloud Computing">
            Cloud Computing
          </option>
          <option value="Hackathon">
            Hackathon
          </option>
        </select>

        <button type="submit">
          Register
        </button>
      </form>
    </div>
  );
}

export default Register;