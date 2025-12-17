// Weather conditions mapping
const weatherConditionMap = {
    0: 'Clear sky', 0 : '☀️', 
    1: 'Mainly clear', 1: '🌤️',
    2: 'Partly cloudy',2: '⛅',
    3: 'Overcast',  3: '☁️', 
    45: 'Fog', 45: '🌫️',
    51: 'Drizzle: Light',51: '🌧️💧',
    53: 'Drizzle: Moderate', 53: '🌧️🌧️',
    55: 'Drizzle: Dense', 55: '🌧️🌧️🌧️',
    61: 'Rain: Light', 61: '🌦️',
    63: 'Rain: Moderate', 63: '🌧️', 
    65: 'Rain: Heavy', 65: '🌧️🌧️',
    80: 'Rain showers: Light', 80: '🌦️🌧️',
    81: 'Rain showers: Moderate', 81: '🌧️🌧️',
    82: 'Rain showers: Heavy', 82: '🌧️🌧️🌧️',
    95: 'Thunderstorm: Light',95: '⛈️', 
    96: 'Thunderstorm: Heavy', 96: '🌩️', 
};

function updateClock() {
    const currentTime = new Date().toLocaleString();
    document.getElementById('currentTime').textContent = `Current Date/Time: ${currentTime}`;
}

setInterval(updateClock, 1000);

updateClock();

async function fetchWeatherData(latitude, longitude) {
    const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=temperature_2m,cloud_cover,relative_humidity_2m,weathercode&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
    try {
        const response = await fetch(apiUrl);
        const data = await response.json();

        console.log('API Response:', data);

        if (data.error) {
            throw new Error(data.error.message);
        }

        displayWeatherData(data);
    } catch (error) {
        showErrorMessage(error.message);
    }
}

function displayWeatherData(data) {
    const latitude = localStorage.getItem('latitude');
    const longitude = localStorage.getItem('longitude');
    const locationName = localStorage.getItem('locationName');

    if (!latitude || !longitude || !locationName) {
        showErrorMessage("Location data is missing.");
        return;
    }

    const locationText = `${locationName ? locationName : `Latitude: ${latitude}, Longitude: ${longitude}`}`;
    document.getElementById('location').textContent = locationText;

    const currentTemperature = data.current_weather?.temperature || 'N/A';
    document.getElementById('currentTemperature').textContent = ` ${currentTemperature}°C`;

    const hourlyData = data.hourly;

    const hourlyForecastContainer = document.getElementById('hourlyForecast');
    hourlyForecastContainer.innerHTML = '<h3>Hourly Forecast:</h3>';

    hourlyData.time.forEach((time, index) => {
        const forecastTime = new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        const temp = hourlyData.temperature_2m[index];
        const weatherCode = hourlyData.weathercode[index];
        const condition = weatherConditionMap[weatherCode] || `Unknown condition (${weatherCode})`;

        const forecastDiv = document.createElement('div');
        forecastDiv.className = 'hourly-container';
        forecastDiv.innerHTML = `
            <p><strong>${forecastTime}</strong></p>
            <p>Temp: ${temp}°C</p>
            <p>Condition: ${condition}</p>
        `;
        hourlyForecastContainer.appendChild(forecastDiv);
    });

    // Display daily temperature trends
    const dailyData = data.daily;
    const maxTemperature = Math.max(...dailyData.temperature_2m_max);
    const minTemperature = Math.min(...dailyData.temperature_2m_min);
    document.getElementById('dailyTemperature').innerHTML = `
        <h3>Daily Temperature Trends:</h3>
        <p>Highest Temperature: ${maxTemperature}°C</p>
        <p>Lowest Temperature: ${minTemperature}°C</p>
    `;

    // Calculate average cloud cover and humidity
    const avgCloudCover = calculateAverage(hourlyData.cloud_cover);
    const avgHumidity = calculateAverage(hourlyData.relative_humidity_2m);

    console.log('Average Cloud Cover:', avgCloudCover);
    console.log('Average Humidity:', avgHumidity);

    // Calculate chance of rain
    const chanceOfRain = calculateChanceOfRain(avgCloudCover, avgHumidity, 'tropical');
    document.getElementById('chanceOfRain').textContent = `Chance of Rain: ${chanceOfRain.toFixed(2)}%`;

    // Calculate temperature variation
    const tempVariation = maxTemperature - minTemperature;
    document.getElementById('significantTemp').innerHTML = `
        <h3>Significant Temperature Variation:</h3>
        <p>Temperature Variation: ${tempVariation}°C</p>
    `;
}

function calculateAverage(dataArray) {
    if (!dataArray || dataArray.length === 0) return 0;
    const sum = dataArray.reduce((total, value) => total + value, 0);
    return sum / dataArray.length;
}

// Calculate chance of rain
function calculateChanceOfRain(cloudCover, humidity, region) {
    const regionalWeights = {
        tropical: { cloudCover: 0.6, humidity: 0.4 }, // Tropical regions prioritize cloud cover more
        temperate: { cloudCover: 0.5, humidity: 0.5 }, // Temperate regions have equal weight
        arid: { cloudCover: 0.3, humidity: 0.7 }, // Arid regions prioritize humidity more
    };

    // Default to 'tropical' if no valid region is provided
    const weights = regionalWeights[region] || regionalWeights.tropical;

    // Calculate weighted average for chance of rain
    const weightedCloudCover = cloudCover * weights.cloudCover;
    const weightedHumidity = humidity * weights.humidity;

    // Combine the weighted values to get the final chance of rain
    let chanceOfRain = weightedCloudCover + weightedHumidity;

    // Ensure chance of rain is between 0 and 100%
    chanceOfRain = Math.min(100, Math.max(0, chanceOfRain));

    return chanceOfRain;
}


function showErrorMessage(message) {
    const errorMessageDiv = document.getElementById("errorMessage");
    errorMessageDiv.textContent = `Error: ${message}`;
}

const updateInterval = 5 * 60 * 1000;

function initializeWeatherUpdates() {
    const latitude = localStorage.getItem('latitude');
    const longitude = localStorage.getItem('longitude');

    if (!latitude || !longitude) {
        showErrorMessage("Latitude and Longitude are missing.");
        return;
    }

    fetchWeatherData(latitude, longitude);

    setInterval(() => {
        fetchWeatherData(latitude, longitude);
    }, updateInterval);
}
window.onload = initializeWeatherUpdates;
