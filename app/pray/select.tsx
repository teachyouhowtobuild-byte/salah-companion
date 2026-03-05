import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;

export default function PrayerSelectScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose a Prayer</Text>
      <Text style={styles.subtitle}>Select one to begin your guided salah.</Text>

      <View style={styles.list}>
        {PRAYERS.map((prayer) => (
          <Pressable
            key={prayer}
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() =>
              router.push({
                pathname: "/pray/overview",
                params: { prayer },
              })
            }
          >
            <Text style={styles.cardText}>{prayer}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
    paddingHorizontal: 20,
    paddingTop: 72,
  },
  title: {
    fontSize: 28,
    color: "white",
    fontWeight: "700",
  },
  subtitle: {
    marginTop: 10,
    fontSize: 16,
    color: "#94A3B8",
  },
  list: {
    marginTop: 28,
    gap: 12,
  },
  card: {
    backgroundColor: "#111827",
    borderColor: "#1F2937",
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  cardPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.99 }],
  },
  cardText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});
