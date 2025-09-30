// lib/auth.js
import jwt from "jsonwebtoken";

export function requireAuthServerSide(handler, allowedRoles = []) {
  return async (ctx) => {
    try {
      const { req } = ctx;
      const token = req.cookies?.auth;

      if (!token) {
        return {
          redirect: { destination: "/login", permanent: false },
        };
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (allowedRoles.length > 0 && !allowedRoles.includes(decoded.role)) {
        return {
          redirect: { destination: "/login", permanent: false },
        };
      }
      req.userId = decoded.id;
      req.userRole = decoded.role;

      return handler(ctx);
    } catch (err) {
      console.error("Auth error:", err);
      return {
        redirect: { destination: "/login", permanent: false },
      };
    }
  };
}
