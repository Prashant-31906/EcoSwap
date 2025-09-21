const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
  try {
    const token = req.cookies.token;
    console.log("MIDDLEWARE: Token mila?", token); // Check karo token aa raha hai ya nahi

    if (!token) return res.redirect("/login");

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("MIDDLEWARE: Token decode hua?", decoded); // Check karo id aayi ya nahi
    
    req.user = decoded;
    next();
  } catch (err) {
    console.error("MIDDLEWARE ERROR:", err.message); // Error ko print karo
    return res.redirect("/login");
  }
}

module.exports = requireAuth;
