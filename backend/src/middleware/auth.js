import jwt from "jsonwebtoken";

export function auth(req, res, next) {
  const header =
    req.headers.authorization || "";

  const token =
    header.startsWith("Bearer ")
      ? header.slice(7)
      : null;

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized"
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (
      !decoded.companyId ||
      !decoded.role
    ) {
      return res.status(401).json({
        message: "Invalid authentication token"
      });
    }

    req.user = {
      companyId: decoded.companyId,
      userId: decoded.userId || null,
      email: decoded.email || null,
      role: decoded.role
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
}

export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized"
      });
    }

    const role =
      req.user.role;

    /*
      Owner always has full access.
    */
    if (role === "owner") {
      return next();
    }

    if (roles.includes(role)) {
      return next();
    }

    return res.status(403).json({
      message:
        "You do not have permission to perform this action"
    });
  };
}