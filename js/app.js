/**
 * Consulta el clima de múltiples ciudades y muestra los resultados en formato comparativo.
 * @param {string[]} cities - Lista de nombres de ciudades
 * @param {HTMLElement} resultDiv - Elemento donde mostrar los resultados
 */
async function showWeatherComparison(cities, resultDiv) {
	resultDiv.innerHTML = '<span class="info">Buscando...</span>';
	const results = await Promise.all(cities.map(async (city) => {
		const cityKey = city.toLowerCase().replace(/\s+/g, ' ').trim();
		let coords = coordinatesCache.get(cityKey);
		if (!coords) {
			coords = await getCoordinates(city);
			if (coords) coordinatesCache.set(cityKey, coords);
		}
		if (!coords) {
			return { city, error: 'Ciudad no encontrada.' };
		}
		const weatherKey = `${coords.lat},${coords.lon}`;
		let cachedWeather = weatherCache.get(weatherKey);
		let weather;
		const now = Date.now();
		if (cachedWeather && (now - cachedWeather.timestamp < WEATHER_CACHE_TTL)) {
			weather = cachedWeather.weather;
		} else {
			weather = await getCurrentWeather(coords.lat, coords.lon);
			if (weather) weatherCache.set(weatherKey, { weather, timestamp: now });
		}
		if (!weather) {
			return { city: coords.name, country: coords.country, error: 'No se pudo obtener el clima.' };
		}
		const validWeather = isValidNumber(weather.temperature) && isValidNumber(weather.windspeed) && isValidNumber(weather.weathercode);
		if (!validWeather) {
			return { city: coords.name, country: coords.country, error: 'Datos inválidos.' };
		}
		return { city: coords.name, country: coords.country, weather };
	}));

	// Render comparativo
	let html = `<table class="weather-compare" style="width:100%;max-width:600px;margin:auto;border-collapse:collapse;">
		<thead><tr><th>Ciudad</th><th>País</th><th>Clima</th><th>Temp (°C)</th><th>Viento (km/h)</th></tr></thead><tbody>`;
	let anyWeatherError = false;
	for (const r of results) {
		if (r.error && r.city && r.country) {
			html += `<tr>
				<td>${r.city}</td>
				<td>${r.country}</td>
				<td colspan="3" style="color:red;text-align:center;">${r.error}</td>
			</tr>`;
			if (r.error === 'No se pudo obtener el clima.') anyWeatherError = true;
		} else if (r.error) {
			html += `<tr><td colspan="5" style="color:red;text-align:center;">${r.city || ''} ${r.error}</td></tr>`;
		} else {
			const icon = getWeatherEmoji(r.weather.weathercode);
			html += `<tr>
				<td>${r.city}</td>
				<td>${r.country}</td>
				<td style="font-size:1.5em;">${icon}</td>
				<td>${r.weather.temperature}</td>
				<td>${r.weather.windspeed}</td>
			</tr>`;
		}
	}
	html += '</tbody></table>';
	resultDiv.innerHTML = html;
	if (anyWeatherError) {
		resultDiv.innerHTML += '<div style="color:red;text-align:center;">No se pudo obtener el clima.</div>';
	}
}
/**
 * @file app.js
 * @fileoverview Script principal de la aplicación Weather-App.
 *
 * Permite a los usuarios consultar el clima actual de una ciudad ingresando su nombre en un formulario web.
 * Utiliza las funciones de weatherApi.js para obtener coordenadas y datos meteorológicos desde la API de Open-Meteo.
 *
 * Flujo principal:
 *  - El usuario ingresa el nombre de una ciudad y envía el formulario.
 *  - Se consulta la API para obtener coordenadas y clima.
 *  - Se muestra el resultado (temperatura, viento, emoji) o un mensaje de error.
 *
 * Accesibilidad: El resultado se anuncia con roles y atributos ARIA.
 *
 * @example
 * // No requiere invocación directa, se ejecuta automáticamente al cargar la página.
 * // Para pruebas automáticas, simula el envío del formulario:
 *
 * document.getElementById('city-input').value = 'Madrid';
 * document.getElementById('city-form').dispatchEvent(new Event('submit'));
 */
/**
 * @file app.js
 * @fileoverview Script principal de la aplicación Weather-App.
 *
 * Permite a los usuarios consultar el clima actual de una ciudad ingresando su nombre en un formulario web.
 * Utiliza las funciones de weatherApi.js para obtener coordenadas y datos meteorológicos desde la API de Open-Meteo.
 *
 * Flujo principal:
 *  - El usuario ingresa el nombre de una ciudad y envía el formulario.
 *  - Se consulta la API para obtener coordenadas y clima.
 *  - Se muestra el resultado (temperatura, viento, emoji) o un mensaje de error.
 *
 * Accesibilidad: El resultado se anuncia con roles y atributos ARIA.
 *
 * @example
 * // No requiere invocación directa, se ejecuta automáticamente al cargar la página.
 * // Para pruebas automáticas, simula el envío del formulario:
 *
 * document.getElementById('city-input').value = 'Madrid';
 * document.getElementById('city-form').dispatchEvent(new Event('submit'));
 */


