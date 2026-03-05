import { View, Text } from "react-native";

export default function LearnScreen() {
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>Learn</Text>
      <Text style={{ marginTop: 10 }}>Learning path (Beginner → Advanced) will live here.</Text>
    </View>
  );
}