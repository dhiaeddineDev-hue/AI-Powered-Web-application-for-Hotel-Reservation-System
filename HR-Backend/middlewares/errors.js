const notFound = (req, res, next) => {
  const errorNotFound = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(errorNotFound);
};
const errorsHandling = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({ message: err.message });
};
module.exports = { notFound, errorsHandling };
