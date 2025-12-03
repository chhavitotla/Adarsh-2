// screens/DashboardScreen.tsx
import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Switch,
  StatusBar,
  Image,
  Platform,
  Dimensions,
} from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useRouter } from "expo-router";
import { useLocalSearchParams } from "expo-router";

/** optional react-native-maps import (graceful fallback) */
let MapView: any = null;
let Marker: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const maps = require("react-native-maps");
  MapView = maps.default;
  Marker = maps.Marker;
} catch (e) {
  // react-native-maps not installed — fallback shown
}

const windowHeight = Dimensions.get("window").height;

const params = useLocalSearchParams();
const HARDCODED_USERNAME = (params?.name as string) ?? "Devansh";

/** Hard-coded tasks with coordinates - replace with real data */
type Task = {
  id: string;
  title: string;
  subtitle?: string;
  progress: number;
  latitude?: number;
  longitude?: number;
};

const HARD_CODED_TASKS: Task[] = [
  {
    id: "1",
    title: "Hostel Construction - Block A",
    subtitle: "Project Dashboard",
    progress: 75,
    latitude: 26.912434,
    longitude: 75.787270,
  },
  {
    id: "2",
    title: "Adash Gram Dev - Village B",
    subtitle: "Project Dashboard",
    progress: 35,
    latitude: 26.9150,
    longitude: 75.7800,
  },
  {
    id: "3",
    title: "Skill Dev Center - District C",
    subtitle: "Project Dashboard",
    progress: 90,
    latitude: 26.9200,
    longitude: 75.8000,
  },
];

const colorForPercent = (p: number) => {
  if (p >= 85) return "#2ecc71";
  if (p >= 60) return "#f1c40f";
  if (p >= 30) return "#f39c12";
  return "#e74c3c";
};

