// app/screens/forms/Form5.tsx

import React from "react";
import { View, Text } from "react-native";
import { Section, Card, InputField, AddButton, RemoveButton } from "./form6";

type WorkEntry = {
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

type Form5Props = {
  data: WorkEntry[];
  onAdd: () => void;
  onRemove: (id: number) => void;
  onChange: (id: number, field: string, value: string) => void;
};

const Form5: React.FC<Form5Props> = ({ data, onAdd, onRemove, onChange }) => {
  return (
    <Section title="Infrastructure Works (Format IV)">
      {data.map((w, i) => (
        <Card key={w.id}>
          <View className="flex-row justify-between items-center mb-2">
            <Text className="font-semibold text-gray-900">
              Work #{i + 1}
            </Text>
            <RemoveButton onPress={() => onRemove(w.id)} />
          </View>

          <InputField
            label="Work Name"
            required
            value={w.workName}
            onChangeText={(v) => onChange(w.id, "workName", v)}
          />

          <InputField
            label="Work Type"
            required
            value={w.workType}
            onChangeText={(v) => onChange(w.id, "workType", v)}
          />

          <InputField
            label="Location"
            value={w.location}
            onChangeText={(v) => onChange(w.id, "location", v)}
          />

          <InputField
            label="Estimated Cost"
            required
            keyboardType="numeric"
            value={w.estimatedCost}
            onChangeText={(v) => onChange(w.id, "estimatedCost", v)}
          />

          <InputField
            label="Funding Source"
            value={w.fundingSource}
            onChangeText={(v) => onChange(w.id, "fundingSource", v)}
          />

          <InputField
            label="Start Date"
            value={w.startDate}
            onChangeText={(v) => onChange(w.id, "startDate", v)}
          />

          <InputField
            label="Completion Date"
            value={w.completionDate}
            onChangeText={(v) => onChange(w.id, "completionDate", v)}
          />

          <InputField
            label="Status"
            value={w.status}
            onChangeText={(v) => onChange(w.id, "status", v)}
          />

          <InputField
            label="Beneficiaries"
            value={w.beneficiaries}
            onChangeText={(v) => onChange(w.id, "beneficiaries", v)}
          />

          <InputField
            label="Remarks"
            multiline
            value={w.remarks}
            onChangeText={(v) => onChange(w.id, "remarks", v)}
          />
        </Card>
      ))}

      <AddButton label="Add Infrastructure Work" onPress={onAdd} />
    </Section>
  );
};

export default Form5;
