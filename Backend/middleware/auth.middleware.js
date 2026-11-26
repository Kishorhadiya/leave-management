import jwt from "jsonwebtoken";
const authMid = async (req, res, next) => {
  try {
    const authheader = req.headers.authorization;

    if (!authheader || !authheader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Token Required",
      });
    }

    const token = authheader.split(" ")[1];

    const decode = jwt.verify(token, process.env.SECRET_KEY_1);

    req.user = decode;
    req.userId = decode.userid;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or Expired Token",
    });
  }
};

export default authMid;
