import { Redirect, useLocalSearchParams } from "expo-router";

type PrayerName = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

const PRAYERS: PrayerName[] = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

function isPrayerName(value: string): value is PrayerName {
  return PRAYERS.includes(value as PrayerName);
}

export default function PrayerGuideRedirectScreen() {
  const { prayer } = useLocalSearchParams<{ prayer?: string | string[] }>();
  const rawPrayer = Array.isArray(prayer) ? prayer[0] : prayer;
  const safePrayer: PrayerName =
    rawPrayer && isPrayerName(rawPrayer) ? rawPrayer : "Fajr";

  return (
    <Redirect href={{ pathname: "/pray/overview", params: { prayer: safePrayer } }} />
  );
}
