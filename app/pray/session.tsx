import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
} from "react-native";
import { recordSessionComplete } from "./stats";

type PrayerName = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";
type SessionMode = "learn" | "practice";
type StepCategory = "Opening" | "Rak'ah Flow" | "Closing";

type Step = {
  id: string;
  category: StepCategory;
  title: string;
  doText: string;
  whyText: string;
  mistakes: string[];
  audioKey?: string;
};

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

function buildSessionSteps(prayer: PrayerName): Step[] {
  const steps: Step[] = [
    {
      id: "opening-settle",
      category: "Opening",
      title: "Settle and Begin",
      doText:
        "Stand calmly facing qiblah, gather focus, and begin with takbir as commonly taught.",
      whyText:
        "A composed start helps the rest of the prayer feel steady and intentional.",
      mistakes: [
        "Rushing into movement before feeling settled.",
        "Starting while attention is elsewhere.",
      ],
    },
  ];

  const rakahCount = RAKAH_COUNTS[prayer];

  for (let rakah = 1; rakah <= rakahCount; rakah += 1) {
    steps.push(
      {
        id: `r${rakah}-qiyam`,
        category: "Rak'ah Flow",
        title: `Rak'ah ${rakah}: Standing (Qiyam)`,
        doText:
          "Remain upright and balanced before recitation with a calm posture.",
        whyText:
          "Generally, stable posture supports focus and smoother movement.",
        mistakes: [
          "Leaning too much to one side.",
          "Moving too quickly to the next position.",
        ],
      },
      {
        id: `r${rakah}-recitation`,
        category: "Rak'ah Flow",
        title: `Rak'ah ${rakah}: Recitation`,
        doText:
          "Recite in a measured pace as commonly taught in your community.",
        whyText:
          "A steady pace can make recitation clearer and more attentive.",
        mistakes: [
          "Rushing words.",
          "Reciting so quietly that clarity is lost.",
        ],
      },
      {
        id: `r${rakah}-ruku`,
        category: "Rak'ah Flow",
        title: `Rak'ah ${rakah}: Ruku`,
        doText: "Bow into ruku with control and maintain balance briefly.",
        whyText:
          "Generally, controlled movement supports composure and rhythm.",
        mistakes: [
          "Dropping too quickly into the posture.",
          "Skipping a short pause.",
        ],
      },
      {
        id: `r${rakah}-rise`,
        category: "Rak'ah Flow",
        title: `Rak'ah ${rakah}: Standing After Ruku`,
        doText:
          "Return to standing and pause calmly before moving onward.",
        whyText:
          "This transition helps maintain a deliberate, unhurried flow.",
        mistakes: ["Moving directly down without settling upright."],
      },
      {
        id: `r${rakah}-sujud`,
        category: "Rak'ah Flow",
        title: `Rak'ah ${rakah}: Sujud`,
        doText:
          "Move into sujud gently and hold a balanced position as generally taught.",
        whyText:
          "A measured approach supports steadiness and mindful worship.",
        mistakes: [
          "Dropping into position abruptly.",
          "Holding unnecessary tension in shoulders.",
        ],
      },
      {
        id: `r${rakah}-sitting`,
        category: "Rak'ah Flow",
        title: `Rak'ah ${rakah}: Sitting`,
        doText: "Sit briefly between prostrations with a calm pause.",
        whyText: "The pause supports rhythm and smooth transitions.",
        mistakes: ["Turning the pause into a rushed transition."],
      },
      {
        id: `r${rakah}-second-sujud`,
        category: "Rak'ah Flow",
        title: `Rak'ah ${rakah}: Second Sujud`,
        doText:
          "Complete the second sujud, then rise for the next rak'ah or stay seated for closing.",
        whyText: "Clear transitions make the full sequence easier to follow.",
        mistakes: ["Standing before fully completing the position."],
      }
    );
  }

  steps.push(
    {
      id: "closing-tashahhud",
      category: "Closing",
      title: "Tashahhud",
      doText:
        "In the final sitting, recite tashahhud and related supplications as commonly taught.",
      whyText: "This final sitting provides a calm close to the recitation flow.",
      mistakes: ["Rushing through words without a measured pace."],
      audioKey: "tashahhud",
    },
    {
      id: "closing-salam",
      category: "Closing",
      title: "Salam",
      doText:
        "Conclude with salam in a manner generally taught by your school or local teacher.",
      whyText: "A calm ending helps complete the prayer with clarity.",
      mistakes: ["Ending abruptly without a brief composed pause."],
      audioKey: "salam",
    }
  );

  return steps;
}

function pressableStyle(baseStyle: object, pressedStyle: object) {
  return ({ pressed }: { pressed: boolean }) => [baseStyle, pressed && pressedStyle];
}

