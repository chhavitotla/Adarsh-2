// app/screens/forms/Form4.tsx

import React from "react";
import { Section, InputField } from "./form6";

type Schemes = {
  pmay: string;
  ujjwala: string;
  swachBharat: string;
  mudra: string;
  others: string;
};

type Form4Data = {
  totalBeneficiaries: string;
  scBeneficiaries: string;
  stBeneficiaries: string;
  obcBeneficiaries: string;
  generalBeneficiaries: string;
  belowPovertyLine: string;
  schemes: Schemes;
  actionPlan: string;
};

type Form4Props = {
  data: Form4Data;
  onChange: (
    field: string,
    value: string,
    subField?: string
  ) => void;
};

const Form4: React.FC<Form4Props> = ({ data, onChange }) => {
  const S = data.schemes;

  return (
    <Section title="Beneficiaries Summary & Action Plan (Format III-B)">
      <InputField
        label="Total Beneficiaries"
        required
        keyboardType="numeric"
        value={data.totalBeneficiaries}
        onChangeText={(v) => onChange("totalBeneficiaries", v)}
      />

      <InputField
        label="SC Beneficiaries"
        keyboardType="numeric"
        value={data.scBeneficiaries}
        onChangeText={(v) => onChange("scBeneficiaries", v)}
      />

      <InputField
        label="ST Beneficiaries"
        keyboardType="numeric"
        value={data.stBeneficiaries}
        onChangeText={(v) => onChange("stBeneficiaries", v)}
      />

      <InputField
        label="OBC Beneficiaries"
        keyboardType="numeric"
        value={data.obcBeneficiaries}
        onChangeText={(v) => onChange("obcBeneficiaries", v)}
      />

      <InputField
        label="General Beneficiaries"
        keyboardType="numeric"
        value={data.generalBeneficiaries}
        onChangeText={(v) => onChange("generalBeneficiaries", v)}
      />

      <InputField
        label="Below Poverty Line (BPL)"
        keyboardType="numeric"
        value={data.belowPovertyLine}
        onChangeText={(v) => onChange("belowPovertyLine", v)}
      />

      {/* Schemes */}
      <InputField
        label="PMAY"
        value={S.pmay}
        onChangeText={(v) => onChange("schemes", v, "pmay")}
      />

      <InputField
        label="Ujjwala"
        value={S.ujjwala}
        onChangeText={(v) => onChange("schemes", v, "ujjwala")}
      />

      <InputField
        label="Swachh Bharat"
        value={S.swachBharat}
        onChangeText={(v) => onChange("schemes", v, "swachBharat")}
      />

      <InputField
        label="Mudra"
        value={S.mudra}
        onChangeText={(v) => onChange("schemes", v, "mudra")}
      />

      <InputField
        label="Others"
        value={S.others}
        onChangeText={(v) => onChange("schemes", v, "others")}
      />

      {/* Action Plan */}
      <InputField
        label="Action Plan"
        multiline
        required
        value={data.actionPlan}
        onChangeText={(v) => onChange("actionPlan", v)}
      />
    </Section>
  );
};

export default Form4;
