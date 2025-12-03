import { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, TouchableOpacity } from "react-native";
import { useLocalSearchParams } from "expo-router";

export default function Project() {
  const { id } = useLocalSearchParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const projectId = Array.isArray(id) ? id[0] : id;

  // Fetch single project
  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await fetch(
          `http://10.207.42.128:3000/api/projects/${projectId}`
        );
        const data = await res.json();
        setProject(data.project);
      } catch (e) {
        console.log("Error:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, []);

  // Toggle verified
  const toggleVerified = async () => {
    try {
      const res = await fetch(
        `http://10.207.42.128:3000/api/projects/${projectId}/verify`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ verified: !project.verified }),
        }
      );

      const data = await res.json();
      setProject(data.project); // update UI instantly
    } catch (error) {
      console.log("Error toggling verified:", error);
    }
  };

  if (loading) return <ActivityIndicator size="large" />;
  if (!project) return <Text>Project not found</Text>;

  return (
    <View className="p-5">
      <Text className="text-3xl font-bold mb-3">{project.title}</Text>

      {/* VERIFIED FIELD */}
      <Text className="text-lg mb-2">
        Verified:{" "}
        <Text className={project.verified ? "text-green-600" : "text-red-600"}>
          {project.verified ? "True" : "False"}
        </Text>
      </Text>

      {/* TOGGLE BUTTON */}
      <TouchableOpacity
        onPress={toggleVerified}
        className="bg-blue-600 p-3 rounded-lg mt-4"
      >
        <Text className="text-white text-center font-semibold">
          {project.verified ? "Mark as Unverified" : "Mark as Verified"}
        </Text>
      </TouchableOpacity>

      {/* LOCATION */}
      {project.location?.coordinates && (
        <Text className="text-md text-gray-700 mt-4">
          Location: {project.location.coordinates[1]}, {project.location.coordinates[0]}
        </Text>
      )}
    </View>
  );
}
