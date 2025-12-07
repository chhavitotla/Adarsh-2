// app/screens/forms/Form2.tsx

import React from "react";
import { View, Text } from "react-native";
import { InputField, Section } from "./form6";

type SectionData = { [key: string]: string };

type Form2Props = {
  data: {
    educationFacilities: SectionData;
    healthFacilities: SectionData;
    waterSupply: SectionData;
    sanitation: SectionData;
    roads: SectionData;
    electricity: SectionData;
    livelihoods: SectionData;
  };
  onChange: (
    section: string,
    field: string,
    value: string
  ) => void;
};

const renderSection = (
  title: string,
  sectionKey: string,
  section: SectionData,
  onChange: (section: string, field: string, value: string) => void
) => (
  <View className="mb-5">
    <Text className="text-sm font-semibold text-gray-900 mb-2">
      {title}
    </Text>

    {Object.keys(section).map((fieldKey) => (
      <InputField
        key={fieldKey}
        label={fieldKey.replace(/([A-Z])/g, " $1").trim()}
        value={section[fieldKey]}
        onChangeText={(v) => onChange(sectionKey, fieldKey, v)}
      />
    ))}
  </View>
);

const Form2: React.FC<Form2Props> = ({ data, onChange }) => {
  return (
    <Section title="Basic Infrastructure & Services">
      {renderSection(
        "Education Facilities",
        "educationFacilities",
        data.educationFacilities,
        onChange
      )}

      {renderSection(
        "Health Facilities",
        "healthFacilities",
        data.healthFacilities,
        onChange
      )}

      {renderSection(
        "Water Supply",
        "waterSupply",
        data.waterSupply,
        onChange
      )}

      {renderSection(
        "Sanitation",
        "sanitation",
        data.sanitation,
        onChange
      )}

      {renderSection(
        "Roads",
        "roads",
        data.roads,
        onChange
      )}

      {renderSection(
        "Electricity",
        "electricity",
        data.electricity,
        onChange
      )}

      {renderSection(
        "Livelihoods",
        "livelihoods",
        data.livelihoods,
        onChange
      )}
    </Section>
  );
};

export default Form2;
