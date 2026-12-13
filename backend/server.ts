//Backend server for Thrift Happens online shop
//Import
import express, { type Express } from "express";
import mongoose from "mongoose";
import cors from "cors";
import "dotenv/config";
import ClothesItem from "./models/clothesItem";
import User from "./models/user";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { authenticateUser, requireAdmin } from "./middleware/authMiddleware";

//Constants Variable
const server: Express = express();
const port: Number = 3000;
const { MONGO_URI, JWT_SECRET } = process.env;

//Middleware
server.use(express.urlencoded({ extended: true }));
server.use(express.json());
server.use(cors());

//Connect to DB and start the server

if (!MONGO_URI || !JWT_SECRET) {
  throw new Error("Mongo URI is not found in .env file");
}
mongoose
  .connect(MONGO_URI)
  .then(() =>
    server.listen(port, () => {
      console.log(
        `Connected to DB\nServer is listening closely on port ${port}`,
      );
    }),
  )
  .catch((error) => console.log(error));

//Routes
//Root Route
server.get("/", (request, response) => {
  response.send("Server is Live");
});

//GET data apli route
server.get("/data", async (request, response) => {
  try {
    const data = await ClothesItem.find();
    response.status(200).send(data);
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});

//POST route to add a clothing item to the DB
server.post(
  "/data",
  authenticateUser,
  requireAdmin,
  async (request, response) => {
    const {
      id,
      name,
      image,
      fit,
      category,
      size,
      color,
      description,
      price,
      quantity,
      itemQuantity,
    } = request.body;
    const newArticle = new ClothesItem({
      id,
      name,
      image,
      fit,
      category,
      size,
      color,
      description,
      price,
      quantity,
      itemQuantity,
    });
    try {
      await newArticle.save();
      response.status(201).send({
        message: `The new item with id ${id} has been added successfully!`,
      });
    } catch (error) {
      console.log(error);
      response.status(500).send(error);
    }
  },
);

//DELETE route to delete one clothes article by ID
server.delete(
  "/data/:id",
  authenticateUser,
  requireAdmin,
  async (request, response) => {
    //because param will convert the id to a string, we have to reconvert it to a number
    //to abide by the model schema
    const id = Number(request.params.id);
    try {
      await ClothesItem.findOneAndDelete({ id });
      response.status(201).send({
        message: `Item with id ${id} has been completely and utterly eliminated!`,
      });
    } catch (error) {
      console.log(error);
      response.status(500).send(error);
    }
  },
);

//PATCH route to edit one clothes article by id
server.patch(
  "/data/:id",
  authenticateUser,
  requireAdmin,
  async (request, response) => {
    const id = Number(request.params.id);
    const clothesArticle = request.body;
    console.log(clothesArticle);
    try {
      await ClothesItem.findOneAndUpdate({ id }, { ...clothesArticle });
      response
        .status(201)
        .send({ message: `Item with ID ${id} has been successfully updated!` });
    } catch (error) {
      console.log(error);
      response.status(500).send(error);
    }
  },
);

//POST register route
server.post("/register", async (request, response) => {
  const { username, password } = request.body;
  try {
    // bcrypt generates a salt; 10 is the cost factor controlling hashing work.
    const hashedPassword = await bcrypt.hash(password, 10);
    //store hash instead of original password
    const newUser = new User({
      username,
      password: hashedPassword,
      role: "customer",
    });
    //saving can fail if username conflicts with database unique index
    await newUser.save();
    response.status(200).send({ message: `User ${username} is created` });
  } catch (error) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      return response.status(409).send({ message: "Username already exists" });
    }

    console.log(error);
    return response
      .status(500)
      .json({ message: "Unable to register. Please try again." });
  }
});

//POST Login route to authenticate users by finding their username
//then comparing their hash password with the password they entered to login
server.post("/login", async (request, response) => {
  const { username, password } = request.body;
  try {
    //first we check if the username exists on DB
    const loginUser = await User.findOne({ username });
    if (!loginUser) {
      return response
        .status(400)
        .send({ message: "Incorrect username or password" });
    }

    //then if user exists we check if the password matches the password on DB
    const matchPassword = await bcrypt.compare(password, loginUser.password);
    if (!matchPassword) {
      return response
        .status(400)
        .send({ message: "Incorrect username or password" });
    }
    //User is authenticated, create a unique jwt token to confirm the authenticity of user
    const jwtToken = jwt.sign(
      { id: loginUser._id, username, role: loginUser.role },
      JWT_SECRET,
      {
        expiresIn: "1hr",
      },
    );
    return response
      .status(200)
      .send({ message: "User is Authenticated", token: jwtToken });
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});
