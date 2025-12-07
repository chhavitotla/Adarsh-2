// Adarsh/AdarshSync/app/screens/forms/Form6.tsx
import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  TextInputProps,
  GestureResponderEvent,
} from "react-native";

/**
 * Reusable components for VDP forms
 *
 * - Designed to be compatible with the original VdpFormScreen usage.
 * - Uses TypeScript prop typing so you won't get missing-prop errors.
 * - For styling we keep the same Tailwind-style className strings you used in the original file.
 *
 * NOTE: This file assumes your project supports `className` -> tailwind/native or similar,
 * as in your original code. If not, convert the className strings to StyleSheet styles.
 */

/* -------------------- InputField -------------------- */

type InputFieldProps = {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  required?: boolean;
  multiline?: boolean;
  keyboardType?: TextInputProps["keyboardType"];
  placeholder?: string;
  disableScroll?: boolean; // kept for interface parity with original Field
  onFocus?: () => void;
  onBlur?: () => void;
};

export const InputField: React.FC<InputFieldProps> = React.memo(
  ({
    label,
    value,
    onChangeText,
    required = false,
    multiline = false,
    keyboardType = "default",
    placeholder,
    disableScroll, // not used inside, kept for compatibility
    onFocus,
    onBlur,
  }) => {
    return (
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
          className={`${multiline ? "min-h-[70px]" : "h-10"} px-3 rounded-lg border border-gray-300 bg-white text-gray-900`}
          placeholder={placeholder ?? label}
          placeholderTextColor="#9AA0A6"
          blurOnSubmit={false}
          onFocus={onFocus}
          onBlur={onBlur}
        />
      </View>
    );
  }
);

/* -------------------- Section -------------------- */

type SectionProps = {
  title: string;
  children: React.ReactNode;
  subtitle?: string | React.ReactNode;
};

export const Section: React.FC<SectionProps> = ({ title, children, subtitle }) => {
  return (
    <View className="mb-5">
      <Text className="text-lg font-bold text-gray-900 mb-1">{title}</Text>
      {subtitle ? <Text className="text-sm text-gray-600 mb-2">{subtitle}</Text> : null}
      {children}
    </View>
  );
};

/* -------------------- Card -------------------- */

type CardProps = {
  children: React.ReactNode;
  testID?: string;
};

export const Card: React.FC<CardProps> = ({ children, testID }) => {
  return (
    <View testID={testID} className="mb-4 bg-white border border-gray-200 rounded-xl p-3">
      {children}
    </View>
  );
};

/* -------------------- AddButton -------------------- */

type AddButtonProps = {
  label?: string;
  onPress?: (e: GestureResponderEvent) => void;
  testID?: string;
};

export const AddButton: React.FC<AddButtonProps> = ({ label = "Add", onPress, testID }) => {
  return (
    <TouchableOpacity
      testID={testID}
      onPress={onPress}
      className="h-10 rounded-lg items-center justify-center border border-dashed border-[#1F3566]"
    >
      <Text className="text-[#1F3566] text-sm font-semibold">+ {label}</Text>
    </TouchableOpacity>
  );
};

/* -------------------- RemoveButton -------------------- */

type RemoveButtonProps = {
  onPress?: (e: GestureResponderEvent) => void;
  label?: string;
  small?: boolean;
  testID?: string;
};

export const RemoveButton: React.FC<RemoveButtonProps> = ({
  onPress,
  label = "Remove",
  small = true,
  testID,
}) => {
  return (
    <TouchableOpacity testID={testID} onPress={onPress}>
      <Text className={small ? "text-xs text-red-600" : "text-sm text-red-600"}>{label}</Text>
    </TouchableOpacity>
  );
};

/* -------------------- Default export (optional) -------------------- */

const Form6 = {
  InputField,
  Section,
  Card,
  AddButton,
  RemoveButton,
};

export default Form6;