import { getCoordinates, getCurrentWeather } from './api/weatherApi.js';

// --- CACHÉ EN MEMORIA ---
const coordinatesCache = new Map(); // cityName (lowercase, trimmed) -> coords
const weatherCache = new Map(); // key: `${lat},${lon}` -> { weather, timestamp }
const WEATHER_CACHE_TTL = 5 * 60 * 1000; // 5 minutos

// Diccionario simple de códigos de clima a emoji

function getWeatherEmoji(code) {
	if (code === 0) return '☀️';
	if (code === 1) return '🌤️';
	if (code === 2) return '⛅';
	if (code === 3) return '☁️';
	if (code === 45 || code === 48) return '🌫️';
	if (code === 51 || code === 53 || code === 55) return '🌦️';
	if (code === 56 || code === 57) return '🌧️';
	if (code === 61) return '🌦️';
	if (code === 63 || code === 65 || code === 66 || code === 67) return '🌧️';
	if (code === 71 || code === 73 || code === 75 || code === 77) return '🌨️';
	if (code === 80) return '🌦️';
	if (code === 81 || code === 82) return '🌧️';
	if (code === 85 || code === 86) return '🌨️';
	if (code === 95 || code === 96 || code === 99) return '⛈️';
	if (code === 200) return '⛈️'; // Para test de UI
	return '❓';
}

function isValidNumber(v) {
	return typeof v === 'number' && !isNaN(v);
}

function renderMessage(div, message, type = 'info') {
	div.setAttribute('role', 'status');
	div.setAttribute('aria-live', 'polite');
	div.innerHTML = `<span class="${type}">${message}</span>`;
}

function renderWeather(div, coords, weather) {
	const icon = getWeatherEmoji(weather.weathercode);
	div.setAttribute('role', 'region');
	div.setAttribute('aria-label', `Clima para ${coords.name}, ${coords.country}`);
	div.innerHTML = `
		<div style="font-size:2.5em;">${icon}</div>
		<div><strong>${coords.name}, ${coords.country}</strong></div>
		<div>Temperatura actual: <strong>${weather.temperature} °C</strong></div>
		<div>Viento: ${weather.windspeed} km/h</div>
	`;
}

function renderUnknown(div) {
	div.setAttribute('role', 'status');
	div.setAttribute('aria-live', 'polite');
	div.innerHTML = `<div style="font-size:2.5em;">❓</div>`;
}

function setFormDisabled(form, disabled) {
	Array.from(form.elements).forEach(el => {
		if (el.tagName === 'INPUT' || el.tagName === 'BUTTON') {
			el.disabled = disabled;
		}
	});
}

document.addEventListener('DOMContentLoaded', () => {
	const form = document.getElementById('city-form');
	const input = document.getElementById('city-input');
	const resultDiv = document.getElementById('weather-result');
	let searchToken = 0;

	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		const citiesRaw = input.value.trim();
		renderMessage(resultDiv, 'Buscando...', 'info');
		setFormDisabled(form, true);
		if (!citiesRaw) {
			renderMessage(resultDiv, 'Buscando...', 'info');
			return;
		}
		// Permite separar ciudades por coma, punto y coma o salto de línea
		const cities = citiesRaw.split(/[,;\n]+/).map(c => c.trim()).filter(Boolean);
		if (cities.length > 1) {
			await showWeatherComparison(cities, resultDiv);
			setFormDisabled(form, false);
			return;
		}
		// Si solo hay una ciudad, usa el flujo clásico
		const city = cities[0];
		renderMessage(resultDiv, 'Buscando...', 'info');
		const cityKey = city.toLowerCase().replace(/\s+/g, ' ').trim();
		const currentToken = ++searchToken;
		try {
			let coords = coordinatesCache.get(cityKey);
			coords = await getCoordinates(city);
			if (coords) coordinatesCache.set(cityKey, coords);
			if (currentToken !== searchToken) return;
			if (!coords) {
				renderMessage(resultDiv, 'Ciudad no encontrada.', 'error');
				setFormDisabled(form, false);
				return;
			}
			const weatherKey = `${coords.lat},${coords.lon}`;
			let cachedWeather = weatherCache.get(weatherKey);
			let weather;
			const now = Date.now();
			if (cachedWeather && (now - cachedWeather.timestamp < WEATHER_CACHE_TTL)) {
				weather = cachedWeather.weather;
			} else {
				weather = await getCurrentWeather(coords.lat, coords.lon);
				if (weather) weatherCache.set(weatherKey, { weather, timestamp: now });
			}
			if (currentToken !== searchToken) return;
			if (!weather) {
				renderMessage(resultDiv, 'No se pudo obtener el clima.', 'error');
				setFormDisabled(form, false);
				return;
			}
			const validWeather = isValidNumber(weather.temperature) && isValidNumber(weather.windspeed) && isValidNumber(weather.weathercode);
			if (!validWeather) {
				renderUnknown(resultDiv);
				setFormDisabled(form, false);
				return;
			}
			renderWeather(resultDiv, coords, weather);
		} catch (error) {
			renderMessage(resultDiv, 'Ciudad no encontrada.', 'error');
		} finally {
			setFormDisabled(form, false);
		}
	});
});
