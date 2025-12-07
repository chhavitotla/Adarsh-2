// app/screens/VdpFormScreen.tsx
import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Platform,
  Alert,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const VDP_SUBMITTED_KEY_PREFIX = "adarshsync_vdp_submitted_";
const API_BASE_URL = "https://backendpmajay.vercel.app/";
const VDP_SUBMIT_URL = `${API_BASE_URL}/village/vdp/submit`;

type Format1Data = {
  villageName: string;
  gramPanchayat: string;
  block: string;
  district: string;
  state: string;
  pincode: string;
  totalPopulation: string;
  totalHouseholds: string;
  scPopulation: string;
  stPopulation: string;
  totalArea: string;
  cultivableArea: string;
  forestArea: string;
  wastelandArea: string;
  villageCategory: string;
  connectivityStatus: string;
  nearestTown: string;
  distanceFromTown: string;
};

type Format2Section = {
  [key: string]: string;
};

type Format2Data = {
  educationFacilities: Format2Section;
  healthFacilities: Format2Section;
  waterSupply: Format2Section;
  sanitation: Format2Section;
  roads: Format2Section;
  electricity: Format2Section;
  livelihoods: Format2Section;
};

type Format3AEntry = {
  id: number;
  headName: string;
  fatherName: string;
  category: string;
  household: string;
  familyMembers: string;
  annualIncome: string;
  landHolding: string;
  occupation: string;
  rationCard: string;
  bankAccount: string;
  schemes: string;
  needs: string;
};

type Format3BData = {
  totalBeneficiaries: string;
  scBeneficiaries: string;
  stBeneficiaries: string;
  obcBeneficiaries: string;
  generalBeneficiaries: string;
  belowPovertyLine: string;
  schemes: {
    pmay: string;
    ujjwala: string;
    swachBharat: string;
    mudra: string;
    others: string;
  };
  actionPlan: string;
};

type Format4Entry = {
  id: number;
  workName: string;
  workType: string;
  location: string;
  estimatedCost: string;
  fundingSource: string;
  startDate: string;
  completionDate: string;
  status: string;
  beneficiaries: string;
  remarks: string;
};

type FormData = {
  format1: Format1Data;
  format2: Format2Data;
  format3A: Format3AEntry[];
  format3B: Format3BData;
  format4: Format4Entry[];
};

const formats = [
  { key: "format1", label: "Format I" },
  { key: "format2", label: "Format II" },
  { key: "format3A", label: "Format III-A" },
  { key: "format3B", label: "Format III-B" },
  { key: "format4", label: "Format IV" },
] as const;

type FormatKey = (typeof formats)[number]["key"];

