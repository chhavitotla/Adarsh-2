// app/(tasks)/[id].tsx
import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
  FlatList,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Svg, { Circle } from "react-native-svg";

let MapView: any = null;
let Marker: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const maps = require("react-native-maps");
  MapView = maps.default;
  Marker = maps.Marker;
} catch (e) {
  // react-native-maps not installed — fallback to showing coordinates
}

import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";

type Params = {
  id?: string;
  title?: string;
  progress?: string;
  siteLat?: string;
  siteLng?: string;
};

type MediaItem = {
  id: string; // local id
  uri: string;
  mediaType: "image" | "video";
  latitude: number;
  longitude: number;
  timestamp: string; // ISO
};

const UPLOADED_IMAGE_PATH = "/mnt/data/d8948b36-e732-43d6-b636-ef3e47548ef1.png";

const PROXIMITY_THRESHOLD_METERS = 100; // enable capture only within 100m of site
const MAX_MEDIA_ITEMS = 10;

const colorForPercent = (p: number) => {
  if (p >= 85) return "#2ecc71";
  if (p >= 60) return "#f1c40f";
  if (p >= 30) return "#f39c12";
  return "#e74c3c";
};

const CircularProgress: React.FC<{ size?: number; strokeWidth?: number; progress: number }> = ({
  size = 140,
  strokeWidth = 10,
  progress,
}) => {
  const half = size / 2;
  const radius = half - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, progress));
  const strokeDashoffset = circumference * (1 - clamped / 100);
  const strokeColor = colorForPercent(clamped);
  const rotateTransform = `rotate(-90 ${half} ${half})`;

  return (
    <Svg width={size} height={size}>
      <Circle cx={half} cy={half} r={radius} stroke="#eef3f8" strokeWidth={strokeWidth} fill="none" />
      <Circle
        cx={half}
        cy={half}
        r={radius}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={`${circumference} ${circumference}`}
        strokeDashoffset={strokeDashoffset}
        fill="none"
        transform={rotateTransform}
      />
    </Svg>
  );
};

// Haversine distance in meters
function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371e3; // metres
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δφ = toRad(lat2 - lat1);
  const Δλ = toRad(lon2 - lon1);

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return d;
}

