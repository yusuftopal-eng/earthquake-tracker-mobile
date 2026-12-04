# Deprem Takip — Turkey Earthquake Tracker

[![CI](https://github.com/yusuftopal-eng/earthquake-tracker-mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/yusuftopal-eng/earthquake-tracker-mobile/actions/workflows/ci.yml)
![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![License](https://img.shields.io/badge/license-MIT-green)

A React Native app that shows recent earthquakes in and around Turkey from **AFAD** (the Disaster and Emergency
Management Authority) — as a list, on a map, and sorted by distance from you.

![Screens in light mode](docs/screenshots/showcase-light.png)
![Screens in dark mode](docs/screenshots/showcase-dark.png)

## Features

- **Latest earthquakes**: last 24 hours, 7 or 30 days; minimum magnitude filter; search by province, district or region (works without Turkish characters); pull to refresh and automatic refresh every minute.
- **Summary**: number of events, the most active province and the strongest event in the selected range.
- **Map**: every event drawn on a Turkey map, sized and coloured by magnitude. Rendered with SVG from Natural Earth outlines — no map SDK, no API key, works offline and on the web.
- **Nearby**: events within 250 km of your location, nearest first, with distances. Location is requested only on that screen, only in the foreground, and never leaves the device.
- **Details**: time in Turkey time (TSİ) whatever the phone's time zone, depth, coordinates, nearest district, distance to you, open in Maps, share.
- **Resilient**: request timeout, readable Turkish error messages, last good data stays on screen when the network drops.
- Light and dark mode, accessible labels.

## How it works

```
AFAD API ──fetch──▶ api/afad.ts ──parseEvents──▶ Quake[] ──TanStack Query (cache, refetch)──▶ screens
  strings, UTC          URL builder, timeout        validated numbers, UTC times,
                        error mapping               duplicates resolved
```

| Detail | Handling |
|---|---|
| AFAD returns every number as a string and times **without a time zone** | Parsed and validated in one place; times are treated as UTC (verified against live data) and displayed in `Europe/Istanbul`. |
| Revised solutions arrive with the same `eventID` | The updated record replaces the original. |
| 30 days of all magnitudes is thousands of events | Magnitude and time window are sent to AFAD (`minmag`, `start`, `end`), not filtered after download. |
| AFAD sends no CORS headers | Native apps call it directly. The web build shows a bundled real AFAD snapshot (clearly labelled) unless `EXPO_PUBLIC_AFAD_URL` points to a proxy. |
| Distance | Haversine great-circle formula. |

## Project structure

```
src/
  app/(tabs)/        index (list), map, nearby
  app/quake/[id].tsx detail screen
  api/               AFAD client and data-source switch (live / sample)
  domain/            parsing, filtering, stats, distance, Turkish formatting — pure TypeScript
  components/        map (react-native-svg), rows, magnitude badge, filters, status banner
  data/              Turkey outline paths, AFAD sample snapshot
  hooks/ store/      query, location and clock hooks; persisted filter settings (Zustand)
```

## Getting started

```bash
npm install
npm start          # Expo Go on your phone, or press i / a for a simulator (live AFAD data)
npm run web        # browser (sample data, see above)
```

Checks:

```bash
npm run lint && npm run typecheck && npm test   # 17 Jest tests: parsing, API errors and timeouts, formatting, list screen
```

## Data source

Earthquake data: [AFAD Deprem Dairesi Başkanlığı](https://deprem.afad.gov.tr). Automatic solutions may be revised;
follow AFAD for official statements. Map outlines: [Natural Earth](https://www.naturalearthdata.com) (public domain).
This is an independent project and is not affiliated with AFAD.

---

## Türkçe özet

AFAD verisiyle Türkiye ve çevresindeki son depremleri liste, harita ve konuma göre uzaklık sırasıyla gösteren React Native (Expo) uygulaması.
Büyüklük ve zaman filtresi, il/ilçe araması, dakikada bir otomatik yenileme, Türkiye saatiyle (TSİ) zaman gösterimi, internet kesilince son verinin
korunması ve harita için API anahtarı gerektirmeyen SVG çizimi içerir. Konum yalnızca "Yakınımda" ekranında ve cihaz içinde kullanılır.
Çalıştırmak için: `npm install && npm start`.

## License

MIT
