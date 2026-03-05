import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter } from "expo-router";

export default function PrayScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Guided Salah</Text>

      <Text style={styles.subtitle}>Learn prayer step by step</Text>

      <Pressable
        style={styles.button}
        onPress={() => router.push("/pray/select")}
      >
        <Text style={styles.buttonText}>Start Prayer Guide</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 34,
    color: "white",
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 16,
    color: "#94A3B8",
    marginTop: 10,
  },
  button: {
    marginTop: 40,
    backgroundColor: "#22C55E",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 10,
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
});
