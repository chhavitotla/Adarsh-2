import mongoose from "mongoose";

const ProjectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },
    verified: {
      type: Boolean,
      default: false
    },
    // GeoJSON location for geo-tagging
    location: {
      type: {
        type: String,
        enum: ['Point'],     // GeoJSON type must be "Point"
        default: 'Point'
      },
      coordinates: {
        type: [Number],      // [longitude, latitude]
        required: true
      }
    }
  },
  { timestamps: true }
);

// Required index for geospatial queries
ProjectSchema.index({ location: "2dsphere" });

const Project = mongoose.model("Project", ProjectSchema);

export default Project;
