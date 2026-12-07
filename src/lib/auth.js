import jwt from "jsonwebtoken";

const JWT_EXPIRES_IN = "7d";

// Read JWT_SECRET at runtime so missing config gives a clear error
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Please define the JWT_SECRET environment variable.");
  }
  return secret;
}

// Create a signed JWT token for a logged-in user
export function signToken(payload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: JWT_EXPIRES_IN });
}

// Extract and verify the JWT token from the Authorization header or cookies
export function getUserFromRequest(request) {
  try {
    const authHeader = request.headers.get("authorization");
    let token = null;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    } else {
      token = request.cookies.get("token")?.value || null;
    }

    if (!token) {
      return null;
    }

    return jwt.verify(token, getJwtSecret());
  } catch (error) {
    // Invalid or expired token
    return null;
  }
}
