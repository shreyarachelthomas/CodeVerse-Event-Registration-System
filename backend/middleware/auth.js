import jwt from "jsonwebtoken";


/* =========================
   VERIFY USER JWT
========================= */

export function requireAuth(
  req,
  res,
  next
) {

  const authorization =
    req.headers.authorization;


  /* Check Bearer token */

  if (
    !authorization ||
    !authorization.startsWith(
      "Bearer "
    )
  ) {

    return res.status(401).json({
      message:
        "Authentication required."
    });

  }


  const token =
    authorization.split(" ")[1];


  if (!token) {

    return res.status(401).json({
      message:
        "Authentication token is missing."
    });

  }


  try {

    /* Verify JWT */

    const decoded =
      jwt.verify(
        token,
        process.env.JWT_SECRET
      );


    /* Store decoded user */

    req.user = decoded;


    next();

  } catch (error) {

    console.error(
      "JWT ERROR:",
      error.message
    );


    return res.status(401).json({
      message:
        "Invalid or expired login."
    });

  }

}


/* =========================
   VERIFY ADMIN
========================= */

export function requireAdmin(
  req,
  res,
  next
) {

  if (
    req.user?.role !==
    "admin"
  ) {

    return res.status(403).json({
      message:
        "Admin access required."
    });

  }


  next();

}