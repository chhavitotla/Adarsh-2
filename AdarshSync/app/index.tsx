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
  StyleSheet,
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
        if (savedLang && (languages.find((l) => l.code === (savedLang as LangCode)) !== undefined)) {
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
      setUsernameError(T(lang, "validation")); // generic validation string from i18n
      ok = false;
    } else if (username.includes("@")) {
      // basic email regex check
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
        // try to show server message if present
        const txt = await res.text().catch(() => null);
        let msg = `Login failed (${res.status})`;
        try {
          const json = textToJson(txt);
          if (json?.message) msg = json.message;
        } catch (e) {}
        throw new Error(msg);
      }

      const data = await res.json();

      // Expected response: { sessionId?: string, name?: string, ... }
      const sessionId = data.sessionId ?? data.session ?? data.token ?? null;
      const name = data.name ?? data.fullName ?? data.user?.name ?? null;

      if (!sessionId) {
        // still allow if server returns something else, but warn
        console.warn("No session id returned by login response:", data);
      }

      // persist session and name
      try {
        if (sessionId) await AsyncStorage.setItem(STORAGE_KEY_SESSION, String(sessionId));
        if (name) await AsyncStorage.setItem(STORAGE_KEY_NAME, String(name));
      } catch (e) {
        console.warn("Failed to persist session/name:", e);
      }

      // Persist remember / lang preferences
      try {
        if (remember) {
          await AsyncStorage.setItem(STORAGE_KEY_REMEMBER, username.trim());
        } else {
          await AsyncStorage.removeItem(STORAGE_KEY_REMEMBER);
        }
        await AsyncStorage.setItem(STORAGE_KEY_LANG, lang);
      } catch (e) {
        // ignore storage errors
      }

      // success
      Alert.alert(T(lang, "success"));

      // navigate to Dashboard and pass name as param (replace so user can't go back)
      router.replace({
        pathname: "/screens/DashboardScreen",
        params: { lang, name: name ?? "" },
      });
    } catch (e: any) {
      console.error("login error", e);
      Alert.alert("Login failed", e?.message ?? "Could not login. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // safe helper: try parse text as json
  const textToJson = (txt: any) => {
    if (!txt) return null;
    try {
      return typeof txt === "string" ? JSON.parse(txt) : txt;
    } catch {
      return null;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        backgroundColor="#ffffff"
        barStyle={Platform.OS === "ios" ? "dark-content" : "dark-content"}
      />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.flex}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.container}>
            {/* language selector */}
            <View style={styles.langRow}>
              {languages.map((l) => (
                <TouchableOpacity
                  key={l.code}
                  onPress={async () => {
                    setLang(l.code);
                    try {
                      await AsyncStorage.setItem(STORAGE_KEY_LANG, l.code);
                    } catch {}
                  }}
                  style={[
                    styles.langBtn,
                    lang === l.code ? styles.langBtnActive : styles.langBtnInactive,
                  ]}
                  accessibilityLabel={`Set language ${l.label}`}
                >
                  <Text style={{ fontWeight: lang === l.code ? "700" : "500" }}>{l.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* logo & title */}
            <View style={styles.header}>
              <Image
                source={require("../assets/images/logo.png")}
                style={styles.logo}
                resizeMode="contain"
                accessibilityLabel="AdarshSync logo"
              />

              <Text style={styles.title}>{T(lang, "titleLine1")}</Text>
              <Text style={styles.title}>{T(lang, "titleLine2")}</Text>
            </View>

            {/* card */}
            <View style={styles.card}>
              {/* username */}
              <TextInput
                placeholder={T(lang, "loginId")}
                value={username}
                onChangeText={(v) => setUsername(v)}
                style={[styles.input, usernameError ? styles.inputError : null]}
                placeholderTextColor="#9AA0A6"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                keyboardType={username.includes("@") ? "email-address" : "default"}
                autoCapitalize="none"
                accessibilityLabel="Username"
              />
              {usernameError ? <Text style={styles.fieldError}>{usernameError}</Text> : null}

              {/* password */}
              <View style={{ marginTop: 10 }}>
                <TextInput
                  ref={passwordRef}
                  placeholder={T(lang, "password")}
                  value={password}
                  onChangeText={(v) => setPassword(v)}
                  secureTextEntry={!showPassword}
                  style={[styles.input, passwordError ? styles.inputError : null]}
                  placeholderTextColor="#9AA0A6"
                  returnKeyType="done"
                  onSubmitEditing={submit}
                  accessibilityLabel="Password"
                />

                <TouchableOpacity
                  onPress={() => setShowPassword((s) => !s)}
                  style={styles.showBtn}
                  accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                >
                  <Text style={{ color: "#1F3566", fontWeight: "600" }}>{showPassword ? T(lang, "hide") : T(lang, "show")}</Text>
                </TouchableOpacity>
              </View>

              {passwordError ? <Text style={styles.fieldError}>{passwordError}</Text> : null}

              {/* remember + forgot */}
              <View style={styles.rowSpace}>
                <View style={styles.row}>
                  <Switch value={remember} onValueChange={setRemember} />
                  <Text style={{ marginLeft: 8 }}>Remember me</Text>
                </View>

                <TouchableOpacity onPress={() => Alert.alert(T(lang, "forgot"))}>
                  <Text style={{ color: "#1F3566" }}>{T(lang, "forgot")}</Text>
                </TouchableOpacity>
              </View>

              {/* submit */}
              <TouchableOpacity
                onPress={submit}
                style={[styles.submitBtn, loading ? styles.submitBtnDisabled : null]}
                disabled={loading}
                accessibilityRole="button"
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>{T(lang, "signIn")}</Text>}
              </TouchableOpacity>
            </View>

            <View style={{ alignItems: "center", marginTop: 18 }}>
              <Text style={{ color: "#9CA3AF", fontSize: 12 }}>{T(lang, "version")}</Text>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#ffffff", paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0 },
  flex: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 20, justifyContent: "center" },
  langRow: { flexDirection: "row", justifyContent: "flex-end", marginBottom: 12 },
  langBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, marginLeft: 8, borderWidth: 1 },
  langBtnActive: { borderColor: "#1F3566", backgroundColor: "#fff" },
  langBtnInactive: { borderColor: "#E5E7EB", backgroundColor: "#fff" },
  header: { alignItems: "center", marginBottom: 18 },
  logo: { width: 96, height: 96 },
  title: { marginTop: 6, color: "#374151", fontSize: 14, fontWeight: "600", textAlign: "center" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  input: {
    height: 48,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderColor: "#4B64A5",
    borderWidth: 1,
    color: "#111827",
  },
  inputError: { borderColor: "#ef4444" },
  fieldError: { color: "#ef4444", marginTop: 6, fontSize: 12 },
  showBtn: { position: "absolute", right: 12, top: 12 },
  rowSpace: { marginTop: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  row: { flexDirection: "row", alignItems: "center" },
  submitBtn: {
    marginTop: 14,
    height: 48,
    borderRadius: 10,
    backgroundColor: "#1F3566",
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtnDisabled: { backgroundColor: "#9CA3AF" },
  submitText: { color: "#fff", fontWeight: "700" },
});
