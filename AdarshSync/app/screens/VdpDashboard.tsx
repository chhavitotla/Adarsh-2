// app/screens/VdpDashboard.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  Alert,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const VDP_SUBMITTED_KEY_PREFIX = "adarshsync_vdp_submitted_";

export default function VdpDashboard() {
  const router = useRouter();

  // 🔒 Hardcoded village info for now
  const village = {
    id: "VIL-001",
    name: "Rampur",
    code: "RMP01",
    district: "Sample District",
    block: "Sample Block",
    state: "Sample State",
    lastSubmittedYear: 2020, // last VDP submitted in 2020 (hardcoded)
  };

  const currentYear = new Date().getFullYear();
  const [questionnaireEnabled, setQuestionnaireEnabled] = useState(false);

  const { canSubmit, yearsSinceLast, nextAllowedYear } = useMemo(() => {
    const last = village.lastSubmittedYear;
    if (!last) {
      return {
        canSubmit: true,
        yearsSinceLast: null as number | null,
        nextAllowedYear: null as number | null,
      };
    }
    const diff = currentYear - last;
    const allowed = diff >= 5;
    const nextYear = last + 5;
    return {
      canSubmit: allowed,
      yearsSinceLast: diff,
      nextAllowedYear: nextYear,
    };
  }, [currentYear]);

  // 🔐 Load "VDP submitted" flag to enable questionnaire
  useEffect(() => {
    const loadFlag = async () => {
      try {
        const key = VDP_SUBMITTED_KEY_PREFIX + village.id;
        const flag = await AsyncStorage.getItem(key);
        if (flag === "true") setQuestionnaireEnabled(true);
      } catch (e) {
        console.warn("Failed to load VDP submission flag", e);
      }
    };
    loadFlag();
  }, []);

  const handleCreateForm = () => {
    if (!canSubmit) {
      Alert.alert(
        "Not eligible yet",
        `A Village Development Plan can be submitted only once every 5 years.\n\nNext submission allowed in ${nextAllowedYear}.`
      );
      return;
    }

    router.push({
      pathname: "/screens/VdpFormScreen",
      params: {
        villageId: village.id,
        villageName: village.name,
        villageCode: village.code,
      },
    });
  };

  const handleQuestionnaire = () => {
    if (!questionnaireEnabled) return;

    router.push({
      pathname: "/screens/VdpQuestionnaireScreen",
      params: {
        villageId: village.id,
        villageName: village.name,
        villageCode: village.code,
      },
    });
  };

  return (
    <SafeAreaView
      className={`flex-1 bg-gray-50 ${Platform.OS === "android" ? "pt-4" : ""}`}
    >
      <StatusBar
        backgroundColor="#ffffff"
        barStyle={Platform.OS === "ios" ? "dark-content" : "dark-content"}
      />

      <View className="flex-1 px-5 py-4">
        {/* Header */}
        <View className="mb-4">
          <Text className="text-2xl font-bold text-[#1F3566]">
            Village Development Plan
          </Text>
          <Text className="text-sm text-gray-500 mt-1">
            VDP Dashboard (Village level user)
          </Text>
        </View>

        {/* Village Card */}
        <View className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <Text className="text-lg font-semibold text-gray-900">
            {village.name} ({village.code})
          </Text>
          <Text className="text-sm text-gray-600 mt-1">
            Block: {village.block}
          </Text>
          <Text className="text-sm text-gray-600">
            District: {village.district}, {village.state}
          </Text>

          <View className="mt-3 border-t border-gray-100 pt-3">
            <Text className="text-xs text-gray-500">
              Last submitted VDP year:{" "}
              <Text className="font-semibold text-gray-700">
                {village.lastSubmittedYear ?? "No record"}
              </Text>
            </Text>

            {village.lastSubmittedYear ? (
              <Text className="text-xs text-gray-500 mt-1">
                Years since last submission:{" "}
                <Text className="font-semibold text-gray-700">
                  {yearsSinceLast}
                </Text>
              </Text>
            ) : null}

            <Text className="text-xs text-gray-500 mt-2">
              Rule: Each village can submit a Village Development Plan only{" "}
              <Text className="font-semibold">once every 5 years</Text>.
            </Text>
          </View>
        </View>

        {/* Submit VDP form */}
        <View className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <Text className="text-base font-semibold text-gray-900 mb-2">
            Submit new VDP form
          </Text>

          {canSubmit ? (
            <Text className="text-xs text-green-700 mb-3">
              ✅ You are eligible to submit a new VDP for the year {currentYear}.
            </Text>
          ) : (
            <Text className="text-xs text-red-600 mb-3">
              ❌ You are not eligible to submit a new VDP yet. Next submission
              allowed in <Text className="font-bold">{nextAllowedYear}</Text>.
            </Text>
          )}

          <TouchableOpacity
            onPress={handleCreateForm}
            disabled={!canSubmit}
            className={`h-12 rounded-lg items-center justify-center ${
              canSubmit ? "bg-[#1F3566]" : "bg-gray-400"
            }`}
          >
            <Text className="text-white font-bold">
              {canSubmit ? "Create / Submit VDP Form" : "VDP Form Locked"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Questionnaire button – enabled only AFTER VDP submitted */}
        <View className="bg-white rounded-xl p-4 shadow-sm">
          <Text className="text-base font-semibold text-gray-900 mb-2">
            Village Questionnaire
          </Text>

          <Text className="text-xs text-gray-600 mb-3">
            This questionnaire can be filled only after the Village Development
            Plan has been submitted.
          </Text>

          <TouchableOpacity
            onPress={handleQuestionnaire}
            disabled={!questionnaireEnabled}
            className={`h-12 rounded-lg items-center justify-center ${
              questionnaireEnabled ? "bg-[#1F3566]" : "bg-gray-400"
            }`}
          >
            <Text className="text-white font-bold">
              {questionnaireEnabled
                ? "Fill Questionnaire"
                : "Questionnaire Locked"}
            </Text>
          </TouchableOpacity>

          <Text className="text-xs text-gray-500 mt-2">
            {questionnaireEnabled
              ? "✅ VDP submission detected. You can now fill the questionnaire."
              : "This will be enabled automatically once the VDP form is submitted."}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
