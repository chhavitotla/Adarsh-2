import { useEffect, useState } from "react";
import { View, Text, FlatList } from "react-native";
import * as Location from "expo-location";
import { useRouter } from "expo-router";

// Compare coordinates with tolerance
const isSameLocation = (a, b, tol = 0.0001) =>
  Math.abs(a.latitude - b.latitude) < tol &&
  Math.abs(a.longitude - b.longitude) < tol;

const ProjectsScreen = () => {
  const [projects, setProjects] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [locationFetched, setLocationFetched] = useState(false);

  // Fetch projects
  useEffect(() => {
    fetch("http://10.207.42.128:3000/api/projects")
      .then((res) => res.json())
      .then((data) => setProjects(data.projects))
      .catch((err) => console.log("Project fetch error:", err));
  }, []);

  // Get user location
  useEffect(() => {
    const getLoc = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status === "granted") {
          const loc = await Location.getCurrentPositionAsync({});
          setUserLocation(loc.coords);
        } else {
          navigator.geolocation.getCurrentPosition(
            (pos) => setUserLocation(pos.coords),
            (err) => console.log("Geolocation error:", err)
          );
        }
      } catch {
        navigator.geolocation.getCurrentPosition(
          (pos) => setUserLocation(pos.coords),
          (err) => console.log("Geolocation fallback error:", err)
        );
      } finally {
        setLocationFetched(true);
      }
    };
    getLoc();
  }, []);

  const router = useRouter();

  return (
    <View className="p-5">
      {/* User Location */}
      <Text className="text-xl font-bold mb-2">Your Location:</Text>

      <Text className="text-lg mb-4">
        {userLocation
          ? `${userLocation.latitude.toFixed(4)}, ${userLocation.longitude.toFixed(4)}`
          : "Fetching..."}
      </Text>

      {/* Projects List */}
      {locationFetched && (
        <>
          <Text className="text-2xl font-bold mb-3">All Projects</Text>

          <FlatList
            data={projects}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => {
              const [lng, lat] = item?.location?.coordinates || [];
              const projectLoc = { latitude: lat, longitude: lng };
              const matches =
                userLocation &&
                lat &&
                lng &&
                isSameLocation(projectLoc, userLocation);

              return (
                <View
                  className={`p-4 my-2 rounded-lg ${
                    matches ? "bg-green-600" : "bg-red-600"
                  }`}
                >
                  <Text className="text-white text-lg font-semibold">
                    {item.title}
                  </Text>

                  {lat && lng && (
                    <Text className="text-white text-sm">
                      Project: {lat.toFixed(4)}, {lng.toFixed(4)}
                    </Text>
                  )}

                  {userLocation && (
                    <Text className="text-white text-sm">
                      You: {userLocation.latitude.toFixed(4)},{" "}
                      {userLocation.longitude.toFixed(4)}
                    </Text>
                  )}

                  {matches && (
                    <Text className="text-white font-bold mt-1">
                      Location Matches
                    </Text>
                  )}
                  <Text
                    className="mt-3 text-white underline font-semibold"
                     onPress={() => router.push(`/(projects)/${item._id}`)}
                  >
                    Edit Project
                  </Text>
                </View>
              );
            }}
          />
        </>
      )}
    </View>
  );
}

export default ProjectsScreen;
