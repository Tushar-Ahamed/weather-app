import React, { useState } from "react";
import "./App.css";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  const API_KEY = "d0d3eed219316b96b41c8fb071ed65fb";

  const fetchSuggestions = async (query) => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`
      );
      const data = await res.json();
      setSuggestions(data);
    } catch (err) {
      console.error("Suggestion error:", err);
    }
  };

  const getWeather = async (name = city, lat, lon) => {
    try {
      setError("");
      let url = "";
      if (lat && lon) {
        url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
      } else {
        url = `https://api.openweathermap.org/data/2.5/weather?q=${name}&appid=${API_KEY}&units=metric`;
      }
      const response = await fetch(url);
      if (!response.ok) throw new Error("City not found");
      const data = await response.json();
      setWeather(data);
      setCity(name);
      setSuggestions([]);
    } catch (err) {
      setError("❌ City not found. Try again.");
      setWeather(null);
    }
  };

  const windDirection = (deg) => {
    const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return directions[Math.round(deg / 45) % 8];
  };

  return (
    <div className="app">
      <h1 className="title">🌍 Weather App</h1>

      <div className="search-box">
        <input
          type="text"
          placeholder="Enter city..."
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            fetchSuggestions(e.target.value);
          }}
        />
        <button onClick={() => getWeather(city)}>Search</button>
      </div>

      {/* ✅ Suggestions will show BELOW search bar */}
      {suggestions.length > 0 && (
        <ul className="suggestions">
          {suggestions.map((s, idx) => (
            <li
              key={idx}
              onClick={() =>
                getWeather(`${s.name}, ${s.country}`, s.lat, s.lon)
              }
            >
              {s.name}, {s.state ? s.state + ", " : ""}{s.country}
            </li>
          ))}
        </ul>
      )}

      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="weather-card">
          <h2>
            {weather.name}, {weather.sys.country}
          </h2>
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt="weather icon"
          />
          <p className="desc">{weather.weather[0].description}</p>
          <p className="temp">{weather.main.temp}°C</p>

          <div className="details">
            <p>🌡 Feels Like: {weather.main.feels_like}°C</p>
            <p>⬆ Max Temp: {weather.main.temp_max}°C</p>
            <p>⬇ Min Temp: {weather.main.temp_min}°C</p>
            <p>💧 Humidity: {weather.main.humidity}%</p>
            <p>
              💨 Wind: {weather.wind.speed} m/s{" "}
              {weather.wind.deg ? `(${windDirection(weather.wind.deg)})` : ""}
            </p>
            {weather.wind.gust && <p>💨 Gusts: {weather.wind.gust} m/s</p>}
            <p>📈 Pressure: {weather.main.pressure} hPa</p>
            <p>☁ Clouds: {weather.clouds.all}%</p>
            <p>🌫 Visibility: {weather.visibility / 1000} km</p>
            <p>
              🌅 Sunrise:{" "}
              {new Date(weather.sys.sunrise * 1000).toLocaleTimeString()}
            </p>
            <p>
              🌇 Sunset:{" "}
              {new Date(weather.sys.sunset * 1000).toLocaleTimeString()}
            </p>
            <p>
              🕑 Local Time:{" "}
              {new Date(
                Date.now() +
                  weather.timezone * 1000 -
                  new Date().getTimezoneOffset() * 60000
              ).toLocaleTimeString()}
            </p>
            <p>
              🗺 Lat: {weather.coord.lat}, Lon: {weather.coord.lon}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
