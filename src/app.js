require("dotenv").config();
const express = require("express");
const path = require("path");
const connectDB = require("./config/database");
const apiRoutes = require("./routes/api");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", apiRoutes);

app.get("/", (req, res) => {
  res.render("calculator", {
    title: "Rental Yield Calculator",
  });
});

app.get("/admin", (req, res) => {
  res.render("admin", {
    title: "Admin Dashboard - Emerald Stay",
  });
});

app.use(notFoundHandler);

app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
