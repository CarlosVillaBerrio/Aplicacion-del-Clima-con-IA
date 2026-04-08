describe('Weather App - Comparación de múltiples ciudades', () => {
    let form, input, resultDiv;

    beforeEach(() => {
        document.body.innerHTML = `
            <form id="city-form">
                <input id="city-input" />
            </form>
            <div id="weather-result"></div>
        `;
        form = document.getElementById('city-form');
        input = document.getElementById('city-input');
        resultDiv = document.getElementById('weather-result');
        require('./app.js');
        document.dispatchEvent(new Event('DOMContentLoaded'));
    });

    afterEach(() => {
        jest.resetAllMocks();
    });

    async function waitForContent(div, expected, timeout = 100) {
        let waited = 0;
        while (!div.innerHTML.includes(expected) && waited < timeout) {
            await new Promise(res => setTimeout(res, 10));
            waited += 10;
        }
    }

    test('Comparar dos ciudades válidas', async () => {
        getCoordinates.mockImplementation(city => {
            if (city.toLowerCase().includes('madrid')) return Promise.resolve({ lat: 40.4, lon: -3.7, name: 'Madrid', country: 'ES' });
            if (city.toLowerCase().includes('paris')) return Promise.resolve({ lat: 48.8, lon: 2.3, name: 'Paris', country: 'FR' });
            return Promise.resolve(null);
        });
        getCurrentWeather.mockImplementation((lat, lon) => {
            if (lat === 40.4) return Promise.resolve({ temperature: 20, windspeed: 10, weathercode: 0 });
            if (lat === 48.8) return Promise.resolve({ temperature: 18, windspeed: 8, weathercode: 1 });
            return Promise.resolve(null);
        });
        input.value = 'Madrid, Paris';
        form.dispatchEvent(new Event('submit'));
        await waitForContent(resultDiv, 'Madrid');
        expect(resultDiv.innerHTML).toContain('Madrid');
        expect(resultDiv.innerHTML).toContain('Paris');
        expect(resultDiv.innerHTML).toContain('20');
        expect(resultDiv.innerHTML).toContain('18');
        expect(resultDiv.innerHTML).toContain('🌤️');
        expect(resultDiv.innerHTML).toContain('☀️');
    });

    test('Comparar ciudad válida y ciudad inválida', async () => {
        getCoordinates.mockImplementation(city => {
            if (city.toLowerCase().includes('madrid')) return Promise.resolve({ lat: 40.4, lon: -3.7, name: 'Madrid', country: 'ES' });
            return Promise.resolve(null);
        });
        getCurrentWeather.mockResolvedValue({ temperature: 20, windspeed: 10, weathercode: 0 });
        input.value = 'Madrid, CiudadFicticia';
        form.dispatchEvent(new Event('submit'));
        await waitForContent(resultDiv, 'Madrid');
        expect(resultDiv.innerHTML).toContain('Madrid');
        expect(resultDiv.innerHTML).toContain('CiudadFicticia');
        expect(resultDiv.innerHTML).toContain('Ciudad no encontrada.');
    });

    test('Comparar múltiples ciudades con errores mixtos', async () => {
        getCoordinates.mockImplementation(city => {
            if (city.toLowerCase().includes('madrid')) return Promise.resolve({ lat: 40.4, lon: -3.7, name: 'Madrid', country: 'ES' });
            if (city.toLowerCase().includes('paris')) return Promise.resolve({ lat: 48.8, lon: 2.3, name: 'Paris', country: 'FR' });
            return Promise.resolve(null);
        });
        getCurrentWeather.mockImplementation((lat, lon) => {
            if (lat === 40.4) return Promise.resolve({ temperature: 20, windspeed: 10, weathercode: 0 });
            if (lat === 48.8) return Promise.resolve(null); // Paris falla
            return Promise.resolve(null);
        });
        input.value = 'Madrid, Paris, CiudadFicticia';
        form.dispatchEvent(new Event('submit'));
        await waitForContent(resultDiv, 'Madrid');
        expect(resultDiv.innerHTML).toContain('Madrid');
        expect(resultDiv.innerHTML).toContain('Paris');
        expect(resultDiv.innerHTML).toContain('No se pudo obtener el clima.');
        expect(resultDiv.innerHTML).toContain('CiudadFicticia');
        expect(resultDiv.innerHTML).toContain('Ciudad no encontrada.');
    });
});
// Casos límite adicionales
describe('Weather App - Casos límite', () => {
    let form, input, resultDiv;

    beforeEach(() => {
        document.body.innerHTML = `
            <form id="city-form">
                <input id="city-input" />
            </form>
            <div id="weather-result"></div>
        `;
        form = document.getElementById('city-form');
        input = document.getElementById('city-input');
        resultDiv = document.getElementById('weather-result');
        require('./app.js');
        document.dispatchEvent(new Event('DOMContentLoaded'));
    });

    afterEach(() => {
        jest.resetAllMocks();
    });

    test('Ciudad con nombre muy largo', async () => {
        const nombreLargo = 'San Juan de la Maguana del Norte Extraordinario';
        getCoordinates.mockResolvedValue({ lat: 1, lon: 1, name: nombreLargo, country: 'DO' });
        getCurrentWeather.mockResolvedValue({ temperature: 30, windspeed: 5, weathercode: 0 });
        input.value = nombreLargo;
        form.dispatchEvent(new Event('submit'));
        await Promise.resolve(); await Promise.resolve();
        expect(resultDiv.innerHTML).toContain(nombreLargo);
    });

    test('Ciudad con símbolos y caracteres especiales', async () => {
        getCoordinates.mockResolvedValue({ lat: 2, lon: 2, name: "St. John's", country: 'CA' });
        getCurrentWeather.mockResolvedValue({ temperature: 12, windspeed: 7, weathercode: 1 });
        input.value = "St. John's";
        form.dispatchEvent(new Event('submit'));
        await Promise.resolve(); await Promise.resolve();
        expect(resultDiv.innerHTML).toContain("St. John's");
    });

    test('Entrada solo números', async () => {
        getCoordinates.mockResolvedValue(null);
        input.value = '12345';
        form.dispatchEvent(new Event('submit'));
        await Promise.resolve();
        expect(resultDiv.textContent).toBe('Ciudad no encontrada.');
    });

    test('Entrada solo caracteres especiales', async () => {
        getCoordinates.mockResolvedValue(null);
        input.value = '!!!';
        form.dispatchEvent(new Event('submit'));
        await Promise.resolve();
        expect(resultDiv.textContent).toBe('Ciudad no encontrada.');
    });

    test('Entrada con mayúsculas/minúsculas mixtas', async () => {
        getCoordinates.mockResolvedValue({ lat: 3, lon: 3, name: 'Madrid', country: 'ES' });
        getCurrentWeather.mockResolvedValue({ temperature: 18, windspeed: 6, weathercode: 2 });
        input.value = 'mAdRiD';
        form.dispatchEvent(new Event('submit'));
        await Promise.resolve(); await Promise.resolve();
        expect(resultDiv.innerHTML).toContain('Madrid');
    });

    test('Entrada con saltos de línea/tabulaciones', async () => {
        getCoordinates.mockResolvedValue({ lat: 4, lon: 4, name: 'Madrid', country: 'ES' });
        getCurrentWeather.mockResolvedValue({ temperature: 19, windspeed: 7, weathercode: 3 });
        input.value = '\nMadrid\t';
        form.dispatchEvent(new Event('submit'));
        await Promise.resolve(); await Promise.resolve();
        expect(resultDiv.innerHTML).toContain('Madrid');
    });

    test('Respuesta de API con datos incompletos', async () => {
        getCoordinates.mockResolvedValue({ lat: 5, lon: 5, name: 'Test', country: 'XX' });
        getCurrentWeather.mockResolvedValue({ windspeed: 10, weathercode: 0 }); // Falta temperature
        input.value = 'Test';
        form.dispatchEvent(new Event('submit'));
        await Promise.resolve(); await Promise.resolve();
        expect(resultDiv.innerHTML).toContain('❓');
    });

    test('Respuesta de API con tipos incorrectos', async () => {
        getCoordinates.mockResolvedValue({ lat: 6, lon: 6, name: 'Test', country: 'XX' });
        getCurrentWeather.mockResolvedValue({ temperature: 'veinte', windspeed: 'cinco', weathercode: 0 });
        input.value = 'Test';
        form.dispatchEvent(new Event('submit'));
        await Promise.resolve(); await Promise.resolve();
        expect(resultDiv.innerHTML).toContain('❓');
    });

    test('Latitud/longitud fuera de rango', async () => {
        getCoordinates.mockResolvedValue({ lat: 999, lon: 999, name: 'Test', country: 'XX' });
        getCurrentWeather.mockResolvedValue({ temperature: 22, windspeed: 3, weathercode: 0 });
        input.value = 'Test';
        form.dispatchEvent(new Event('submit'));
        await Promise.resolve(); await Promise.resolve();
        expect(resultDiv.innerHTML).toContain('Test');
    });

    test('API responde muy lento (timeout simulado)', async () => {
        jest.setTimeout(3000);
        getCoordinates.mockImplementation(() => new Promise(res => setTimeout(() => res({ lat: 7, lon: 7, name: 'Slow', country: 'YY' }), 100)));
        getCurrentWeather.mockImplementation(() => new Promise(res => setTimeout(() => res({ temperature: 10, windspeed: 2, weathercode: 2 }), 100)));
        input.value = 'Slow';
        const start = Date.now();
        form.dispatchEvent(new Event('submit'));
        await new Promise(res => setTimeout(res, 250));
        const duration = Date.now() - start;
        expect(duration).toBeGreaterThanOrEqual(200);
        expect(resultDiv.innerHTML).toContain('Slow');
    });

    test('API devuelve error HTTP inesperado', async () => {
        getCoordinates.mockRejectedValue(new Error('HTTP 500'));
        input.value = 'ErrorCity';
        form.dispatchEvent(new Event('submit'));
        await Promise.resolve();
        expect(resultDiv.textContent).toBe('Ciudad no encontrada.');
    });

    test('API devuelve múltiples resultados (ambigüedad)', async () => {
        // Simula que la API retorna el primer resultado
        getCoordinates.mockResolvedValue({ lat: 8, lon: 8, name: 'Springfield', country: 'US' });
        getCurrentWeather.mockResolvedValue({ temperature: 15, windspeed: 4, weathercode: 1 });
        input.value = 'Springfield';
        form.dispatchEvent(new Event('submit'));
        await Promise.resolve(); await Promise.resolve();
        expect(resultDiv.innerHTML).toContain('Springfield');
    });

    test('Usuario envía varias solicitudes rápidamente', async () => {
        getCoordinates.mockResolvedValue({ lat: 9, lon: 9, name: 'Quick', country: 'US' });
        getCurrentWeather.mockResolvedValue({ temperature: 20, windspeed: 5, weathercode: 0 });
        input.value = 'Quick';
        form.dispatchEvent(new Event('submit'));
        input.value = 'Quick2';
        getCoordinates.mockResolvedValue({ lat: 10, lon: 10, name: 'Quick2', country: 'US' });
        getCurrentWeather.mockResolvedValue({ temperature: 21, windspeed: 6, weathercode: 1 });
        form.dispatchEvent(new Event('submit'));
        await Promise.resolve(); await Promise.resolve();
        expect(resultDiv.innerHTML).toContain('Quick2');
    });

    test('Usuario cambia de ciudad antes de terminar consulta', async () => {
        getCoordinates.mockImplementation(() => new Promise(res => setTimeout(() => res({ lat: 11, lon: 11, name: 'First', country: 'US' }), 50)));
        getCurrentWeather.mockImplementation(() => new Promise(res => setTimeout(() => res({ temperature: 22, windspeed: 7, weathercode: 2 }), 50)));
        input.value = 'First';
        form.dispatchEvent(new Event('submit'));
        input.value = 'Second';
        getCoordinates.mockResolvedValue({ lat: 12, lon: 12, name: 'Second', country: 'US' });
        getCurrentWeather.mockResolvedValue({ temperature: 23, windspeed: 8, weathercode: 3 });
        form.dispatchEvent(new Event('submit'));
        await new Promise(res => setTimeout(res, 120));
        expect(resultDiv.innerHTML).toContain('Second');
    });

    test('Sin conexión a Internet (simulado)', async () => {
        getCoordinates.mockRejectedValue(new Error('NetworkError'));
        input.value = 'Offline';
        form.dispatchEvent(new Event('submit'));
        await Promise.resolve();
        expect(resultDiv.textContent).toBe('Ciudad no encontrada.');
    });
});
/**
 * @jest-environment jsdom
 */
