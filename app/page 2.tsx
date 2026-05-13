"use client";

import { useEffect, useState } from "react";

type WeatherData = {
  main?: {
    temp: number;
    feels_like: number;
    pressure: number;
    humidity: number;
  };
  wind?: {
    speed: number;
  };
};

function formatTime(hour: number) {
  const h = ((hour % 24) + 24) % 24;
  const suffix = h >= 12 ? "PM" : "AM";
  const display = h % 12 === 0 ? 12 : h % 12;
  return `${display}:00 ${suffix}`;
}

function getFakeTideData() {
  const now = new Date();
  const hour = now.getHours();

  const highTideHour = (6 + now.getDate()) % 12;
  const lowTideHour = (highTideHour + 6) % 24;

  const tideStrength = Math.round(
    50 + 50 * Math.sin(((hour - highTideHour) / 12) * Math.PI)
  );

  const moonDays = now.getDate() % 29;
  const moon =
    moonDays < 7
      ? "New"
      : moonDays < 14
      ? "Waxing"
      : moonDays < 21
      ? "Full"
      : "Waning";

  return {
    highTide: formatTime(highTideHour),
    lowTide: formatTime(lowTideHour),
    tideStrength,
    waveHeight: `${(0.4 + tideStrength / 100).toFixed(1)}m`,
    moon,
  };
}

export default function Home() {
  const [city, setCity] = useState("Gold Coast");
  const [search, setSearch] = useState("Gold Coast");
  const [weather, setWeather] = useState<WeatherData | null>(null);

  const tide = getFakeTideData();

  const windScore = weather?.wind?.speed
    ? Math.max(10, Math.round(40 - weather.wind.speed * 5))
    : 30;

  const pressureScore = weather?.main?.pressure
    ? weather.main.pressure >= 1012 && weather.main.pressure <= 1025
      ? 20
      : 10
    : 15;

  const tideScore = Math.round(tide.tideStrength * 0.35);

  const activityScore = Math.max(
    20,
    Math.min(95, windScore + pressureScore + tideScore)
  );

  async function fetchWeather() {
    try {
      const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;

      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city},AU&appid=${apiKey}&units=metric`
      );

      const data = await res.json();
      setWeather(data);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    fetchWeather();
  }, [city]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-400 via-blue-600 to-blue-950 text-white px-5 pt-8 pb-44">
      <section className="mx-auto max-w-md">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <h1 className="text-5xl font-black leading-none">
              Fish Activity
            </h1>

            <div className="mt-4 flex gap-2">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search location"
                className="flex-1 rounded-2xl bg-white/25 px-4 py-3 text-lg font-bold outline-none placeholder-white/70"
              />

              <button
                onClick={() => setCity(search)}
                className="rounded-2xl bg-white px-5 font-black text-blue-700"
              >
                Go
              </button>
            </div>

            <p className="mt-3 text-lg font-bold">📍 {city}, Australia</p>
          </div>

          <button className="h-14 w-14 rounded-full bg-white/25 text-2xl">
            📍
          </button>
        </div>

        <div className="mt-7 flex justify-between text-center">
          {["Sat", "Sun", "Mon", "Today", "Wed", "Thu", "Fri"].map((day, i) => (
            <div key={day} className={day === "Today" ? "text-white" : "text-white/55"}>
              <div className="text-2xl font-black">{9 + i}</div>
              <div className="text-sm font-black">{day}</div>
              {day === "Today" && (
                <div className="mx-auto mt-2 h-1 w-7 rounded-full bg-white" />
              )}
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center">
          <div className="flex h-56 w-56 items-center justify-center rounded-full border-[14px] border-white/70 shadow-2xl">
            <div className="text-center">
              <div className="text-7xl font-light">{activityScore}</div>
              <div className="text-2xl">★</div>
            </div>
          </div>

          <h2 className="mt-7 text-4xl font-black">
            {activityScore >= 70
              ? "High Fish Activity"
              : activityScore >= 45
              ? "Medium Fish Activity"
              : "Low Fish Activity"}
          </h2>

          <p className="mt-2 text-white/80">
            Best bite window: {tide.highTide} - {formatTime(new Date().getHours() + 2)}
          </p>
        </div>

        <div className="mt-8 rounded-3xl bg-white/15 p-5 backdrop-blur">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-2xl font-black">Today's Forecast</h3>
            <span className="rounded-full bg-white/25 px-3 py-1 text-sm">
              Live
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InfoCard
              title="Wind Speed"
              value={weather?.wind?.speed ? `${weather.wind.speed} m/s` : "--"}
            />

            <InfoCard
              title="Pressure"
              value={weather?.main?.pressure ? `${weather.main.pressure} hPa` : "--"}
            />

            <InfoCard
              title="Temperature"
              value={weather?.main?.temp ? `${Math.round(weather.main.temp)}°C` : "--"}
            />

            <InfoCard
              title="Humidity"
              value={weather?.main?.humidity ? `${weather.main.humidity}%` : "--"}
            />
          </div>
        </div>

        <div className="mt-6 rounded-3xl bg-white/20 p-5">
          <h3 className="mb-4 text-2xl font-black">Tide Info</h3>

          <div className="grid grid-cols-2 gap-4">
            <InfoCard title="High Tide" value={tide.highTide} />
            <InfoCard title="Low Tide" value={tide.lowTide} />
            <InfoCard title="Wave Height" value={tide.waveHeight} />
            <InfoCard title="Moon" value={tide.moon} />
          </div>
        </div>
      </section>

      <nav className="fixed bottom-5 left-1/2 w-[90%] max-w-md -translate-x-1/2 rounded-full bg-sky-100/90 px-6 py-4 text-blue-900 shadow-2xl backdrop-blur">
        <div className="flex justify-between text-center font-black">
          <button>
            🗺️
            <div className="text-xs">Map</div>
          </button>

          <button>
            📊
            <div className="text-xs">Forecast</div>
          </button>

          <button>
            🌊
            <div className="text-xs">Tides</div>
          </button>

          <button>
            👤
            <div className="text-xs">Me</div>
          </button>
        </div>
      </nav>
    </main>
  );
}

function InfoCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-3xl bg-white/20 p-5">
      <p className="text-white/70">{title}</p>
      <p className="mt-1 text-2xl font-black">{value}</p>
    </div>
  );
}