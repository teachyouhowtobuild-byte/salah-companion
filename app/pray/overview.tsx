import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { getStats, type PracticeStats } from "./stats";

type PrayerName = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

const PRAYERS: PrayerName[] = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

const RAKAH_COUNTS: Record<PrayerName, number> = {
  Fajr: 2,
  Dhuhr: 4,
  Asr: 4,
  Maghrib: 3,
  Isha: 4,
};

function isPrayerName(value: string): value is PrayerName {
  return PRAYERS.includes(value as PrayerName);
}

function formatLastPracticed(lastPracticedISO?: string): string {
  if (!lastPracticedISO) {
    return "Not yet";
  }

  const parsed = new Date(`${lastPracticedISO}T12:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    return "Not yet";
  }

  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export default function PrayerOverviewScreen() {
  const router = useRouter();
  const { prayer } = useLocalSearchParams<{ prayer?: string | string[] }>();
  const [stats, setStats] = useState<PracticeStats>(getStats());
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const rawPrayer = Array.isArray(prayer) ? prayer[0] : prayer;
  const safePrayer: PrayerName =
    rawPrayer && isPrayerName(rawPrayer) ? rawPrayer : "Fajr";

  const rakahCount = RAKAH_COUNTS[safePrayer];

  useFocusEffect(
    useCallback(() => {
      setStats(getStats());
    }, [])
  );

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 320,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const statsCards = useMemo(
    () => [
      {
        label: "Streak (Preview)",
        value: stats.streakPreview > 0 ? String(stats.streakPreview) : "0",
      },
      {
        label: "Last Practiced",
        value: formatLastPracticed(stats.lastPracticedISO),
      },
      {
        label: "Total Sessions",
        value: String(stats.totalSessions),
      },
    ],
    [stats.lastPracticedISO, stats.streakPreview, stats.totalSessions]
  );

  return (
    <Animated.View style={[styles.screen, { opacity: fadeAnim }]}> 
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <Text style={styles.title}>{safePrayer} Prayer</Text>
          <Text style={styles.subtitle}>A calm guided session</Text>
        </View>

        <View style={styles.statsRow}>
          {statsCards.map((card) => (
            <View key={card.label} style={styles.statCard}>
              <Text style={styles.statLabel}>{card.label}</Text>
              <Text style={styles.statValue}>{card.value}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.syncLabel}>Sync coming soon</Text>

        <View style={styles.mainCard}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Why this prayer</Text>
            <Text style={styles.bodyText}>
              {safePrayer} is part of the daily prayer rhythm and can support
              steady spiritual consistency over time.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Today you&apos;ll practice</Text>
            <Text style={styles.bullet}>• A calm opening and focused start</Text>
            <Text style={styles.bullet}>• A high-level {rakahCount} rak&apos;ah flow</Text>
            <Text style={styles.bullet}>• A clear, respectful closing sequence</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What you need</Text>
            <Text style={styles.bodyText}>
              If possible, begin with wudu and choose a quiet space so you can
              move and recite with attention.
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [styles.ctaButton, pressed && styles.pressed]}
          onPress={() =>
            router.push({
              pathname: "/pray/session",
              params: { prayer: safePrayer },
            })
          }
        >
          <Text style={styles.ctaText}>Start Guided Session</Text>
        </Pressable>

        <Text style={styles.noteText}>
          Some details vary by school (madhhab) and local teaching. For
          personalized guidance, consult a qualified teacher/local mosque.
        </Text>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  content: {
    padding: 20,
    gap: 14,
    paddingBottom: 28,
  },
  title: {
    color: "white",
    fontSize: 28,
    fontWeight: "700",
  },
  subtitle: {
    color: "#94A3B8",
    fontSize: 16,
    marginTop: 6,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#111827",
    borderColor: "#1F2937",
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    minHeight: 84,
    justifyContent: "space-between",
  },
  statLabel: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "600",
  },
  statValue: {
    color: "white",
    fontSize: 20,
    fontWeight: "700",
  },
  syncLabel: {
    color: "#94A3B8",
    fontSize: 12,
  },
  mainCard: {
    backgroundColor: "#111827",
    borderColor: "#1F2937",
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
    gap: 16,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  bodyText: {
    color: "#94A3B8",
    fontSize: 16,
    lineHeight: 24,
  },
  bullet: {
    color: "#94A3B8",
    fontSize: 15,
    lineHeight: 22,
  },
  ctaButton: {
    backgroundColor: "#22C55E",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  ctaText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
  noteText: {
    color: "#94A3B8",
    fontSize: 13,
    lineHeight: 19,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.99 }],
  },
});