const { getCoordinates, getCurrentWeather } = require('./api/weatherApi.js');

// Mock de los módulos
jest.mock('./api/weatherApi.js');

describe('Weather App', () => {
    let form, input, resultDiv;

    beforeEach(() => {
        document.body.innerHTML = `
            <form id="city-form">
                <input id="city-input" />
            </form>
            <div id="weather-result"></div>
        `;
        form = document.getElementById('city-form');
        input = document.getElementById('city-input');
        resultDiv = document.getElementById('weather-result');
        require('./app.js'); // Carga el script principal
        document.dispatchEvent(new Event('DOMContentLoaded'));
    });

    afterEach(() => {
        jest.resetAllMocks();
    });

    test('1. Entrada válida de ciudad', async () => {
        getCoordinates.mockResolvedValue({ lat: 40.4, lon: -3.7, name: 'Madrid', country: 'ES' });
        getCurrentWeather.mockResolvedValue({ temperature: 20, windspeed: 10, weathercode: 0 });

        input.value = 'Madrid';
        form.dispatchEvent(new Event('submit'));

        await Promise.resolve(); // Espera a los handlers async
        await Promise.resolve();

        expect(resultDiv.innerHTML).toContain('Madrid');
        expect(resultDiv.innerHTML).toContain('20 °C');
        expect(resultDiv.innerHTML).toContain('☀️');
    });

    test('2. Ciudad inexistente', async () => {
        getCoordinates.mockResolvedValue(null);

        input.value = 'CiudadFicticia';
        form.dispatchEvent(new Event('submit'));

        await Promise.resolve();

        expect(resultDiv.textContent).toBe('Ciudad no encontrada.');
    });

    test('3. Entrada vacía', async () => {
        input.value = '   ';
        form.dispatchEvent(new Event('submit'));

        await Promise.resolve();

        expect(resultDiv.textContent).toBe('Buscando...');
    });

    test('4. Fallo en la API de geocodificación', async () => {
        getCoordinates.mockRejectedValue(new Error('API error'));

        input.value = 'Madrid';
        form.dispatchEvent(new Event('submit'));

        await Promise.resolve();

        // El error se maneja como ciudad no encontrada
        expect(resultDiv.textContent).toBe('Ciudad no encontrada.');
    });

    test('5. Fallo en la API de clima', async () => {
        getCoordinates.mockResolvedValue({ lat: 40.4, lon: -3.7, name: 'Madrid', country: 'ES' });
        getCurrentWeather.mockResolvedValue(null);

        input.value = 'Madrid';
        form.dispatchEvent(new Event('submit'));

        await Promise.resolve();
        await Promise.resolve();

        expect(resultDiv.textContent).toBe('No se pudo obtener el clima.');
    });

    test('6. Manejo de caracteres especiales', async () => {
        getCoordinates.mockResolvedValue({ lat: -23.5, lon: -46.6, name: 'São Paulo', country: 'BR' });
        getCurrentWeather.mockResolvedValue({ temperature: 25, windspeed: 8, weathercode: 1 });

        input.value = 'São Paulo';
        form.dispatchEvent(new Event('submit'));

        await Promise.resolve();
        await Promise.resolve();

        expect(resultDiv.innerHTML).toContain('São Paulo');
        expect(resultDiv.innerHTML).toContain('🌤️');
    });

    test('7. Respuesta parcial o inesperada de la API', async () => {
        getCoordinates.mockResolvedValue({ lat: 0, lon: 0, name: 'Test', country: 'XX' });
        getCurrentWeather.mockResolvedValue({}); // Sin datos

        input.value = 'Test';
        form.dispatchEvent(new Event('submit'));

        await Promise.resolve();
        await Promise.resolve();

        expect(resultDiv.innerHTML).toContain('❓');
    });

        test('8. Prueba de rendimiento (simulada)', async () => {
            getCoordinates.mockImplementation(() => new Promise(res => setTimeout(() => res({ lat: 1, lon: 1, name: 'Fast', country: 'YY' }), 10)));
            getCurrentWeather.mockImplementation(() => new Promise(res => setTimeout(() => res({ temperature: 10, windspeed: 2, weathercode: 2 }), 10)));

            input.value = 'Fast';
            const start = Date.now();
            form.dispatchEvent(new Event('submit'));

            // Espera hasta que el resultado cambie o se agote el tiempo
            await new Promise((resolve, reject) => {
                const maxWait = 1000;
                const interval = 10;
                let waited = 0;
                const check = () => {
                    if (resultDiv.innerHTML.includes('Fast')) return resolve();
                    if (waited >= maxWait) return reject(new Error('Timeout'));
                    waited += interval;
                    setTimeout(check, interval);
                };
                check();
            });

            const duration = Date.now() - start;
            expect(duration).toBeLessThan(1000); // Debe responder rápido
            expect(resultDiv.innerHTML).toContain('Fast');
        });

    test('9. Prueba de UI: emoji correcto', async () => {
        getCoordinates.mockResolvedValue({ lat: 1, lon: 1, name: 'Storm', country: 'ZZ' });
        getCurrentWeather.mockResolvedValue({ temperature: 15, windspeed: 5, weathercode: 95 });

        input.value = 'Storm';
        form.dispatchEvent(new Event('submit'));

        await Promise.resolve();
        await Promise.resolve();

        expect(resultDiv.innerHTML).toContain('⛈️');
    });
});