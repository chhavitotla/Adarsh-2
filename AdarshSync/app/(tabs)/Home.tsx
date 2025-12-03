import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";

const Home = () => {
  const router = useRouter();

  return (
    <View className="flex-1 justify-center items-center bg-white">
      <Text className="text-2xl font-bold mb-6">Home</Text>

      <Pressable
        onPress={() => router.push("/projectList")}
        className="bg-blue-600 px-6 py-3 rounded-lg"
      >
        <Text className="text-white font-bold text-lg">Go to Projects</Text>
      </Pressable>
    </View>
  );
};

export default Home;
