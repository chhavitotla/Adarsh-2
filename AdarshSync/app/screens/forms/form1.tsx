// Adarsh/AdarshSync/app/screens/forms/Form1.tsx
import React from "react";
import { View } from "react-native";
import { InputField, Section } from "./form6";

export type Format1Data = {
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

type Props = {
  data?: Partial<Format1Data> | Format1Data; // allow partial while building the form
  onChange: (field: keyof Format1Data, value: string) => void;
};

const Form1: React.FC<Props> = ({ data = {}, onChange }) => {
  // safe getters with empty-string defaults so TextInput always receives a string
  const get = (k: keyof Format1Data) => (data && (data as any)[k]) ?? "";

  return (
    <Section title="Basic Village Information">
      <InputField
        label="Village Name"
        required
        value={get("villageName")}
        onChangeText={(v) => onChange("villageName", v)}
      />

      <InputField
        label="Gram Panchayat"
        required
        value={get("gramPanchayat")}
        onChangeText={(v) => onChange("gramPanchayat", v)}
      />

      <InputField
        label="Block"
        required
        value={get("block")}
        onChangeText={(v) => onChange("block", v)}
      />

      <InputField
        label="District"
        required
        value={get("district")}
        onChangeText={(v) => onChange("district", v)}
      />

      <InputField
        label="State"
        required
        value={get("state")}
        onChangeText={(v) => onChange("state", v)}
      />

      <InputField
        label="Pincode"
        keyboardType="numeric"
        value={get("pincode")}
        onChangeText={(v) => onChange("pincode", v)}
      />

      <InputField
        label="Total Population"
        keyboardType="numeric"
        value={get("totalPopulation")}
        onChangeText={(v) => onChange("totalPopulation", v)}
      />

      <InputField
        label="Total Households"
        keyboardType="numeric"
        value={get("totalHouseholds")}
        onChangeText={(v) => onChange("totalHouseholds", v)}
      />

      <InputField
        label="SC Population"
        keyboardType="numeric"
        value={get("scPopulation")}
        onChangeText={(v) => onChange("scPopulation", v)}
      />

      <InputField
        label="ST Population"
        keyboardType="numeric"
        value={get("stPopulation")}
        onChangeText={(v) => onChange("stPopulation", v)}
      />

      <InputField
        label="Total Area (ha)"
        keyboardType="numeric"
        value={get("totalArea")}
        onChangeText={(v) => onChange("totalArea", v)}
      />

      <InputField
        label="Cultivable Area (ha)"
        keyboardType="numeric"
        value={get("cultivableArea")}
        onChangeText={(v) => onChange("cultivableArea", v)}
      />

      <InputField
        label="Forest Area (ha)"
        keyboardType="numeric"
        value={get("forestArea")}
        onChangeText={(v) => onChange("forestArea", v)}
      />

      <InputField
        label="Wasteland Area (ha)"
        keyboardType="numeric"
        value={get("wastelandArea")}
        onChangeText={(v) => onChange("wastelandArea", v)}
      />

      <InputField
        label="Village Category"
        value={get("villageCategory")}
        onChangeText={(v) => onChange("villageCategory", v)}
      />

      <InputField
        label="Connectivity Status"
        value={get("connectivityStatus")}
        onChangeText={(v) => onChange("connectivityStatus", v)}
      />

      <InputField
        label="Nearest Town"
        value={get("nearestTown")}
        onChangeText={(v) => onChange("nearestTown", v)}
      />

      <InputField
        label="Distance From Town (km)"
        keyboardType="numeric"
        value={get("distanceFromTown")}
        onChangeText={(v) => onChange("distanceFromTown", v)}
      />
    </Section>
  );
};

export default React.memo(Form1);
