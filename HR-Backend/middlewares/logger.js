const logger = (req, res, next) => {
  res.on("finish", () => {
    const statusColor =
      res.statusCode >= 500
        ? "\x1b[31m"
        : res.statusCode >= 400
          ? "\x1b[33m"
          : "\x1b[32m";
    console.log(
      `${req.method} ${req.protocol}://${req.get("host")}${req.originalUrl}  ${statusColor}${res.statusCode} ${res.statusMessage || ""}\x1b[0m`,
    );
  });
  next();
};
module.exports = logger;
