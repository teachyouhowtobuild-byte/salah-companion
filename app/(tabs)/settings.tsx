import { View, Text } from "react-native";

export default function SettingsScreen() {
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>Settings</Text>
      <Text style={{ marginTop: 10 }}>Audio speed defaults, auto-advance, and preferences.</Text>
    </View>
  );
}