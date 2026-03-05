import { View, Text } from "react-native";

export default function WuduScreen() {
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>Wudu</Text>
      <Text style={{ marginTop: 10 }}>Step-by-step wudu guide will live here.</Text>
    </View>
  );
}