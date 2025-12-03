import { useState } from "react";
import { View, Text, TextInput, Pressable, Alert } from "react-native";
import { useRouter } from "expo-router";

export default function SignIn() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Error", "Enter both username and password");
      return;
    }

    try {
      const res = await fetch("http://10.207.42.128:3000/api/user/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Show backend message or default clear message
        Alert.alert("Login Failed", data.message || "Wrong username or password");
        return;
      }

      Alert.alert("Success", "Logged in!");
      router.push("/Home"); // replace so user can't go back to login
    } catch (err) {
      Alert.alert("Error", "Network error or server down");
      console.log(err);
    }
  };

  return (
    <View className="flex-1 justify-center px-5 bg-white">
      <Text className="text-2xl font-bold mb-8 text-center">Sign In</Text>

      <TextInput
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        className="border border-gray-300 rounded-lg p-3 mb-4"
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        className="border border-gray-300 rounded-lg p-3 mb-6"
      />

      <Pressable onPress={handleLogin} className="bg-blue-600 rounded-lg p-4">
        <Text className="text-white text-center font-bold">Login</Text>
      </Pressable>
    </View>
  );
}