const VdpFormScreen: React.FC = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{
    villageId?: string;
    villageName?: string;
    villageCode?: string;
  }>();

  const [activeFormat, setActiveFormat] = useState<FormatKey>("format1");
  const [errors, setErrors] = useState<string[]>([]);
  const [showErrors, setShowErrors] = useState(false);

  const scrollRef = useRef<ScrollView | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    format1: {
      villageName: params.villageName ?? "",
      gramPanchayat: "",
      block: "",
      district: "",
      state: "",
      pincode: "",
      totalPopulation: "",
      totalHouseholds: "",
      scPopulation: "",
      stPopulation: "",
      totalArea: "",
      cultivableArea: "",
      forestArea: "",
      wastelandArea: "",
      villageCategory: "",
      connectivityStatus: "",
      nearestTown: "",
      distanceFromTown: "",
    },
    format2: {
      educationFacilities: {
        primarySchools: "",
        upperPrimarySchools: "",
        secondarySchools: "",
        anganwadiCenters: "",
        educationNeeds: "",
      },
      healthFacilities: {
        phc: "",
        subCenter: "",
        hospitals: "",
        healthNeeds: "",
      },
      waterSupply: {
        pipeWaterConnections: "",
        handPumps: "",
        openWells: "",
        waterNeeds: "",
      },
      sanitation: {
        householdsWithToilet: "",
        communityToilets: "",
        sanitationNeeds: "",
      },
      roads: { puccaRoads: "", kacchaRoads: "", roadNeeds: "" },
      electricity: {
        electrifiedHouseholds: "",
        streetLights: "",
        electricityNeeds: "",
      },
      livelihoods: {
        agricultureBased: "",
        selfEmployed: "",
        dailyWage: "",
        livelihoodNeeds: "",
      },
    },
    format3A: [],
    format3B: {
      totalBeneficiaries: "",
      scBeneficiaries: "",
      stBeneficiaries: "",
      obcBeneficiaries: "",
      generalBeneficiaries: "",
      belowPovertyLine: "",
      schemes: {
        pmay: "",
        ujjwala: "",
        swachBharat: "",
        mudra: "",
        others: "",
      },
      actionPlan: "",
    },
    format4: [],
  });

  // Track whether any input is focused so we can avoid accidental dismissals
  const [isInputFocused, setIsInputFocused] = useState(false);

  // ---------- helpers ----------

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const handleInputChange = (
    format: FormatKey,
    field: string,
    value: string,
    subField: string | null = null
  ) => {
    setFormData((prev) => {
      if (format === "format2" && subField) {
        return {
          ...prev,
          format2: {
            ...prev.format2,
            [field]: {
              ...(prev.format2 as any)[field],
              [subField]: value,
            },
          },
        };
      }

      if (format === "format3B" && field === "schemes" && subField) {
        return {
          ...prev,
          format3B: {
            ...prev.format3B,
            schemes: {
              ...prev.format3B.schemes,
              [subField]: value,
            },
          },
        };
      }

      return {
        ...prev,
        [format]: {
          ...(prev as any)[format],
          [field]: value,
        },
      };
    });
  };

  const addHouseholdEntry = () => {
    setFormData((prev) => ({
      ...prev,
      format3A: [
        ...prev.format3A,
        {
          id: Date.now(),
          headName: "",
          fatherName: "",
          category: "",
          household: "",
          familyMembers: "",
          annualIncome: "",
          landHolding: "",
          occupation: "",
          rationCard: "",
          bankAccount: "",
          schemes: "",
          needs: "",
        },
      ],
    }));
  };

  const addInfrastructureWork = () => {
    setFormData((prev) => ({
      ...prev,
      format4: [
        ...prev.format4,
        {
          id: Date.now(),
          workName: "",
          workType: "",
          location: "",
          estimatedCost: "",
          fundingSource: "",
          startDate: "",
          completionDate: "",
          status: "",
          beneficiaries: "",
          remarks: "",
        },
      ],
    }));
  };

  const removeEntry = (format: "format3A" | "format4", id: number) => {
    setFormData((prev) => ({
      ...prev,
      [format]: (prev as any)[format].filter(
        (item: { id: number }) => item.id !== id
      ),
    }));
  };

  const handleArrayInputChange = (
    format: "format3A" | "format4",
    id: number,
    field: string,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [format]: (prev as any)[format].map((item: any) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  // ---------- validation per format ----------

  const validateFormat = (format: FormatKey): boolean => {
    const errorList: string[] = [];

    if (format === "format1") {
      const requiredFormat1: (keyof Format1Data)[] = [
        "villageName",
        "gramPanchayat",
        "block",
        "district",
        "state",
      ];
      requiredFormat1.forEach((field) => {
        if (!formData.format1[field]) {
          errorList.push(
            `Format I: ${field.replace(/([A-Z])/g, " $1").trim()} is required`
          );
        }
      });
    }

    if (format === "format2") {
      Object.keys(formData.format2).forEach((sectionKey) => {
        const sectionData = (formData.format2 as any)[sectionKey] as Format2Section;
        const allEmpty = Object.values(sectionData).every((val) => !val);
        if (allEmpty) {
          errorList.push(
            `Format II: ${sectionKey
              .replace(/([A-Z])/g, " $1")
              .trim()} needs at least one field filled`
          );
        }
      });
    }

    if (format === "format3A") {
      if (formData.format3A.length === 0) {
        errorList.push(
          "Format III-A: At least one household entry is required"
        );
      } else {
        formData.format3A.forEach((h, i) => {
          if (!h.headName || !h.category || !h.familyMembers) {
            errorList.push(
              `Format III-A: Household #${
                i + 1
              } - Head Name, Category, and Family Members are required`
            );
          }
        });
      }
    }

    if (format === "format3B") {
      if (
        !formData.format3B.totalBeneficiaries ||
        !formData.format3B.actionPlan
      ) {
        errorList.push(
          "Format III-B: Total Beneficiaries and Action Plan are required"
        );
      }
    }

    if (format === "format4") {
      if (formData.format4.length === 0) {
        errorList.push(
          "Format IV: At least one infrastructure work entry is required"
        );
      } else {
        formData.format4.forEach((w, i) => {
          if (!w.workName || !w.workType || !w.estimatedCost) {
            errorList.push(
              `Format IV: Work #${
                i + 1
              } - Work Name, Type, and Estimated Cost are required`
            );
          }
        });
      }
    }

    setErrors(errorList);
    const ok = errorList.length === 0;
    if (!ok) {
      setShowErrors(true);
      scrollToTop();
    } else {
      setShowErrors(false);
    }
    return ok;
  };

  const validateAllFormats = () => {
    let allOk = true;
    (formats.map((f) => f.key) as FormatKey[]).forEach((f) => {
      if (!validateFormat(f) && allOk) {
        allOk = false;
      }
    });
    return allOk;
  };

  // ---------- navigation between formats ----------

  const currentIndex = formats.findIndex((f) => f.key === activeFormat);

  const goToFormat = (targetKey: FormatKey) => {
    if (targetKey === activeFormat) return;

    const targetIndex = formats.findIndex((f) => f.key === targetKey);
    // moving backwards is always allowed
    if (targetIndex <= currentIndex) {
      setActiveFormat(targetKey);
      setShowErrors(false);
      return;
    }

    // moving forward: validate each step between
    for (let i = currentIndex; i < targetIndex; i++) {
      const fKey = formats[i].key as FormatKey;
      const ok = validateFormat(fKey);
      if (!ok) {
        return;
      }
    }
    setActiveFormat(targetKey);
    setShowErrors(false);
  };

  const handleNext = () => {
    const ok = validateFormat(activeFormat);
    if (!ok) return;

    if (currentIndex < formats.length - 1) {
      const nextKey = formats[currentIndex + 1].key as FormatKey;
      setActiveFormat(nextKey);
      setShowErrors(false);
      scrollToTop();
    }
  };

  const handlePrev = () => {
    if (currentIndex === 0) return;
    const prevKey = formats[currentIndex - 1].key as FormatKey;
    setActiveFormat(prevKey);
    setShowErrors(false);
    scrollToTop();
  };

  const handleSubmitAll = async () => {
    const ok = validateAllFormats();
    if (!ok) {
        Alert.alert("Validation Error", "Please fix the highlighted issues.");
        return;
    }

    setSubmitting(true);
    try {
        const villageId = (params.villageId as string) || "default";
        const villageCode = (params.villageCode as string) || null;
        const villageName =
        (params.villageName as string) || formData.format1.villageName;

        const payload = {
        villageId,
        villageCode,
        villageName,
        ...formData, // if your backend wants separate fields, split this out
        };
        console.log(payload)
        const res = await fetch(VDP_SUBMIT_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        });

        if (!res.ok) {
        const txt = await res.text().catch(() => null);
        let msg = `Submit failed (${res.status})`;
        try {
            const json = txt ? JSON.parse(txt) : null;
            if (json?.message) msg = json.message;
        } catch {}
        throw new Error(msg);
        }

        // ✅ Mark that VDP has been submitted (per village) only after success
        try {
        const key = VDP_SUBMITTED_KEY_PREFIX + villageId;
        await AsyncStorage.setItem(key, "true");
        } catch (e) {
        console.warn("Failed to persist VDP submission flag", e);
        }

        console.log("Final VDP form data submitted:", formData);
        Alert.alert(
        "VDP Submitted",
        "All formats are valid and the VDP has been submitted."
        );

        router.replace("/screens/VdpDashboard");
    } catch (e: any) {
        console.warn("Failed to submit VDP", e);
        Alert.alert(
        "Submit failed",
        e?.message ?? "Could not submit VDP. Please try again."
        );
    } finally {
        setSubmitting(false);
    }
    };


  // ---------- UI helpers ----------

  // Memoized Field component to avoid remounts that can steal focus.
  const Field = React.useMemo(
    () =>
      React.memo(
        ({
          label,
          value,
          onChangeText,
          required,
          multiline,
          keyboardType,
        }: {
          label: string;
          value: string;
          onChangeText: (t: string) => void;
          required?: boolean;
          multiline?: boolean;
          keyboardType?:
            | "default"
            | "numeric"
            | "email-address"
            | "phone-pad"
            | "number-pad";
          disableScroll?: boolean;
        }) => (
          <View className="mb-3">
            <Text className="text-xs text-gray-700 mb-1">
              {label}
              {required && <Text className="text-red-500"> *</Text>}
            </Text>
            <TextInput
              value={value}
              onChangeText={onChangeText}
              multiline={multiline}
              keyboardType={keyboardType}
              textAlignVertical={multiline ? "top" : "center"}
              className={`${
                multiline ? "min-h-[70px]" : "h-10"
              } px-3 rounded-lg border border-gray-300 bg-white text-gray-900`}
              placeholder={label}
              placeholderTextColor="#9AA0A6"
              // important tweaks:
              blurOnSubmit={false}
              // Don't change `scrollEnabled` per-input — let the ScrollView
              // manage scrolling. Also track focus to avoid accidental
              // dismissals when inputs are active.
              onFocus={() => setIsInputFocused(true)}
              onBlur={() => setIsInputFocused(false)}
            />
          </View>
        )
      ),
    []
  );

  // ---------- format-specific renderers ----------

  const renderFormat1 = () => (
    <View>
      <Text className="text-lg font-bold text-gray-900 mb-3">
        Basic Village Information
      </Text>

      <Field
        label="Village Name"
        disableScroll
        required
        value={formData.format1.villageName}
        onChangeText={(v) => handleInputChange("format1", "villageName", v)}
      />
      <Field
        label="Gram Panchayat"
        disableScroll
        required
        value={formData.format1.gramPanchayat}
        onChangeText={(v) => handleInputChange("format1", "gramPanchayat", v)}
      />
      <Field
        label="Block"
        disableScroll
        required
        value={formData.format1.block}
        onChangeText={(v) => handleInputChange("format1", "block", v)}
      />
      <Field
        label="District"
        required
        disableScroll
        value={formData.format1.district}
        onChangeText={(v) => handleInputChange("format1", "district", v)}
      />
      <Field
        label="State"
        disableScroll
        required
        value={formData.format1.state}
        onChangeText={(v) => handleInputChange("format1", "state", v)}
      />
      <Field
        label="Pincode"
        disableScroll
        value={formData.format1.pincode}
        keyboardType="numeric"
        onChangeText={(v) => handleInputChange("format1", "pincode", v)}
      />
      <Field
        label="Total Population"
        disableScroll
        value={formData.format1.totalPopulation}
        keyboardType="numeric"
        onChangeText={(v) => handleInputChange("format1", "totalPopulation", v)}
      />
      <Field
        label="Total Households"
        disableScroll
        value={formData.format1.totalHouseholds}
        keyboardType="numeric"
        onChangeText={(v) =>
          handleInputChange("format1", "totalHouseholds", v)
        }
      />
      <Field
        label="SC Population"
        disableScroll
        value={formData.format1.scPopulation}
        keyboardType="numeric"
        onChangeText={(v) => handleInputChange("format1", "scPopulation", v)}
      />
      <Field
        label="ST Population"
        disableScroll
        value={formData.format1.stPopulation}
        keyboardType="numeric"
        onChangeText={(v) => handleInputChange("format1", "stPopulation", v)}
      />
      <Field
        label="Total Area (ha)"
        disableScroll
        value={formData.format1.totalArea}
        keyboardType="numeric"
        onChangeText={(v) => handleInputChange("format1", "totalArea", v)}
      />
      <Field
        label="Cultivable Area (ha)"
        disableScroll
        value={formData.format1.cultivableArea}
        keyboardType="numeric"
        onChangeText={(v) =>
          handleInputChange("format1", "cultivableArea", v)
        }
      />
      <Field
        label="Forest Area (ha)"
        disableScroll
        value={formData.format1.forestArea}
        keyboardType="numeric"
        onChangeText={(v) => handleInputChange("format1", "forestArea", v)}
      />
      <Field
        label="Wasteland Area (ha)"
        disableScroll
        value={formData.format1.wastelandArea}
        keyboardType="numeric"
        onChangeText={(v) =>
          handleInputChange("format1", "wastelandArea", v)
        }
      />
      <Field
        label="Village Category"
        disableScroll
        value={formData.format1.villageCategory}
        onChangeText={(v) =>
          handleInputChange("format1", "villageCategory", v)
        }
      />
      <Field
        label="Connectivity Status"
        disableScroll
        value={formData.format1.connectivityStatus}
        onChangeText={(v) =>
          handleInputChange("format1", "connectivityStatus", v)
        }
      />
      <Field
        label="Nearest Town"
        disableScroll
        value={formData.format1.nearestTown}
        onChangeText={(v) => handleInputChange("format1", "nearestTown", v)}
      />
      <Field
        label="Distance from Town (km)"
        disableScroll
        value={formData.format1.distanceFromTown}
        keyboardType="numeric"
        onChangeText={(v) =>
          handleInputChange("format1", "distanceFromTown", v)
        }
      />
    </View>
  );

  const renderFormat2Section = (
    title: string,
    sectionKey: keyof Format2Data
  ) => {
    const section = formData.format2[sectionKey] as Format2Section;
    return (
      <View className="mb-4">
        <Text className="text-sm font-semibold text-gray-900 mb-2">
          {title}
        </Text>
        {Object.keys(section).map((fieldKey) => (
          <Field
            key={fieldKey}
            label={fieldKey.replace(/([A-Z])/g, " $1").trim()}
            value={section[fieldKey]}
            onChangeText={(v) =>
              handleInputChange("format2", sectionKey as string, v, fieldKey)
            }
          />
        ))}
      </View>
    );
  };

  const renderFormat2 = () => (
    <View>
      <Text className="text-lg font-bold text-gray-900 mb-3">
        Basic Infrastructure & Services
      </Text>
      {renderFormat2Section("Education Facilities", "educationFacilities")}
      {renderFormat2Section("Health Facilities", "healthFacilities")}
      {renderFormat2Section("Water Supply", "waterSupply")}
      {renderFormat2Section("Sanitation", "sanitation")}
      {renderFormat2Section("Roads", "roads")}
      {renderFormat2Section("Electricity", "electricity")}
      {renderFormat2Section("Livelihoods", "livelihoods")}
    </View>
  );

  const renderFormat3A = () => (
    <View>
      <Text className="text-lg font-bold text-gray-900 mb-3">
        Household-Level Details (Format III-A)
      </Text>

      {formData.format3A.map((h, idx) => (
        <View
          key={h.id}
          className="mb-4 bg-white border border-gray-200 rounded-xl p-3"
        >
          <View className="flex-row justify-between items-center mb-2">
            <Text className="font-semibold text-gray-900">
              Household #{idx + 1}
            </Text>
            <TouchableOpacity onPress={() => removeEntry("format3A", h.id)}>
              <Text className="text-xs text-red-600">Remove</Text>
            </TouchableOpacity>
          </View>

          <Field
            label="Head Name"
            disableScroll
            required
            value={h.headName}
            onChangeText={(v) =>
              handleArrayInputChange("format3A", h.id, "headName", v)
            }
          />
          <Field
            label="Father Name"
            disableScroll
            value={h.fatherName}
            onChangeText={(v) =>
              handleArrayInputChange("format3A", h.id, "fatherName", v)
            }
          />
          <Field
            label="Category"
            disableScroll
            required
            value={h.category}
            onChangeText={(v) =>
              handleArrayInputChange("format3A", h.id, "category", v)
            }
          />
          <Field
            label="Household No."
            disableScroll
            value={h.household}
            onChangeText={(v) =>
              handleArrayInputChange("format3A", h.id, "household", v)
            }
          />
          <Field
            label="Family Members"
            required
            disableScroll
            keyboardType="numeric"
            value={h.familyMembers}
            onChangeText={(v) =>
              handleArrayInputChange("format3A", h.id, "familyMembers", v)
            }
          />
          <Field
            label="Annual Income"
            disableScroll
            keyboardType="numeric"
            value={h.annualIncome}
            onChangeText={(v) =>
              handleArrayInputChange("format3A", h.id, "annualIncome", v)
            }
          />
          <Field
            label="Land Holding"
            disableScroll
            value={h.landHolding}
            onChangeText={(v) =>
              handleArrayInputChange("format3A", h.id, "landHolding", v)
            }
          />
          <Field
            label="Occupation"
            disableScroll
            value={h.occupation}
            onChangeText={(v) =>
              handleArrayInputChange("format3A", h.id, "occupation", v)
            }
          />
          <Field
            label="Ration Card"
            disableScroll
            value={h.rationCard}
            onChangeText={(v) =>
              handleArrayInputChange("format3A", h.id, "rationCard", v)
            }
          />
          <Field
            label="Bank Account"
            disableScroll
            value={h.bankAccount}
            onChangeText={(v) =>
              handleArrayInputChange("format3A", h.id, "bankAccount", v)
            }
          />
          <Field
            label="Schemes Availed"
            disableScroll
            value={h.schemes}
            onChangeText={(v) =>
              handleArrayInputChange("format3A", h.id, "schemes", v)
            }
          />
          <Field
            label="Key Needs"
            multiline
            disableScroll
            value={h.needs}
            onChangeText={(v) =>
              handleArrayInputChange("format3A", h.id, "needs", v)
            }
          />
        </View>
      ))}

      <TouchableOpacity
        onPress={addHouseholdEntry}
        className="h-10 rounded-lg items-center justify-center border border-dashed border-[#1F3566]"
      >
        <Text className="text-[#1F3566] text-sm font-semibold">
          + Add Household Entry
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderFormat3B = () => (
    <View>
      <Text className="text-lg font-bold text-gray-900 mb-3">
        Beneficiaries Summary & Action Plan (Format III-B)
      </Text>

      <Field
        label="Total Beneficiaries"
        required
        disableScroll
        keyboardType="numeric"
        value={formData.format3B.totalBeneficiaries}
        onChangeText={(v) =>
          handleInputChange("format3B", "totalBeneficiaries", v)
        }
      />
      <Field
        label="SC Beneficiaries"
        keyboardType="numeric"
        disableScroll
        value={formData.format3B.scBeneficiaries}
        onChangeText={(v) =>
          handleInputChange("format3B", "scBeneficiaries", v)
        }
      />
      <Field
        label="ST Beneficiaries"
        keyboardType="numeric"
        disableScroll
        value={formData.format3B.stBeneficiaries}
        onChangeText={(v) =>
          handleInputChange("format3B", "stBeneficiaries", v)
        }
      />
      <Field
        label="OBC Beneficiaries"
        disableScroll
        keyboardType="numeric"
        value={formData.format3B.obcBeneficiaries}
        onChangeText={(v) =>
          handleInputChange("format3B", "obcBeneficiaries", v)
        }
      />
      <Field
        label="General Beneficiaries"
        keyboardType="numeric"
        disableScroll
        value={formData.format3B.generalBeneficiaries}
        onChangeText={(v) =>
          handleInputChange("format3B", "generalBeneficiaries", v)
        }
      />
      <Field
        label="Below Poverty Line (BPL)"
        keyboardType="numeric"
        disableScroll
        value={formData.format3B.belowPovertyLine}
        onChangeText={(v) =>
          handleInputChange("format3B", "belowPovertyLine", v)
        }
      />

      <Text className="text-sm font-semibold text-gray-900 mb-2 mt-1">
        Key Schemes Coverage
      </Text>
      <Field
        label="PMAY"
        disableScroll
        value={formData.format3B.schemes.pmay}
        onChangeText={(v) =>
          handleInputChange("format3B", "schemes", v, "pmay")
        }
      />
      <Field
        label="Ujjwala"
        disableScroll
        value={formData.format3B.schemes.ujjwala}
        onChangeText={(v) =>
          handleInputChange("format3B", "schemes", v, "ujjwala")
        }
      />
      <Field
        label="Swachh Bharat"
        disableScroll
        value={formData.format3B.schemes.swachBharat}
        onChangeText={(v) =>
          handleInputChange("format3B", "schemes", v, "swachBharat")
        }
      />
      <Field
        label="Mudra"
        disableScroll
        value={formData.format3B.schemes.mudra}
        onChangeText={(v) =>
          handleInputChange("format3B", "schemes", v, "mudra")
        }
      />
      <Field
        label="Others"
        disableScroll
        value={formData.format3B.schemes.others}
        onChangeText={(v) =>
          handleInputChange("format3B", "schemes", v, "others")
        }
      />

      <Field
        label="Action Plan"
        required
        disableScroll
        multiline
        value={formData.format3B.actionPlan}
        onChangeText={(v) =>
          handleInputChange("format3B", "actionPlan", v)
        }
      />
    </View>
  );

  const renderFormat4 = () => (
    <View>
      <Text className="text-lg font-bold text-gray-900 mb-3">
        Infrastructure Works (Format IV)
      </Text>

      {formData.format4.map((w, idx) => (
        <View
          key={w.id}
          className="mb-4 bg-white border border-gray-200 rounded-xl p-3"
        >
          <View className="flex-row justify-between items-center mb-2">
            <Text className="font-semibold text-gray-900">
              Work #{idx + 1}
            </Text>
            <TouchableOpacity onPress={() => removeEntry("format4", w.id)}>
              <Text className="text-xs text-red-600">Remove</Text>
            </TouchableOpacity>
          </View>

          <Field
            label="Work Name"
            required
            disableScroll
            value={w.workName}
            onChangeText={(v) =>
              handleArrayInputChange("format4", w.id, "workName", v)
            }
          />
          <Field
            label="Work Type"
            required
            disableScroll
            value={w.workType}
            onChangeText={(v) =>
              handleArrayInputChange("format4", w.id, "workType", v)
            }
          />
          <Field
            label="Location"
            disableScroll
            value={w.location}
            onChangeText={(v) =>
              handleArrayInputChange("format4", w.id, "location", v)
            }
          />
          <Field
            label="Estimated Cost"
            required
            disableScroll
            keyboardType="numeric"
            value={w.estimatedCost}
            onChangeText={(v) =>
              handleArrayInputChange("format4", w.id, "estimatedCost", v)
            }
          />
          <Field
            label="Funding Source"
            disableScroll
            value={w.fundingSource}
            onChangeText={(v) =>
              handleArrayInputChange("format4", w.id, "fundingSource", v)
            }
          />
          <Field
            label="Start Date"
            disableScroll
            value={w.startDate}
            onChangeText={(v) =>
              handleArrayInputChange("format4", w.id, "startDate", v)
            }
          />
          <Field
            label="Completion Date"
            disableScroll
            value={w.completionDate}
            onChangeText={(v) =>
              handleArrayInputChange("format4", w.id, "completionDate", v)
            }
          />
            <Field
            disableScroll
            label="Status"
            value={w.status}
            onChangeText={(v) =>
              handleArrayInputChange("format4", w.id, "status", v)
            }
          />
          <Field
            label="Beneficiaries"
            value={w.beneficiaries}
            disableScroll
            onChangeText={(v) =>
              handleArrayInputChange("format4", w.id, "beneficiaries", v)
            }
          />
          <Field
            label="Remarks"
            multiline
            disableScroll
            value={w.remarks}
            onChangeText={(v) =>
              handleArrayInputChange("format4", w.id, "remarks", v)
            }
          />
        </View>
      ))}

      <TouchableOpacity
        onPress={addInfrastructureWork}
        className="h-10 rounded-lg items-center justify-center border border-dashed border-[#1F3566]"
      >
        <Text className="text-[#1F3566] text-sm font-semibold">
          + Add Infrastructure Work
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderActiveFormat = () => {
    switch (activeFormat) {
      case "format1":
        return renderFormat1();
      case "format2":
        return renderFormat2();
      case "format3A":
        return renderFormat3A();
      case "format3B":
        return renderFormat3B();
      case "format4":
        return renderFormat4();
      default:
        return null;
    }
  };

  // ---------- main render ----------

  return (
    <SafeAreaView
      className={`flex-1 bg-gray-50 ${
        Platform.OS === "android" ? "pt-4" : ""
      }`}
    >
      <StatusBar
        backgroundColor="#1F3566"
        barStyle="light-content"
      />

      {/* Header with title + tabs */}
      <View className="bg-[#1F3566] px-5 pt-3 pb-2">
        <Text className="text-white text-xl font-bold">
          Village Development Plan (VDP)
        </Text>
        <Text className="text-indigo-100 text-xs mt-1">
          Adarsh Gram Yojana – Format I to IV
        </Text>

        {/* Tabs */}
        <View className="flex-row mt-3 bg-white rounded-t-xl overflow-hidden">
          {formats.map((f, idx) => {
            const isActive = activeFormat === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                onPress={() => goToFormat(f.key as FormatKey)}
                className={`flex-1 py-2 items-center justify-center border-b ${
                  isActive ? "border-[#1F3566]" : "border-gray-200"
                }`}
              >
                <Text
                  className={`text-xs ${
                    isActive ? "text-[#1F3566] font-semibold" : "text-gray-600"
                  }`}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        className="flex-1 px-5 pt-3"
        keyboardShouldPersistTaps="always"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "none"}
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        {/* Village info strip */}
        <View className="mb-3">
          <Text className="text-xs text-gray-500">
            Village:{" "}
            <Text className="font-semibold text-gray-800">
              {(params.villageName ?? formData.format1.villageName) || "—"}
            </Text>{" "}
            {params.villageCode ? `| Code: ${params.villageCode}` : ""}{" "}
            {params.villageId ? `| ID: ${params.villageId}` : ""}
          </Text>
        </View>

        {/* error box */}
        {showErrors && errors.length > 0 && (
          <View className="mb-3 bg-red-50 border border-red-300 rounded-lg p-3">
            <Text className="text-xs font-semibold text-red-700 mb-1">
              Please fix the following:
            </Text>
            {errors.map((err, i) => (
              <Text key={i} className="text-xs text-red-700">
                • {err}
              </Text>
            ))}
          </View>
        )}

        {renderActiveFormat()}
      </ScrollView>

      {/* bottom navigation buttons */}
      <View className="flex-row px-5 pb-3 pt-2 bg-white border-t border-gray-200">
        <TouchableOpacity
          onPress={handlePrev}
          disabled={currentIndex === 0}
          className={`flex-1 h-11 mr-2 rounded-lg items-center justify-center border ${
            currentIndex === 0
              ? "border-gray-200 bg-gray-100"
              : "border-gray-400 bg-white"
          }`}
        >
          <Text
            className={`text-sm ${
              currentIndex === 0 ? "text-gray-400" : "text-gray-700"
            }`}
          >
            Previous
          </Text>
        </TouchableOpacity>

        {currentIndex < formats.length - 1 ? (
          <TouchableOpacity
            onPress={handleNext}
            className="flex-1 h-11 ml-2 rounded-lg items-center justify-center bg-[#1F3566]"
          >
            <Text className="text-sm text-white font-semibold">Next</Text>
          </TouchableOpacity>
        ) : (
        <TouchableOpacity
            onPress={handleSubmitAll}
            disabled={submitting}
            className={`flex-1 h-11 ml-2 rounded-lg items-center justify-center ${
                submitting ? "bg-gray-400" : "bg-[#1F3566]"
            }`}
            >
            <Text className="text-sm text-white font-semibold">
                {submitting ? "Submitting..." : "Submit All Formats"}
            </Text>
        </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

export default VdpFormScreen;
