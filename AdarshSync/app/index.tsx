// app/LoginPage.tsx
import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  Image,
  Switch,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import "../global.css";

import { languages, t as T, type LangCode } from "../i18n";

const STORAGE_KEY_REMEMBER = "adarshsync_remember_username";
const STORAGE_KEY_LANG = "adarshsync_lang";
const STORAGE_KEY_SESSION = "adarshsync_session_id";
const STORAGE_KEY_NAME = "adarshsync_user_name";

const LOGIN_URL = "https://backendpmajay.vercel.app/auth/login";

const VDP_ROLES = ["VILLAGE"];

export default function LoginScreen() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [lang, setLang] = useState<LangCode>("en");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const passwordRef = useRef<TextInput | null>(null);

  // NEW STATES
  const [suggestedPass, setSuggestedPass] = useState("");
  const [suggestVisible, setSuggestVisible] = useState(false);
  const [showSuggestedPassword, setShowSuggestedPassword] = useState(false);

  // generate password function
  const generatePassword = () => {
    const length = 12;
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()";
    let pass = "";
    for (let i = 0; i < length; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass;
  };

  // load remembered username & lang
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY_REMEMBER);
        if (saved) {
          setUsername(saved);
          setRemember(true);
        }
        const savedLang = await AsyncStorage.getItem(STORAGE_KEY_LANG);
        if (
          savedLang &&
          languages.find((l) => l.code === (savedLang as LangCode)) !==
            undefined
        ) {
          setLang(savedLang as LangCode);
        }
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  // validation helpers
  const validate = (): boolean => {
    let ok = true;
    setUsernameError(null);
    setPasswordError(null);

    if (!username.trim()) {
      setUsernameError(T(lang, "validation"));
      ok = false;
    } else if (username.includes("@")) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(username.trim())) {
        setUsernameError("Enter a valid email address");
        ok = false;
      }
    }

    if (!password) {
      setPasswordError("Please enter password");
      ok = false;
    } else if (password.length < 4) {
      setPasswordError("Password must be at least 4 characters");
      ok = false;
    }

    return ok;
  };

  // NEW: generate suggestion when email is entered
  const handleUsernameChange = (v: string) => {
    setUsername(v);

    // generate password when a valid email is typed
    if (v.includes("@") && v.length > 5) {
      const newPass = generatePassword();
      setSuggestedPass(newPass);
      setSuggestVisible(true);
      setShowSuggestedPassword(false);
    } else {
      setSuggestVisible(false);
      setSuggestedPass("");
    }
  };

  // login request
  const submit = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        email: username.trim(),
        password,
      };

      const res = await fetch(LOGIN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const txt = await res.text().catch(() => null);
        let msg = `Login failed (${res.status})`;
        try {
          const json = textToJson(txt);
          if (json?.message) msg = json.message;
        } catch (e) {}
        throw new Error(msg);
      }

      const data = await res.json();

      const sessionId =
        data.sessionId ?? data.session ?? data.token ?? null;
      const name =
        data.name ?? data.fullName ?? data.user?.name ?? null;

      const roles: string[] = Array.isArray(data.roles)
        ? data.roles
        : Array.isArray(data.user?.roles)
        ? data.user.roles
        : typeof data.role === "string"
        ? [data.role]
        : [];

      const isVdpUser = roles.some((r) => VDP_ROLES.includes(r));

      if (!sessionId) {
        console.warn(
          "No session id returned by login response:",
          data
        );
      }

      try {
        if (sessionId)
          await AsyncStorage.setItem(STORAGE_KEY_SESSION, String(sessionId));
        if (name)
          await AsyncStorage.setItem(STORAGE_KEY_NAME, String(name));
        if (roles.length > 0) {
          await AsyncStorage.setItem(
            "adarshsync_user_roles",
            JSON.stringify(roles)
          );
        }
      } catch (e) {
        console.warn("Failed to persist session/name/roles:", e);
      }

      try {
        if (remember) {
          await AsyncStorage.setItem(
            STORAGE_KEY_REMEMBER,
            username.trim()
          );
        } else {
          await AsyncStorage.removeItem(STORAGE_KEY_REMEMBER);
        }
        await AsyncStorage.setItem(STORAGE_KEY_LANG, lang);
      } catch (e) {}

      Alert.alert(T(lang, "success"));

      if (isVdpUser) {
        router.replace("/screens/VdpDashboard");
      } else {
        router.replace({
          pathname: "/screens/DashboardScreen",
          params: { lang, name: name ?? "" },
        });
      }
    } catch (e: any) {
      console.error("login error", e);
      Alert.alert(
        "Login failed",
        e?.message ?? "Could not login. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const textToJson = (txt: any) => {
    if (!txt) return null;
    try {
      return typeof txt === "string" ? JSON.parse(txt) : txt;
    } catch {
      return null;
    }
  };

  return (
    <SafeAreaView
      className={`flex-1 bg-white ${
        Platform.OS === "android" ? "pt-4" : ""
      }`}
    >
      <StatusBar
        backgroundColor="#ffffff"
        barStyle={
          Platform.OS === "ios" ? "dark-content" : "dark-content"
        }
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View className="flex-1 px-5 justify-center">
            {/* language selector */}
            <View className="flex-row justify-end mb-3">
              {languages.map((l) => {
                const isActive = lang === l.code;
                return (
                  <TouchableOpacity
                    key={l.code}
                    onPress={async () => {
                      setLang(l.code);
                      try {
                        await AsyncStorage.setItem(
                          STORAGE_KEY_LANG,
                          l.code
                        );
                      } catch {}
                    }}
                    className={`px-3 py-1 rounded-lg ml-2 border ${
                      isActive
                        ? "border-[#1F3566] font-semibold"
                        : "border-gray-200"
                    }`}
                    accessibilityLabel={`Set language ${l.label}`}
                  >
                    <Text
                      className={`${
                        isActive ? "font-extrabold" : "font-medium"
                      }`}
                    >
                      {l.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* logo & title */}
            <View className="items-center mb-4">
              <Image
                source={require("../assets/images/logo.png")}
                className="w-24 h-24"
                resizeMode="contain"
                accessibilityLabel="AdarshSync logo"
              />

              <Text className="mt-1 text-gray-700 text-sm font-semibold text-center">
                {T(lang, "titleLine1")}
              </Text>
              <Text className="mt-1 text-gray-700 text-sm font-semibold text-center">
                {T(lang, "titleLine2")}
              </Text>
            </View>

            {/* card */}
            <View className="bg-white rounded-xl p-4 shadow-sm">
              {/* username */}
              <TextInput
                placeholder={T(lang, "loginId")}
                value={username}
                onChangeText={handleUsernameChange}
                className={`h-12 px-3 rounded-lg border text-gray-900 ${
                  usernameError
                    ? "border-red-500"
                    : "border-[#4B64A5]"
                }`}
                placeholderTextColor="#9AA0A6"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                keyboardType={
                  username.includes("@") ? "email-address" : "default"
                }
                autoCapitalize="none"
                accessibilityLabel="Username"
              />
              {usernameError ? (
                <Text className="text-red-500 mt-1 text-xs">
                  {usernameError}
                </Text>
              ) : null}

              {/* password */}
              <View className="mt-2">
                <TextInput
                  ref={passwordRef}
                  placeholder={T(lang, "password")}
                  value={password}
                  onChangeText={(v) => setPassword(v)}
                  secureTextEntry={!showPassword}
                  className={`h-12 px-3 rounded-lg border text-gray-900 ${
                    passwordError
                      ? "border-red-500"
                      : "border-[#4B64A5]"
                  }`}
                  placeholderTextColor="#9AA0A6"
                  returnKeyType="done"
                  onSubmitEditing={submit}
                  accessibilityLabel="Password"
                />

                <TouchableOpacity
                  onPress={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-3"
                  accessibilityLabel={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  <Text className="text-[#1F3566] font-semibold">
                    {showPassword ? T(lang, "hide") : T(lang, "show")}
                  </Text>
                </TouchableOpacity>
              </View>

              {passwordError ? (
                <Text className="text-red-500 mt-1 text-xs">
                  {passwordError}
                </Text>
              ) : null}

              {/* NEW: Password Suggestion UI */}
              {suggestVisible && suggestedPass ? (
                <View className="mt-3">
                  <Text className="text-gray-700 text-sm">
                    Suggested password:
                  </Text>

                  <Text className="text-gray-900 font-semibold mt-1">
                    {showSuggestedPassword
                      ? suggestedPass
                      : "************"}
                  </Text>

                  <View className="flex-row mt-2">
                    <TouchableOpacity
                      onPress={() =>
                        setShowSuggestedPassword((p) => !p)
                      }
                      className="mr-4"
                    >
                      <Text className="text-[#1F3566] font-semibold">
                        {showSuggestedPassword ? "Hide" : "Show"}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => {
                        setPassword(suggestedPass);
                        setSuggestVisible(false);
                      }}
                      className="mr-4"
                    >
                      <Text className="text-[#1F3566] font-semibold">
                        Accept
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => {
                        setSuggestVisible(false);
                        setSuggestedPass("");
                      }}
                    >
                      <Text className="text-[#1F3566] font-semibold">
                        Reject
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : null}

              {/* remember + forgot */}
              <View className="mt-3 flex-row justify-between items-center">
                <View className="flex-row items-center">
                  <Switch
                    value={remember}
                    onValueChange={setRemember}
                  />
                  <Text className="ml-2">Remember me</Text>
                </View>

                <TouchableOpacity
                  onPress={() => Alert.alert(T(lang, "forgot"))}
                >
                  <Text className="text-[#1F3566]">
                    {T(lang, "forgot")}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* submit */}
              <TouchableOpacity
                onPress={submit}
                className={`mt-4 h-12 rounded-lg items-center justify-center ${
                  loading ? "bg-gray-400" : "bg-[#1F3566]"
                }`}
                disabled={loading}
                accessibilityRole="button"
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white font-bold">
                    {T(lang, "signIn")}
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            <View className="items-center mt-4">
              <Text className="text-gray-400 text-xs">
                {T(lang, "version")}
              </Text>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