export default function PrayerSessionScreen() {
  const router = useRouter();
  const { prayer } = useLocalSearchParams<{ prayer?: string | string[] }>();

  const rawPrayer = Array.isArray(prayer) ? prayer[0] : prayer;
  const safePrayer: PrayerName =
    rawPrayer && isPrayerName(rawPrayer) ? rawPrayer : "Fajr";

  const steps = useMemo(() => buildSessionSteps(safePrayer), [safePrayer]);

  const [mode, setMode] = useState<SessionMode>("learn");
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [repeatPulse, setRepeatPulse] = useState(0);
  const [isSlow, setIsSlow] = useState(false);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const repeatAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

  useEffect(() => {
    setCurrentStepIndex(0);
    setIsCompleted(false);
    setMode("learn");
    setRepeatPulse(0);
    setIsSlow(false);
  }, [safePrayer]);

  const totalSteps = steps.length;
  const currentStep = steps[currentStepIndex] ?? steps[0];

  const targetProgress = isCompleted ? 1 : (currentStepIndex + 1) / totalSteps;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: targetProgress,
      duration: 260,
      useNativeDriver: false,
    }).start();
  }, [progressAnim, targetProgress]);

  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === totalSteps - 1;

  const triggerStepTransition = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  };

  const onChangeMode = (nextMode: SessionMode) => {
    if (mode === nextMode) {
      return;
    }
    triggerStepTransition();
    setMode(nextMode);
  };

  const onBack = () => {
    if (isCompleted) {
      triggerStepTransition();
      setIsCompleted(false);
      setCurrentStepIndex(totalSteps - 1);
      return;
    }

    if (isFirst) {
      return;
    }

    triggerStepTransition();
    setCurrentStepIndex((prev) => prev - 1);
  };

  const onNext = () => {
    if (isCompleted) {
      return;
    }

    if (isLast) {
      triggerStepTransition();
      recordSessionComplete();
      setIsCompleted(true);
      return;
    }

    triggerStepTransition();
    setCurrentStepIndex((prev) => prev + 1);
  };

  const onRepeatStep = () => {
    Animated.sequence([
      Animated.timing(repeatAnim, {
        toValue: 1.03,
        duration: 110,
        useNativeDriver: true,
      }),
      Animated.timing(repeatAnim, {
        toValue: 1,
        duration: 110,
        useNativeDriver: true,
      }),
    ]).start();

    setRepeatPulse((prev) => prev + 1);
  };

  const onRepeatSession = () => {
    triggerStepTransition();
    setCurrentStepIndex(0);
    setMode("learn");
    setIsCompleted(false);
    setRepeatPulse(0);
  };

  const onBackToPray = () => {
    router.push("/(tabs)/pray");
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{safePrayer} Session</Text>
          <Text style={styles.subtitle}>
            {isCompleted ? "Completed" : `Step ${currentStepIndex + 1} of ${totalSteps}`}
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0%", "100%"],
                }),
              },
            ]}
          />
        </View>

        {!isCompleted && (
          <View style={styles.modeRow}>
            <Pressable
              style={({ pressed }) => [
                styles.modeButton,
                mode === "learn" && styles.modeButtonActive,
                pressed && styles.pressed,
              ]}
              onPress={() => onChangeMode("learn")}
            >
              <Text style={[styles.modeText, mode === "learn" && styles.modeTextActive]}>
                Learn
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.modeButton,
                mode === "practice" && styles.modeButtonActive,
                pressed && styles.pressed,
              ]}
              onPress={() => onChangeMode("practice")}
            >
              <Text
                style={[styles.modeText, mode === "practice" && styles.modeTextActive]}
              >
                Practice
              </Text>
            </Pressable>
          </View>
        )}

        {isCompleted ? (
          <View style={styles.card}>
            <Text style={styles.category}>Finish</Text>
            <Text style={styles.stepTitle}>Completed Session</Text>
            <Text style={styles.bodyText}>
              You completed this guided {safePrayer} session. Repeat at a calm
              pace to build consistency over time.
            </Text>
          </View>
        ) : (
          <Animated.View style={[styles.card, { transform: [{ scale: repeatAnim }] }]}> 
            <Text style={styles.category}>{currentStep.category}</Text>
            <Text style={styles.stepTitle}>{currentStep.title}</Text>

            <Text style={styles.sectionTitle}>Do</Text>
            <Text style={styles.bodyText}>{currentStep.doText}</Text>

            {mode === "learn" ? (
              <>
                <Text style={styles.sectionTitle}>Why</Text>
                <Text style={styles.bodyText}>{currentStep.whyText}</Text>

                <Text style={styles.sectionTitle}>Common mistakes</Text>
                {currentStep.mistakes.map((mistake) => (
                  <Text key={mistake} style={styles.bulletText}>
                    • {mistake}
                  </Text>
                ))}
              </>
            ) : (
              <View style={styles.practiceRow}>
                <Pressable
                  style={pressableStyle(styles.neutralButtonSmall, styles.pressed)}
                  onPress={onRepeatStep}
                >
                  <Text style={styles.neutralButtonText}>Repeat step</Text>
                </Pressable>
                <Text style={styles.repeatsLabel}>Repeats: {repeatPulse}</Text>
              </View>
            )}
          </Animated.View>
        )}

        {!isCompleted && (
          <View style={styles.audioCard}>
            <View>
              <Text style={styles.sectionTitle}>Audio</Text>
              <Text style={styles.audioHint}>Audio coming soon</Text>
            </View>
            <View style={styles.audioRow}>
              <Pressable
                disabled
                style={({ pressed }) => [
                  styles.neutralButtonSmall,
                  styles.disabledButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.disabledText}>Play/Pause</Text>
              </Pressable>
              <Pressable
                disabled
                style={({ pressed }) => [
                  styles.neutralButtonSmall,
                  styles.disabledButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.disabledText}>Replay</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.neutralButtonSmall,
                  isSlow && styles.slowActive,
                  pressed && styles.pressed,
                ]}
                onPress={() => setIsSlow((prev) => !prev)}
              >
                <Text style={styles.neutralButtonText}>{isSlow ? "Slow On" : "Slow"}</Text>
              </Pressable>
            </View>
          </View>
        )}

        <View style={styles.controls}>
          {isCompleted ? (
            <>
              <Pressable
                style={pressableStyle(styles.neutralButton, styles.pressed)}
                onPress={onRepeatSession}
              >
                <Text style={styles.neutralButtonText}>Repeat session</Text>
              </Pressable>
              <Pressable
                style={pressableStyle(styles.primaryButton, styles.pressed)}
                onPress={onBackToPray}
              >
                <Text style={styles.primaryButtonText}>Back to Pray</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Pressable
                style={({ pressed }) => [
                  styles.neutralButton,
                  isFirst && styles.disabledButton,
                  pressed && styles.pressed,
                ]}
                onPress={onBack}
                disabled={isFirst}
              >
                <Text style={[styles.neutralButtonText, isFirst && styles.disabledText]}>
                  Back
                </Text>
              </Pressable>
              <Pressable
                style={pressableStyle(styles.primaryButton, styles.pressed)}
                onPress={onNext}
              >
                <Text style={styles.primaryButtonText}>{isLast ? "Finish" : "Next"}</Text>
              </Pressable>
            </>
          )}
        </View>

        <Text style={styles.noteText}>
          Accuracy Note: Commonly taught guidance is shown at a high level. Some
          details vary by school (madhhab) and local teaching.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  content: {
    padding: 20,
    gap: 12,
    paddingBottom: 28,
  },
  header: {
    marginBottom: 2,
  },
  title: {
    color: "white",
    fontSize: 28,
    fontWeight: "700",
  },
  subtitle: {
    marginTop: 6,
    color: "#94A3B8",
    fontSize: 15,
  },
  progressTrack: {
    height: 4,
    borderRadius: 999,
    backgroundColor: "#1F2937",
    overflow: "hidden",
  },
  progressFill: {
    height: 4,
    backgroundColor: "#22C55E",
  },
  modeRow: {
    flexDirection: "row",
    backgroundColor: "#111827",
    borderColor: "#1F2937",
    borderWidth: 1,
    borderRadius: 14,
    padding: 4,
    gap: 8,
  },
  modeButton: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: "center",
  },
  modeButtonActive: {
    backgroundColor: "#1F2937",
  },
  modeText: {
    color: "#94A3B8",
    fontSize: 13,
    fontWeight: "600",
  },
  modeTextActive: {
    color: "white",
  },
  card: {
    backgroundColor: "#111827",
    borderColor: "#1F2937",
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
    gap: 2,
  },
  category: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  stepTitle: {
    color: "white",
    fontSize: 26,
    fontWeight: "700",
    lineHeight: 32,
    marginBottom: 8,
  },
  sectionTitle: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 8,
    marginBottom: 4,
  },
  bodyText: {
    color: "#94A3B8",
    fontSize: 16,
    lineHeight: 24,
  },
  bulletText: {
    color: "#94A3B8",
    fontSize: 15,
    lineHeight: 22,
  },
  practiceRow: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  repeatsLabel: {
    color: "#94A3B8",
    fontSize: 13,
    fontWeight: "600",
  },
  audioCard: {
    backgroundColor: "#111827",
    borderColor: "#1F2937",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  audioHint: {
    marginTop: 4,
    color: "#94A3B8",
    fontSize: 13,
  },
  audioRow: {
    flexDirection: "row",
    gap: 8,
  },
  controls: {
    flexDirection: "row",
    gap: 12,
  },
  neutralButton: {
    flex: 1,
    backgroundColor: "#111827",
    borderColor: "#1F2937",
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
  },
  primaryButton: {
    flex: 1,
    backgroundColor: "#22C55E",
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
  },
  neutralButtonSmall: {
    backgroundColor: "#111827",
    borderColor: "#1F2937",
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  neutralButtonText: {
    color: "white",
    fontSize: 15,
    fontWeight: "600",
  },
  primaryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
  disabledButton: {
    opacity: 0.45,
  },
  disabledText: {
    color: "#94A3B8",
    fontSize: 15,
    fontWeight: "600",
  },
  slowActive: {
    borderColor: "#22C55E",
  },
  noteText: {
    color: "#94A3B8",
    fontSize: 12,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.99 }],
  },
});
