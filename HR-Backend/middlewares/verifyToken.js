const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  const accessToken = req.cookies?.accessToken;
  if (!accessToken)
    return res.status(401).json({ message: "No token provided" });
  try {
    const decoded = jwt.verify(accessToken, process.env.JWT_ACCESS_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    console.error("Token verification failed:", error.name);
    if (error.name === "TokenExpiredError")
      return res.status(401).json({ message: "Token expired" });
    return res.status(401).json({ message: "Invalid token" });
  }
};
const verifyTokenAndAuthorization = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.params.userId === req.user.id || req.user.type === "admin")
      return next();
    return res
      .status(403)
      .json({ message: "You are not authorized to perform this action" });
  });
};
const verifyTokenAndAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.type === "admin") return next();
    return res
      .status(403)
      .json({ message: "You are not authorized to perform this action" });
  });
};

const verifyTokenAndOwner = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.type === "owner") return next();
    return res
      .status(403)
      .json({ message: "You are not authorized to perform this action" });
  });
};
const verifyTokenAndRole =
  (...roles) =>
  (req, res, next) => {
    verifyToken(req, res, () => {
      if (req.params.userId === req.user.id || roles.includes(req.user.type))
        return next();
      return res
        .status(403)
        .json({ message: "You are not authorized to perform this action" });
    });
  };
const verifyPreAuthToken = (req, res, next) => {
  const preAuthToken = req.cookies?.preAuthToken;
  if (!preAuthToken)
    return res.status(401).json({ message: "No preAth token provided" });
  try {
    const decoded = jwt.verify(preAuthToken, process.env.JWT_PREAUTH_SECRET);
    req.user = decoded;
    if (req.user.type !== "preauth")
      return res.status(401).json({ message: "Invalid preAuth token" });
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ message: "Invalid or expired pre-auth token" });
  }
};
module.exports = {
  verifyToken,
  verifyTokenAndAuthorization,
  verifyTokenAndAdmin,
  verifyTokenAndOwner,
  verifyTokenAndRole,
  verifyPreAuthToken,
};
