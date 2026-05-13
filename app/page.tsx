"use client";

import { useEffect, useState } from "react";

type WeatherData = {
  main?: {
    temp: number;
    humidity: number;
    pressure: number;
  };
  wind?: {
    speed: number;
  };
};

export default function Home() {
  const [city, setCity] = useState("Sydney");
  const [search, setSearch] = useState("Sydney");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);

  async function fetchWeather() {
    try {
      setLoading(true);

      const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;

      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city},AU&appid=${apiKey}&units=metric`
      );

      const data = await res.json();
      setWeather(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWeather();
  }, [city]);

  const activityScore = weather?.wind?.speed
    ? Math.max(20, Math.min(95, Math.round(90 - weather.wind.speed * 8)))
    : 30;

  const activityLabel =
    activityScore > 70
      ? "Excellent Fish Activity"
      : activityScore > 50
      ? "Medium Fish Activity"
      : "Low Fish Activity";

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-400 via-blue-600 to-blue-900 text-white flex flex-col items-center px-6 py-10">
      <div className="w-full max-w-md">
        <h1 className="text-5xl font-bold">Fish Activity</h1>

        <div className="mt-6 flex gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 rounded-2xl bg-white/20 p-4 outline-none placeholder:text-white/70"
            placeholder="Search city"
          />

          <button
            onClick={() => setCity(search)}
            className="rounded-2xl bg-white text-blue-700 px-6 font-bold shadow-lg transition hover:scale-105"
          >
            {loading ? "..." : "Go"}
          </button>
        </div>

        <p className="mt-4 text-lg font-semibold">📍 {city}, Australia</p>
      </div>

      <section className="mt-14 flex flex-col items-center">
        <div className="w-56 h-56 rounded-full border-[12px] border-white/50 flex items-center justify-center text-7xl font-light shadow-lg">
          {loading ? "..." : activityScore}
        </div>

        <h2 className="mt-8 text-5xl font-bold text-center">
          {loading ? "Loading..." : activityLabel}
        </h2>

        <p className="mt-3 text-white/80 text-lg">
          Best bite window: 7:00 AM - 3:00 PM
        </p>
      </section>

      <section
        id="map"
        className="mt-14 w-full max-w-md rounded-3xl bg-white/10 p-5 shadow-lg"
      >
        <h3 className="text-3xl font-bold">Fishing Map</h3>

        <div className="mt-5 rounded-3xl bg-blue-900/30 h-56 flex flex-col items-center justify-center text-center shadow-lg">
          <div className="text-6xl">🗺️</div>
          <p className="mt-4 text-2xl font-semibold">{city}</p>
          <p className="text-white/70 mt-2">Nearby fishing spots coming soon</p>
        </div>
      </section>

      <section
        id="forecast"
        className="mt-10 w-full max-w-md rounded-3xl bg-white/10 p-5 shadow-lg"
      >
        <div className="flex justify-between items-center">
          <h3 className="text-3xl font-bold">Today's Forecast</h3>
          <div className="rounded-full bg-white/20 px-4 py-1 text-sm">
            {loading ? "Loading" : "Live"}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-6">
          <InfoCard
            title="Wind Speed"
            value={loading ? "--" : `${weather?.wind?.speed?.toFixed(2) || "--"} m/s`}
          />
          <InfoCard
            title="Pressure"
            value={loading ? "--" : `${weather?.main?.pressure || "--"} hPa`}
          />
          <InfoCard
            title="Temperature"
            value={loading ? "--" : `${weather?.main?.temp || "--"}°C`}
          />
          <InfoCard
            title="Humidity"
            value={loading ? "--" : `${weather?.main?.humidity || "--"}%`}
          />
        </div>
      </section>

      <section
        id="tides"
        className="mt-10 w-full max-w-md rounded-3xl bg-white/10 p-5 shadow-lg"
      >
        <h3 className="text-3xl font-bold">Tide Info</h3>

        <div className="grid grid-cols-2 gap-4 mt-6">
          <InfoCard title="High Tide" value="7:00 AM" />
          <InfoCard title="Low Tide" value="1:00 PM" />
          <InfoCard title="Wave Height" value="0.4m" />
          <InfoCard title="Moon" value="Waxing" />
        </div>
      </section>

      <section
        id="me"
        className="mt-10 mb-36 w-full max-w-md rounded-3xl bg-white/10 p-5 shadow-lg"
      >
        <h3 className="text-3xl font-bold">My Spots</h3>
        <p className="mt-4 text-white/80">
          Save your favourite fishing locations here soon.
        </p>
      </section>

      <nav className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[92%] max-w-md rounded-full bg-white/80 p-4 shadow-lg">
        <div className="flex justify-between text-center text-blue-900">
          <TabButton
            icon="🗺️"
            label="Map"
            onClick={() =>
              document.getElementById("map")?.scrollIntoView({ behavior: "smooth" })
            }
          />
          <TabButton
            icon="📊"
            label="Forecast"
            onClick={() =>
              document.getElementById("forecast")?.scrollIntoView({ behavior: "smooth" })
            }
          />
          <TabButton
            icon="🌊"
            label="Tides"
            onClick={() =>
              document.getElementById("tides")?.scrollIntoView({ behavior: "smooth" })
            }
          />
          <TabButton
            icon="👤"
            label="Me"
            onClick={() =>
              document.getElementById("me")?.scrollIntoView({ behavior: "smooth" })
            }
          />
        </div>
      </nav>
    </main>
  );
}

function InfoCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-3xl bg-white/15 p-5 shadow-lg">
      <p className="text-white/70">{title}</p>
      <p className="mt-3 text-4xl font-bold">{value}</p>
    </div>
  );
}

function TabButton({
  icon,
  label,
  onClick,
}: {
  icon: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} className="transition hover:scale-105">
      <div className="text-3xl">{icon}</div>
      <div className="text-xs mt-1">{label}</div>
    </button>
  );
}