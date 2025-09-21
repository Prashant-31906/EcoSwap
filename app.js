require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const cookieParser = require("cookie-parser");
const path = require("path");
const jwt = require("jsonwebtoken"); // jwt ko top pe import karlo

// Route imports
const authRoutes = require("./routes/auth");
const pageRoutes = require("./routes/pages"); // Nayi pages file import karo

// Auth middleware
const requireAuth = require("./middleware/authMiddleware");

connectDB();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));
app.set("view engine", "ejs");

// GLOBAL MIDDLEWARE TO PASS USER TO ALL VIEWS (Aapka code aacha hai, aese hi rakho)
app.use((req, res, next) => {
  try {
    const token = req.cookies.token;
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // Ab hum sirf user ID ke bajaye poora user object bhej sakte hain (optional but better)
      // For now, let's keep it simple
      res.locals.user = decoded;
    } else {
      res.locals.user = null;
    }
  } catch (err) {
    res.locals.user = null;
  }
  next();
});

// ----------------- PUBLIC ROUTES -----------------
// Ye routes login ke bina bhi chalenge

// Homepage
app.get("/", (req, res) => res.render("index"));

// About Us Page
app.get("/about", (req, res) => {
    res.render("about"); // views/about.ejs file banani hogi
});

// Auth routes (login/register/forgot)
app.use("/", authRoutes);

// ----------------- PROTECTED ROUTES -----------------
// Yahan se neeche ke saare routes sirf login ke baad chalenge
// Humne poore pageRoutes router par middleware laga diya hai
app.use("/", requireAuth, pageRoutes);


// ---------------------------------------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));