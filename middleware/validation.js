const jwt = require("jsonwebtoken");

exports.requireAuth = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res
      .status(400)
      .json({ message: "Login or sign up to make this request" });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decodedToken) => {
    if (err) {
      return res
        .status(400)
        .json({ message: "Login or sign up to make this request" });
    }
    req.user = decodedToken;
    next();
  });
};
