import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import pool from "./db.js";
import {
  requireAuth,
  requireAdmin
} from "./middleware/auth.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

const events = [
  "Web Development",
  "Artificial Intelligence",
  "Cloud Computing",
  "Hackathon"
];


/* =========================
   MIDDLEWARE
========================= */

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174"
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests without an Origin header,
      // such as local server-to-server requests.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error(`CORS blocked for origin: ${origin}`)
      );
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

app.use(express.json());


/* =========================
   JWT TOKEN FUNCTION
========================= */

function tokenFor(user) {

  if (!process.env.JWT_SECRET) {
    throw new Error(
      "JWT_SECRET is missing. Check backend/.env"
    );
  }

  return jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    },

    process.env.JWT_SECRET,

    {
      expiresIn: "2h"
    }
  );
}


/* =========================
   TEST API
========================= */

app.get("/", (req, res) => {

  res.json({
    message: "CodeVerse API is running."
  });

});


/* =========================
   SIGNUP
========================= */

app.post(
  "/api/auth/signup",
  async (req, res) => {

    try {

      const {
        name,
        email,
        password
      } = req.body;


      /* Required fields */

      if (
        !name?.trim() ||
        !email?.trim() ||
        !password
      ) {

        return res.status(400).json({
          message:
            "Name, email and password are required."
        });

      }


      /* Name */

      if (name.trim().length < 2) {

        return res.status(400).json({
          message:
            "Name must contain at least 2 characters."
        });

      }


      /* Password */

      if (password.length < 6) {

        return res.status(400).json({
          message:
            "Password must contain at least 6 characters."
        });

      }


      const cleanName =
        name.trim();

      const cleanEmail =
        email.trim().toLowerCase();


      /* Check email */

      const [oldUsers] =
        await pool.execute(
          `SELECT id
           FROM users
           WHERE email = ?
           LIMIT 1`,
          [cleanEmail]
        );


      if (oldUsers.length > 0) {

        return res.status(409).json({
          message:
            "An account with this email already exists."
        });

      }


      /* Hash password */

      const passwordHash =
        await bcrypt.hash(
          password,
          12
        );


      /* Insert user */

      const [result] =
        await pool.execute(
          `INSERT INTO users
          (
            name,
            email,
            password_hash,
            role
          )
          VALUES
          (
            ?,
            ?,
            ?,
            'participant'
          )`,
          [
            cleanName,
            cleanEmail,
            passwordHash
          ]
        );


      /* User object */

      const user = {

        id: result.insertId,

        name: cleanName,

        email: cleanEmail,

        role: "participant"

      };


      /* JWT */

      const token =
        tokenFor(user);


      console.log(
        "New participant:",
        cleanEmail
      );


      return res.status(201).json({

        message:
          "Account created successfully.",

        token,

        user

      });

    } catch (error) {

      console.error(
        "SIGNUP ERROR:",
        error
      );

      return res.status(500).json({

        message:
          "Unable to create account."

      });

    }

  }
);


/* =========================
   LOGIN
========================= */

app.post(
  "/api/auth/login",
  async (req, res) => {

    try {

      const {
        email,
        password
      } = req.body;


      /* Required fields */

      if (!email || !password) {

        return res.status(400).json({
          message:
            "Email and password are required."
        });

      }


      const cleanEmail =
        email.trim().toLowerCase();


      /* Find user */

      const [users] =
        await pool.execute(
          `SELECT
            id,
            name,
            email,
            password_hash,
            role
           FROM users
           WHERE email = ?
           LIMIT 1`,
          [cleanEmail]
        );


      /* User doesn't exist */

      if (users.length === 0) {

        return res.status(401).json({
          message:
            "Invalid email or password."
        });

      }


      const databaseUser =
        users[0];


      /* Compare password */

      const passwordMatch =
        await bcrypt.compare(
          password,
          databaseUser.password_hash
        );


      if (!passwordMatch) {

        return res.status(401).json({
          message:
            "Invalid email or password."
        });

      }


      /* Safe user object */

      const user = {

        id: databaseUser.id,

        name: databaseUser.name,

        email: databaseUser.email,

        role: databaseUser.role

      };


      /* Generate JWT */

      const token =
        tokenFor(user);


      console.log(
        "Login successful:",
        user.email,
        user.role
      );


      return res.json({

        message:
          "Login successful.",

        token,

        user

      });

    } catch (error) {

      console.error(
        "LOGIN ERROR:",
        error
      );

      return res.status(500).json({

        message:
          "Login failed."

      });

    }

  }
);


/* =========================
   CURRENT USER
========================= */

app.get(
  "/api/auth/me",
  requireAuth,
  async (req, res) => {

    try {

      const [users] =
        await pool.execute(
          `SELECT
            id,
            name,
            email,
            role
           FROM users
           WHERE id = ?
           LIMIT 1`,
          [req.user.id]
        );


      if (users.length === 0) {

        return res.status(404).json({
          message:
            "User not found."
        });

      }


      res.json({
        user: users[0]
      });

    } catch (error) {

      console.error(
        "ME ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Unable to retrieve user."
      });

    }

  }
);


/* =========================
   EVENT REGISTRATION
========================= */

