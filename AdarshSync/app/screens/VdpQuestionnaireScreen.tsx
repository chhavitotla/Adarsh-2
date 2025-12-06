// app/screens/VdpQuestionnaireScreen.tsx
import React from "react";
import { View, Text, SafeAreaView, StatusBar, Platform } from "react-native";

export default function VdpQuestionnaireScreen() {
  return (
    <SafeAreaView className={`flex-1 justify-center items-center bg-gray-100 ${Platform.OS === 'android' ? 'pt-6' : ''}`}>
      <StatusBar barStyle="dark-content" backgroundColor="#f0f0f0" />
      <View>
        <Text className="text-2xl font-bold text-[#1F3566]">
          Hello VdpQuestionnaireScreen
        </Text>
      </View>
    </SafeAreaView>
  );
}
