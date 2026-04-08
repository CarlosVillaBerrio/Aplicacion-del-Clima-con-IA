/**
 * @module weatherApi
 * @fileoverview Funciones para interactuar con la API de Open-Meteo y obtener información meteorológica para una ciudad.
 *
 * Proporciona funciones para:
 *  - Obtener coordenadas geográficas a partir del nombre de una ciudad.
 *  - Obtener el clima actual usando latitud y longitud.
 *
 * @example
 * import { getCoordinates, getCurrentWeather } from './api/weatherApi.js';
 *
 * async function mostrarClima(ciudad) {
 *   try {
 *     const coords = await getCoordinates(ciudad);
 *     if (!coords) {
 *       console.log('Ciudad no encontrada.');
 *       return;
 *     }
 *     const weather = await getCurrentWeather(coords.lat, coords.lon);
 *     if (!weather) {
 *       console.log('No se pudo obtener el clima.');
 *       return;
 *     }
 *     console.log(`${coords.name}, ${coords.country}: ${weather.temperature}°C, viento ${weather.windspeed} km/h`);
 *   } catch (err) {
 *     console.error('Error:', err.message);
 *   }
 * }
 *
 * // Uso:
 * mostrarClima('Madrid');
 */

// weatherApi.js
// Funciones para interactuar con la API de Open-Meteo

/**
 * Realiza una petición fetch y maneja errores de red y parsing.
 * @param {string} url
 * @returns {Promise<any>} Respuesta JSON o lanza error
 */
async function safeFetchJson(url) {
	try {
		const res = await fetch(url, { cache: 'no-store' });
		if (!res.ok) {
			return null;
		}
		const data = await res.json();
		if (!data || typeof data !== 'object') return null;
		return data;
	} catch (err) {
		return null;
	}
}

/**
 * Obtiene las coordenadas (lat, lon), nombre y país de una ciudad usando la API de geocodificación de Open-Meteo
 * @param {string} cityName
 * @returns {Promise<{lat: number, lon: number, name: string, country: string}|null>} Objeto con datos de la ciudad o null si no se encuentra
 * @throws {Error} Si hay un error de red o de parámetros
 */
export async function getCoordinates(cityName) {
	if (typeof cityName !== 'string' || !cityName.trim()) {
		return null;
	}
	const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=es&format=json`;
	const data = await safeFetchJson(url);
	if (data && data.results && data.results.length > 0) {
		const { latitude, longitude, name, country } = data.results[0];
		return { lat: latitude, lon: longitude, name, country };
	}
	return null;
}

/**
 * Obtiene el clima actual usando la API de Open-Meteo
 * @param {number} lat
 * @param {number} lon
 * @returns {Promise<object|null>} Objeto con datos del clima actual o null si falla
 * @throws {Error} Si hay un error de red o de parámetros
 */
export async function getCurrentWeather(lat, lon) {
	if (typeof lat !== 'number' || typeof lon !== 'number' || isNaN(lat) || isNaN(lon)) {
		return null;
	}
	const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
	const data = await safeFetchJson(url);
	if (data && data.current_weather) {
		return data.current_weather;
	}
	return null;
}
