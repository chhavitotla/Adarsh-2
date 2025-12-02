import express from "express";
import Project from "../models/Project.js";

const router = express.Router();

// Route to create a project
router.post("/", async (req, res) => {
  try {
    const { title } = req.body;

    // Default location (example: Times Square, NYC)
    const defaultLocation = {
      type: "Point",
      coordinates: [72.7849, 21.1556], // [longitude, latitude]
    };

    const newProject = new Project({
      title,
      location: defaultLocation,
    });

    await newProject.save();
    res.status(201).json(newProject); // Return project as JSON
  } catch (error) {
    console.log("Error creating project", error);
    res.status(500).json({ message: error.message });
  }
});

// Route to get all projects
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find(); // Fetch all projects from DB
    res.json({ projects }); // Return the projects as JSON
  } catch (error) {
    console.log("Error fetching projects", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
