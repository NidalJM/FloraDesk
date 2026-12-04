export async function loadPlants(list) {
    try {
        const response = await fetch("./data/plants.json");
        if (!response.ok) {
            throw new Error("Impossible de charger plants.json");
        }
        const data = await response.json();
        return data.plants;
    } catch (error) {
        console.error("Errreur lors du chargement des plantes: ", error);

    }
}

export async function fetchWeatherByCity(city) {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=fr&countryCode=MA`;
    const geoRes = await fetch(geoUrl);

    if (!geoRes.ok) {
        throw new Error(`Service indisponible (${geoRes.status})`)
    }

    const geoData = await geoRes.json();
    if(!geoData.results || geoData.results.length === 0) {
        throw new Error('Ville introuvable');
    }

    const {name, latitude, longitude} = geoData.results[0];

    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code&daily=precipitation_probability_max&forecast_days=1&timezone=auto`
    const weatherRes = await fetch(forecastUrl);

    if (!weatherRes.ok) {
        throw new Error(`Service indisponible (${weatherRes.status})`);
    }

    const weatherData = await weatherRes.json();

    return {
        city: name,
        temp: weatherData.current.temperature_2m,
        wind: weatherData.current.wind_speed_10m,
        precipitation: weatherData.current.precipitation,
        rainProb: weatherData.daily.precipitation_probability_max[0] ?? 0
    };
}