const CircularProgress: React.FC<{ size?: number; strokeWidth?: number; progress: number }> = ({
  size = 56,
  strokeWidth = 5,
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

const DashboardScreen: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(HARD_CODED_TASKS);
  const [liveMap, setLiveMap] = useState(true);
  const router = useRouter();

  useEffect(() => {
    StatusBar.setBarStyle(Platform.OS === "ios" ? "dark-content" : "light-content");
  }, []);

  // compute initial region (center of all coords)
  const initialRegion = useMemo(() => {
    const coords = tasks.filter((t) => t.latitude != null && t.longitude != null);
    if (coords.length === 0) {
      return {
        latitude: 26.912434,
        longitude: 75.787270,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
    }
    const avgLat = coords.reduce((s, c) => s + (c.latitude ?? 0), 0) / coords.length;
    const avgLng = coords.reduce((s, c) => s + (c.longitude ?? 0), 0) / coords.length;
    return {
      latitude: avgLat,
      longitude: avgLng,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    };
  }, [tasks]);

  // dedupe markers by coordinate string (avoid double markers if coords repeat)
  const markers = useMemo(() => {
    const seen = new Set<string>();
    const list: Task[] = [];
    tasks.forEach((t) => {
      if (t.latitude == null || t.longitude == null) return;
      const key = `${t.latitude.toFixed(6)}|${t.longitude.toFixed(6)}`;
      if (!seen.has(key)) {
        seen.add(key);
        list.push(t);
      } else {
        // If multiple tasks share exact coords, still include only one marker.
        // You can change this to aggregate info if desired.
      }
    });
    return list;
  }, [tasks]);

  const renderItem = ({ item }: { item: Task }) => {
    const ringColor = colorForPercent(item.progress);

    return (
      <TouchableOpacity
        onPress={() =>
          router.push({
            pathname: "/(tasks)/[id]",
            params: {
              id: item.id,
              title: item.title,
              progress: String(item.progress),
              siteLat: item.latitude ? String(item.latitude) : undefined,
              siteLng: item.longitude ? String(item.longitude) : undefined,
            },
          })
        }
        activeOpacity={0.85}
        className="flex-row items-center justify-between bg-white rounded-xl p-4"
        style={{
          shadowColor: "#000",
          shadowOpacity: 0.06,
          shadowRadius: 6,
          elevation: 2,
        }}
      >
        <View className="flex-1 pr-3">
          <Text className="text-[15px] font-semibold text-[#222]">{item.title}</Text>
          <Text className="text-[12px] text-gray-500 mt-1">{item.subtitle}</Text>
          {item.latitude != null && item.longitude != null ? (
            <Text className="text-[11px] text-gray-400 mt-1">{item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}</Text>
          ) : null}
        </View>

        <View className="w-14 h-14 items-center justify-center relative">
          <View className="absolute inset-0 items-center justify-center">
            <CircularProgress progress={item.progress} />
          </View>
          <View className="absolute inset-0 items-center justify-center">
            <Text className="text-[12px] font-bold" style={{ color: ringColor }}>{Math.round(item.progress)}%</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: "#246b4d",
        paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
      }}
    >
      <StatusBar backgroundColor="#2f8f63" barStyle="light-content" />

      {/* HEADER */}
      <View className="h-20 px-4 flex-row items-center justify-between bg-[#246b4d]">
        <View className="flex-row items-center">
          <Image source={require("../../assets/images/logo.png")} className="w-11 h-11 rounded-lg" resizeMode="contain" />
          <View className="ml-2">
            <Text className="text-white font-bold text-[16px]">AdarshSync</Text>
            <Text className="text-[#e6f6e9] text-[12px]">Hi, {HARDCODED_USERNAME}</Text>
          </View>
        </View>

        <TouchableOpacity onPress={() => alert("Logout disabled in demo")} className="w-9 h-9 rounded-lg bg-white/20 mr-2 items-center justify-center">
          <Text className="text-white font-bold">⋯</Text>
        </TouchableOpacity>
      </View>

      {/* CONTENT area (white) */}
      <View className="flex-1 bg-white">
        <View style={{ padding: 12 }}>
          <View className="flex-row justify-between items-center mb-3 px-1">
            <Text className="text-[15px] font-bold text-[#2b2b2b]">Project Dashboard</Text>
            <View className="flex-row items-center">
              <Text className="text-[12px] text-gray-500 mr-2">Live Map</Text>
              <Switch value={liveMap} onValueChange={setLiveMap} />
            </View>
          </View>

          {/* TASK LIST first */}
          <View>
            <FlatList
              data={tasks}
              keyExtractor={(i) => i.id}
              renderItem={renderItem}
              ItemSeparatorComponent={() => <View className="h-2" />}
              contentContainerStyle={{ paddingBottom: 12 }}
            />
          </View>

          {/* MAP below the tasks */}
          <View style={{ marginTop: 12 }}>
            {MapView && liveMap ? (
              <View style={{ height: Math.min(320, windowHeight * 0.45), borderRadius: 12, overflow: "hidden" }}>
                <MapView
                  style={{ flex: 1 }}
                  initialRegion={initialRegion}
                  showsUserLocation={true}
                  showsMyLocationButton={true}
                  toolbarEnabled={false}
                >
                  {markers.map((t) => (
                    <Marker
                      key={`${t.id}`}
                      coordinate={{ latitude: t.latitude!, longitude: t.longitude! }}
                      title={t.title}
                      description={t.subtitle}
                      onPress={() =>
                        router.push({
                          pathname: "/(tasks)/[id]",
                          params: {
                            id: t.id,
                            title: t.title,
                            progress: String(t.progress),
                            siteLat: t.latitude ? String(t.latitude) : undefined,
                            siteLng: t.longitude ? String(t.longitude) : undefined,
                          },
                        })
                      }
                    />
                  ))}
                </MapView>
              </View>
            ) : (
              <View className="h-44 rounded-xl overflow-hidden bg-[#e6ecea] items-center justify-center p-3">
                <Text className="text-sm text-gray-600 mb-2">Map preview unavailable</Text>
                <Text className="text-xs text-gray-500">Install react-native-maps to see an interactive map</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default DashboardScreen;
