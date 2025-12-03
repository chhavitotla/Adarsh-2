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

// Route to get single project

router.get("/:id", async (req, res) => {
  const {id} = req.params;
  try {
    const project = await Project.findById(id);
    res.json({project});
  } catch (error) {
    console.log("Error fetching project", error);
    res.status(500).json({ message: "Internal server error" });
  }
})

// Update project's verified field
router.put("/:id/verify", async (req, res) => {
  const { id } = req.params;
  const { verified } = req.body;

  try {
    const project = await Project.findByIdAndUpdate(
      id,
      { verified },
      { new: true }
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json({ project });
  } catch (error) {
    console.log("Error updating project", error);
    res.status(500).json({ message: "Internal server error" });
  }
});


export default router;
