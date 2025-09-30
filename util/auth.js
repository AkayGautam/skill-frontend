import jwt from 'jsonwebtoken';
const JWT_SECRET = process.env.JWT_SECRET

// console.log("JWT", JWT_SECRET)

export function verifyToken(token) {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return payload;
  } catch (err) {
    return null;
  }
}
   
export function requireAuthServerSide(handler) {
  return async (ctx) => {
    const { req } = ctx;
    const token = req.cookies?.token || null;

    const user = verifyToken(token);
    if (!user) {
      return {
        redirect: {
          destination: '/login',
          permanent: false,
        },
      };
    }
    req.user = user;

    if (typeof handler === 'function') {
      return await handler(ctx);
    }
    return { props: {} };
  };
}