export default function ProjectDetails() {
  const router = useRouter();
  const params = useLocalSearchParams() as Params;
  const id = params.id ?? "unknown";
  const title = params.title ?? `Project ${id}`;
  const progress = useMemo(() => Number(params.progress ?? "0"), [params.progress]);
  const ringColor = colorForPercent(progress);

  // initialize site coords from params (if provided)
  const initialSiteCoords =
    params.siteLat && params.siteLng
      ? { latitude: Number(params.siteLat), longitude: Number(params.siteLng) }
      : null;

  const [siteCoords, setSiteCoords] = useState<{ latitude: number; longitude: number } | null>(initialSiteCoords);
  const siteCoordsProvided = siteCoords !== null;

  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [capturedLocation, setCapturedLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<"Idle" | "Pending" | "Confirmed">("Idle");

  const [currentDeviceLocation, setCurrentDeviceLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isNearSite, setIsNearSite] = useState<boolean>(false);

  const intervalRef = useRef<number | null>(null);

  // ask for permissions on mount
  useEffect(() => {
    (async () => {
      try {
        const { status: cam } = await ImagePicker.requestCameraPermissionsAsync();
        if (cam !== "granted") console.warn("Camera permission not granted");
      } catch (e) {
        console.warn("camera permission error", e);
      }

      try {
        const { status: loc } = await Location.requestForegroundPermissionsAsync();
        if (loc !== "granted") console.warn("Location permission not granted");
      } catch (e) {
        console.warn("location permission error", e);
      }
    })();
  }, []);

  // poll device location every 8s to update proximity status
  useEffect(() => {
    let mounted = true;

    const updateLocationAndProximity = async () => {
      try {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
        if (!mounted) return;
        const coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
        setCurrentDeviceLocation(coords);

        if (siteCoords) {
          const d = distanceMeters(coords.latitude, coords.longitude, siteCoords.latitude, siteCoords.longitude);
          setIsNearSite(d <= PROXIMITY_THRESHOLD_METERS);
        } else {
          setIsNearSite(false);
        }
      } catch (e) {
        console.warn("Error updating device location", e);
      }
    };

    // initial immediate call
    updateLocationAndProximity();

    // interval
    intervalRef.current = (global.setInterval(updateLocationAndProximity, 8000) as unknown) as number;

    return () => {
      mounted = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [siteCoords]);

  // helper to add a media item
  const addMediaItem = (uri: string, mediaType: "image" | "video", lat: number, lng: number) => {
    setMediaItems((prev) => {
      if (prev.length >= MAX_MEDIA_ITEMS) {
        Alert.alert("Limit reached", `You can upload up to ${MAX_MEDIA_ITEMS} items only.`);
        return prev;
      }
      const newItem: MediaItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        uri,
        mediaType,
        latitude: lat,
        longitude: lng,
        timestamp: new Date().toISOString(),
      };
      return [newItem, ...prev];
    });
  };

  // capture photo or video
  const captureMedia = async () => {
    try {
      if (!siteCoords) {
        Alert.alert("Site coordinates missing", "Site coordinates are required to enable capture.");
        return;
      }
      // Refresh latest location before capture
      setLoadingLocation(true);
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
      const coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      setCurrentDeviceLocation(coords);

      const d = distanceMeters(coords.latitude, coords.longitude, siteCoords.latitude, siteCoords.longitude);
      if (d > PROXIMITY_THRESHOLD_METERS) {
        setLoadingLocation(false);
        Alert.alert("Too far from site", `You are ${Math.round(d)} m away. Move closer to capture (within ${PROXIMITY_THRESHOLD_METERS} m).`);
        return;
      }

      // Launch camera for both image & video capture
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        quality: 0.8,
        exif: true,
        videoMaxDuration: 60,
      });

      // handle new & old shapes
      let uri: string | undefined;
      // @ts-ignore
      if (result?.canceled === false && Array.isArray((result as any).assets) && (result as any).assets.length > 0) {
        // newer shape: assets[0]
        // @ts-ignore
        uri = (result as any).assets[0].uri;
        // @ts-ignore
        const type = (result as any).assets[0].type || (result as any).assets[0].mediaType;
        // type may be 'image' or 'video' sometimes
        const mediaType: "image" | "video" = type && type.includes("video") ? "video" : "image";
        if (!uri) {
          Alert.alert("Error", "Could not capture media.");
          setLoadingLocation(false);
          return;
        }
        addMediaItem(uri, mediaType, coords.latitude, coords.longitude);
      } else if ((result as any).cancelled === false && (result as any).uri) {
        // older shape
        // @ts-ignore
        uri = (result as any).uri;
        // older shape might include (result as any).type === 'video'?
        // default to image since launchCameraAsync typically returns images
        const mediaType: "image" | "video" = (result as any).type === "video" ? "video" : "image";
        addMediaItem(uri, mediaType, coords.latitude, coords.longitude);
      } else {
        // cancelled
        setLoadingLocation(false);
        return;
      }

      // reverse geocode for display (optional)
      try {
        const plazas = await Location.reverseGeocodeAsync(coords);
        if (plazas && plazas.length > 0) {
          const p = plazas[0];
          const pretty = [p.name, p.street, p.subregion, p.city, p.region, p.country].filter(Boolean).join(", ");
          setAddress(pretty);
        } else {
          setAddress(null);
        }
      } catch (e) {
        console.warn("reverse geocode failed", e);
        setAddress(null);
      }

      setCapturedLocation({ latitude: coords.latitude, longitude: coords.longitude });
      setLoadingLocation(false);
    } catch (err) {
      console.error("captureMedia error", err);
      setLoadingLocation(false);
      Alert.alert("Error", "Could not capture media.");
    }
  };

  const removeMedia = (id: string) => {
    setMediaItems((prev) => prev.filter((m) => m.id !== id));
  };

  // Allow user to set/update the site location to current device location
  const setSiteToCurrentLocation = async () => {
    try {
      setLoadingLocation(true);
      // ensure permission
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== "granted") {
        const ask = await Location.requestForegroundPermissionsAsync();
        if (ask.status !== "granted") {
          setLoadingLocation(false);
          Alert.alert("Permission needed", "Location permission is required to set site coordinates.");
          return;
        }
      }

      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
      const coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      setSiteCoords(coords);

      // reverse geocode for friendly label
      try {
        const plazas = await Location.reverseGeocodeAsync(coords);
        if (plazas && plazas.length > 0) {
          const p = plazas[0];
          const pretty = [p.name, p.street, p.subregion, p.city, p.region, p.country].filter(Boolean).join(", ");
          setAddress(pretty);
        } else {
          setAddress(null);
        }
      } catch (e) {
        console.warn("reverse geocode failed", e);
        setAddress(null);
      }

      Alert.alert("Site updated", `Site coordinates set to ${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`);
    } catch (e) {
      console.warn("setSiteToCurrentLocation error", e);
      Alert.alert("Error", "Could not determine device location.");
    } finally {
      setLoadingLocation(false);
    }
  };

  // simulate sending all media items to server. include siteCoords in payload
  const sendToBoss = async () => {
    if (mediaItems.length === 0) {
      Alert.alert("No media", "Capture at least one photo/video before sending.");
      return;
    }
    setUploading(true);
    try {
      // build payload example
      const payload = {
        projectId: id,
        site: siteCoords ? { latitude: siteCoords.latitude, longitude: siteCoords.longitude } : null,
        items: mediaItems.map((m) => ({
          uri: m.uri,
          mediaType: m.mediaType,
          latitude: m.latitude,
          longitude: m.longitude,
          timestamp: m.timestamp,
        })),
      };

      // TODO: replace with real multipart/form-data upload sending each file and associated geo/time metadata
      await new Promise((r) => setTimeout(r, 1500));
      setStatus("Pending");
      Alert.alert("Sent", `Update sent to boss (demo).\nSite: ${payload.site ? `${payload.site.latitude.toFixed(6)}, ${payload.site.longitude.toFixed(6)}` : "none"}\nItems: ${payload.items.length}`);
    } catch (e) {
      console.error("sendToBoss error", e);
      Alert.alert("Error", "Failed to send update.");
    } finally {
      setUploading(false);
    }
  };

  const bossConfirm = () => {
    if (status !== "Pending") {
      Alert.alert("No pending update", "There is no pending update to confirm.");
      return;
    }
    setStatus("Confirmed");
    Alert.alert("Confirmed", "Boss has confirmed the update (demo).");
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: "#ffffff",
        paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
      }}
    >
      <StatusBar backgroundColor="#ffffff" barStyle={Platform.OS === "ios" ? "dark-content" : "dark-content"} />

      <ScrollView contentContainerStyle={{ paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={{ height: 56, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, borderBottomWidth: 1, borderColor: "#f3f4f6" }}>
          <TouchableOpacity onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontSize: 22 }}>←</Text>
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={{ fontWeight: "600", fontSize: 18 }}>Project Details</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        {/* Hero */}
        {/* Hero (centered progress) */}
        <View className="items-center mt-4 px-5">
        <Text className="text-[22px] font-bold text-[#222] text-center mb-3">
            {title}
        </Text>

        <View className="w-full items-center justify-center mb-2">
            <View className="w-[140px] h-[140px] items-center justify-center relative">
            <CircularProgress progress={progress} />

            {/* Centered % text */}
            <View className="absolute inset-0 items-center justify-center">
                <Text className="text-[20px] font-bold" style={{ color: ringColor }}>
                {Math.round(progress)}%
                </Text>
            </View>
            </View>
        </View>
        </View>


        {/* Capture card */}
        <View style={{ paddingHorizontal: 18, marginTop: 18 }}>
          <Text style={{ fontSize: 13, color: "#4b5563", marginBottom: 8 }}>On-site updates (max {MAX_MEDIA_ITEMS})</Text>

          {/* Proximity / site info */}
          <View style={{ marginBottom: 10 }}>
            <Text style={{ fontSize: 12, color: "#6b7280" }}>Site location</Text>
            {siteCoords ? (
              <Text style={{ fontSize: 13, color: "#111827" }}>
                {siteCoords.latitude.toFixed(6)}, {siteCoords.longitude.toFixed(6)}
              </Text>
            ) : (
              <Text style={{ fontSize: 13, color: "#b91c1c" }}>
                Site coordinates not provided. Use "Set / Update site location" to set it to your current GPS location.
              </Text>
            )}

            <Text style={{ fontSize: 12, color: "#6b7280", marginTop: 6 }}>
              Device location:{" "}
              {currentDeviceLocation ? `${currentDeviceLocation.latitude.toFixed(6)}, ${currentDeviceLocation.longitude.toFixed(6)}` : "unknown"}
            </Text>

            <Text style={{ fontSize: 12, marginTop: 6, color: isNearSite ? "#16a34a" : "#ef4444" }}>
              {siteCoords ? (isNearSite ? `You are within ${PROXIMITY_THRESHOLD_METERS} m of site — capture enabled` : `You are too far from site — move closer to enable capture`) : "Site coords missing"}
            </Text>
          </View>

          {/* Set / Update site location button */}
          <View style={{ flexDirection: "row", marginBottom: 12 }}>
            <TouchableOpacity
              onPress={setSiteToCurrentLocation}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#2563eb",
                marginRight: 8,
              }}
            >
              {loadingLocation ? <ActivityIndicator color="#fff" /> : <Text style={{ color: "#fff", fontWeight: "700" }}>{siteCoords ? "Update site location" : "Set site location"}</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={async () => {
                // quick refresh location/proximity
                try {
                  const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
                  setCurrentDeviceLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
                  if (siteCoords) {
                    const d = distanceMeters(loc.coords.latitude, loc.coords.longitude, siteCoords.latitude, siteCoords.longitude);
                    setIsNearSite(d <= PROXIMITY_THRESHOLD_METERS);
                    Alert.alert("Location refreshed", `Distance to site: ${Math.round(d)} m`);
                  } else {
                    Alert.alert("Missing site coords", "Site coordinates are not set.");
                  }
                } catch (e) {
                  console.warn("refresh location failed", e);
                  Alert.alert("Error", "Could not refresh location.");
                }
              }}
              style={{
                width: 48,
                height: 44,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#111827",
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "700" }}>⟳</Text>
            </TouchableOpacity>
          </View>

          {/* Capture button */}
          <View style={{ flexDirection: "row", marginBottom: 12 }}>
            <TouchableOpacity
              onPress={captureMedia}
              disabled={!isNearSite || mediaItems.length >= MAX_MEDIA_ITEMS || loadingLocation}
              style={{
                flex: 1,
                height: 48,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: !isNearSite || mediaItems.length >= MAX_MEDIA_ITEMS ? "#9ca3af" : "#2b8aef",
                marginRight: 8,
              }}
            >
              {loadingLocation ? <ActivityIndicator color="#fff" /> : <Text style={{ color: "#fff", fontWeight: "700" }}>Capture Photo / Video</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                // clear siteCoords (if user wants)
                Alert.alert("Remove site", "Remove the site location from this project?", [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Remove",
                    style: "destructive",
                    onPress: () => {
                      setSiteCoords(null);
                      setIsNearSite(false);
                      Alert.alert("Site removed", "Site coordinates cleared. Capture disabled until a site is set.");
                    },
                  },
                ]);
              }}
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#ef4444",
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "700" }}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Thumbnails */}
          <View style={{ marginTop: 8 }}>
            <Text style={{ fontSize: 12, color: "#6b7280", marginBottom: 8 }}>Captured items</Text>
            {mediaItems.length === 0 ? (
              <View style={{ padding: 12, borderRadius: 10, backgroundColor: "#f3f4f6" }}>
                <Text style={{ color: "#6b7280" }}>No photos or videos yet.</Text>
              </View>
            ) : (
              <FlatList
                horizontal
                data={mediaItems}
                keyExtractor={(i) => i.id}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <View style={{ width: 140, marginRight: 10 }}>
                    <View style={{ borderRadius: 10, overflow: "hidden", height: 100, backgroundColor: "#000" }}>
                      {item.mediaType === "image" ? (
                        <Image source={{ uri: item.uri }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
                      ) : (
                        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                          <Text style={{ color: "#fff" }}>VIDEO</Text>
                        </View>
                      )}
                    </View>

                    <View style={{ marginTop: 6 }}>
                      <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: "600" }}>
                        {item.mediaType.toUpperCase()}
                      </Text>
                      <Text numberOfLines={1} style={{ fontSize: 11, color: "#6b7280" }}>
                        {new Date(item.timestamp).toLocaleString()}
                      </Text>
                      <Text numberOfLines={1} style={{ fontSize: 11, color: "#6b7280" }}>
                        {item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
                      </Text>

                      <View style={{ flexDirection: "row", marginTop: 6 }}>
                        <TouchableOpacity
                          onPress={() => {
                            Alert.alert("Remove", "Remove this item?", [
                              { text: "Cancel", style: "cancel" },
                              { text: "Remove", style: "destructive", onPress: () => removeMedia(item.id) },
                            ]);
                          }}
                          style={{
                            backgroundColor: "#ef4444",
                            flex: 1,
                            height: 36,
                            borderRadius: 8,
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Text style={{ color: "#fff", fontWeight: "700" }}>Remove</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                )}
              />
            )}
          </View>

          {/* Location preview (map or coords) */}
          <View style={{ marginTop: 14 }}>
            <Text style={{ fontSize: 12, color: "#6b7280" }}>Last captured location</Text>
            {capturedLocation ? (
              <View style={{ marginTop: 8 }}>
                {MapView ? (
                  <View style={{ height: 180, borderRadius: 10, overflow: "hidden" }}>
                    <MapView
                      style={{ flex: 1 }}
                      initialRegion={{
                        latitude: capturedLocation.latitude,
                        longitude: capturedLocation.longitude,
                        latitudeDelta: 0.0025,
                        longitudeDelta: 0.0025,
                      }}
                      pointerEvents="none"
                    >
                      <Marker coordinate={capturedLocation} title={title} description={address ?? "Captured location"} />
                      {siteCoords && <Marker coordinate={{ latitude: siteCoords.latitude, longitude: siteCoords.longitude }} pinColor="blue" title="Site" />}
                    </MapView>
                  </View>
                ) : (
                  <View style={{ padding: 12, borderRadius: 10, backgroundColor: "#f8fafc" }}>
                    <Text style={{ fontSize: 13 }}>
                      {capturedLocation.latitude.toFixed(6)}, {capturedLocation.longitude.toFixed(6)}
                    </Text>
                    {address ? <Text style={{ fontSize: 12, color: "#6b7280", marginTop: 6 }}>{address}</Text> : null}
                    {siteCoords && (
                      <Text style={{ fontSize: 12, color: "#6b7280", marginTop: 6 }}>
                        Site: {siteCoords.latitude.toFixed(6)}, {siteCoords.longitude.toFixed(6)}
                      </Text>
                    )}
                  </View>
                )}
              </View>
            ) : (
              <View style={{ padding: 12, borderRadius: 10, backgroundColor: "#fff8f0" }}>
                <Text style={{ fontSize: 13, color: "#6b7280" }}>No captured location yet.</Text>
              </View>
            )}
          </View>

          {/* Status & actions */}
          <View style={{ marginTop: 16 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={{ fontSize: 14, fontWeight: "600" }}>Update status</Text>
              <Text style={{ fontWeight: "700", color: status === "Confirmed" ? "#16a34a" : status === "Pending" ? "#f59e0b" : "#6b7280" }}>
                {status}
              </Text>
            </View>

            <View style={{ flexDirection: "row", marginTop: 12 }}>
              <TouchableOpacity
                onPress={sendToBoss}
                disabled={uploading || mediaItems.length === 0}
                style={{
                  flex: 1,
                  height: 48,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: uploading || mediaItems.length === 0 ? "#9ca3af" : "#10b981",
                  marginRight: 8,
                }}
              >
                {uploading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: "#fff", fontWeight: "700" }}>Send to boss</Text>}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={bossConfirm}
                style={{
                  width: 120,
                  height: 48,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#111827",
                }}
              >
                <Text style={{ color: "#fff", fontWeight: "700" }}>Confirm (Demo)</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Footer details */}
        <View style={{ paddingHorizontal: 18, marginTop: 22, marginBottom: 36 }}>
          <Text style={{ fontSize: 12, color: "#6b7280", marginBottom: 6 }}>Project ID</Text>
          <Text style={{ fontSize: 15, fontWeight: "600", marginBottom: 14 }}>{id}</Text>

          <Text style={{ fontSize: 12, color: "#6b7280", marginBottom: 6 }}>Overview</Text>
          <Text style={{ fontSize: 14, color: "#374151" }}>
            Capture up to {MAX_MEDIA_ITEMS} photos or videos on-site. Each item stores coordinates and timestamp.
            Replace the `sendToBoss` implementation with your backend upload endpoint to persist media + metadata
            (payload now includes the site's coordinates).
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
