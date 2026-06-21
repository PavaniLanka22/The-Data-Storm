require("dotenv").config();

const upload = require("./middleware/upload");
const cloudinary = require("./config/cloudinary");

const streamifier = require("streamifier");

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const User = require("./models/User");
const Post = require("./models/Post");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Logger Middleware
app.use((req, res, next) => {
  const time = new Date().toLocaleTimeString();
  console.log(`[${req.method}] ${req.url} - ${time}`);
  next();
});

// Debug Information
console.log("Node Version:", process.version);
console.log("Mongo URI Loaded:", process.env.MONGO_URI ? "YES" : "NO");

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:");
    console.error(error);
  });

// Home Route
app.get("/", (req, res) => {
  res.send("Welcome to The Data Storm API");
});

// Health Check Route
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Server Running Successfully"
  });
});

// CREATE USER
app.post(
  "/posts",
  upload.single("thumbnail"),
  async (req, res) => {
    try {
      const {
        title,
        content,
        authorId
      } = req.body;

      let imageUrl = "";

      if (req.file) {
        const uploadResult =
          await new Promise(
            (resolve, reject) => {
              const stream =
                cloudinary.uploader.upload_stream(
                  {
                    folder:
                      "cine-stream-reviews"
                  },
                  (error, result) => {
                    if (error)
                      reject(error);

                    resolve(result);
                  }
                );

              streamifier
                .createReadStream(
                  req.file.buffer
                )
                .pipe(stream);
            }
          );

        imageUrl =
          uploadResult.secure_url;
      }

      const post =
        await Post.create({
          title,
          content,
          authorId,
          imageUrl
        });

      res.status(201).json({
        success: true,
        message:
          "Post Created Successfully",
        data: post
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
);

// GET ALL USERS
app.get("/users", async (req, res) => {
  try {
    const users = await User.find();

    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// CREATE POST
app.post("/posts", async (req, res) => {
  try {
    const post = await Post.create(req.body);

    res.status(201).json({
      success: true,
      message: "Post Created Successfully",
      data: post
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET ALL POSTS WITH POPULATE
app.get("/posts", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("authorId")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: posts.length,
      data: posts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET SINGLE POST
app.get("/posts/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("authorId");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post Not Found"
      });
    }

    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// UPDATE POST
app.put("/posts/:id", async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post Not Found"
      });
    }

    res.json({
      success: true,
      message: "Post Updated Successfully",
      data: post
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE POST
app.delete("/posts/:id", async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(
      req.params.id
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post Not Found"
      });
    }

    res.json({
      success: true,
      message: "Post Deleted Successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// TOP 3 RECENT POSTS
app.get("/posts/recent/top3", async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .limit(3)
      .populate("authorId");

    res.json({
      success: true,
      count: posts.length,
      data: posts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});