app.post(
  "/api/registrations",
  requireAuth,
  async (req, res) => {

    try {

      if (
        req.user.role !==
        "participant"
      ) {

        return res.status(403).json({
          message:
            "Only participants can register for events."
        });

      }


      const {
        name,
        email,
        phone,
        event
      } = req.body;


      if (
        !name?.trim() ||
        !email?.trim() ||
        !phone?.trim() ||
        !event?.trim()
      ) {

        return res.status(400).json({
          message:
            "All registration fields are required."
        });

      }


      const cleanName =
        name.trim();

      const cleanEmail =
        email.trim().toLowerCase();

      const cleanPhone =
        phone.trim();

      const cleanEvent =
        event.trim();


      /* Phone validation */

    if (!/^[6-9][0-9]{9}$/.test(cleanPhone)) {
  return res.status(400).json({
    message:
      "Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.",
  });
}

      /* Email validation */

      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          cleanEmail
        )
      ) {

        return res.status(400).json({
          message:
            "Please enter a valid email address."
        });

      }


      /* Event validation */

      if (
        !events.includes(
          cleanEvent
        )
      ) {

        return res.status(400).json({
          message:
            "Please select a valid event."
        });

      }


      /* User email check */

      if (
        cleanEmail !==
        req.user.email.toLowerCase()
      ) {

        return res.status(400).json({
          message:
            "Use the email address associated with your participant account."
        });

      }


      /* Duplicate check */

      const [duplicates] =
        await pool.execute(
          `SELECT id
           FROM registrations
           WHERE
             (email = ? OR phone = ?)
             AND event = ?
           LIMIT 1`,
          [
            cleanEmail,
            cleanPhone,
            cleanEvent
          ]
        );


      if (duplicates.length > 0) {

        return res.status(409).json({
          message:
            "You have already registered for this event."
        });

      }


      /* Insert */

      const [result] =
        await pool.execute(
          `INSERT INTO registrations
          (
            user_id,
            name,
            email,
            phone,
            event
          )
          VALUES (?, ?, ?, ?, ?)`,
          [
            req.user.id,
            cleanName,
            cleanEmail,
            cleanPhone,
            cleanEvent
          ]
        );


      res.status(201).json({

        message:
          "Registration successful.",

        registrationId:
          result.insertId

      });

    } catch (error) {

      console.error(
        "REGISTRATION ERROR:",
        error
      );


      if (
        error.code ===
        "ER_DUP_ENTRY"
      ) {

        return res.status(409).json({
          message:
            "You have already registered for this event."
        });

      }


      res.status(500).json({
        message:
          "Registration failed."
      });

    }

  }
);


/* =========================
   MY REGISTRATIONS
========================= */

app.get(
  "/api/registrations/mine",
  requireAuth,
  async (req, res) => {

    try {

      const [registrations] =
        await pool.execute(
          `SELECT
            id,
            name,
            email,
            phone,
            event,
            created_at
           FROM registrations
           WHERE user_id = ?
           ORDER BY created_at DESC`,
          [req.user.id]
        );


      res.json({
        registrations
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        message:
          "Unable to load registrations."
      });

    }

  }
);


/* =========================
   ADMIN REGISTRATIONS
========================= */

app.get(
  "/api/admin/registrations",
  requireAuth,
  requireAdmin,
  async (req, res) => {

    try {

      const [registrations] =
        await pool.execute(
          `SELECT
            r.id,
            r.name,
            r.email,
            r.phone,
            r.event,
            r.created_at,
            u.name AS account_name
           FROM registrations r
           INNER JOIN users u
           ON u.id = r.user_id
           ORDER BY r.created_at DESC`
        );


      res.json({
        registrations
      });

    } catch (error) {

      console.error(
        "ADMIN ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Unable to load registrations."
      });

    }

  }
);


/* =========================
   CREATE ADMIN
========================= */

async function ensureAdmin() {

  try {

    const email =
      process.env.ADMIN_EMAIL;

    const password =
      process.env.ADMIN_PASSWORD;

    const name =
      process.env.ADMIN_NAME ||
      "CodeVerse Admin";


    if (!email || !password) {

      console.log(
        "Admin credentials not configured."
      );

      return;

    }


    const cleanEmail =
      email.trim().toLowerCase();


    const [users] =
      await pool.execute(
        `SELECT id
         FROM users
         WHERE email = ?
         LIMIT 1`,
        [cleanEmail]
      );


    if (users.length === 0) {

      const passwordHash =
        await bcrypt.hash(
          password,
          12
        );


      await pool.execute(
        `INSERT INTO users
        (
          name,
          email,
          password_hash,
          role
        )
        VALUES
        (?, ?, ?, 'admin')`,
        [
          name,
          cleanEmail,
          passwordHash
        ]
      );


      console.log(
        "Admin account created."
      );

    } else {

      console.log(
        "Admin account already exists."
      );

    }

  } catch (error) {

    console.error(
      "ADMIN SETUP ERROR:",
      error
    );

  }

}


/* =========================
   START SERVER
========================= */

app.listen(
  PORT,
  async () => {

    console.log(
      `CodeVerse API: http://localhost:${PORT}`
    );

    await ensureAdmin();

  }
);