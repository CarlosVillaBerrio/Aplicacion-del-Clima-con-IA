# Weather App 🌦️

Aplicación web sencilla para consultar el clima actual de cualquier ciudad usando la API de Open-Meteo. Permite a los usuarios ingresar el nombre de una ciudad y muestra la temperatura, velocidad del viento y un ícono representativo del clima. Incluye manejo de errores para entradas inválidas y pruebas automatizadas.

## 🚀 Resumen del Proyecto

Weather App es una aplicación web desarrollada en JavaScript que permite consultar el clima actual de cualquier ciudad del mundo. Utiliza la API pública de Open-Meteo para obtener datos meteorológicos en tiempo real y presenta la información de forma clara y visual.

## 🛠️ Instalación

1. Clona este repositorio o descarga los archivos.
2. Instala las dependencias para pruebas (opcional):
	```bash
	npm install
	```
3. Abre el archivo `index.html` en tu navegador favorito.

## 📝 Guía de Uso

1. Ingresa el nombre de una ciudad en el campo de texto.
2. Haz clic en "Buscar" o presiona Enter.
3. Se mostrará la temperatura actual, la velocidad del viento y un emoji representando el clima.
4. Si la ciudad no existe o hay un error, se mostrará un mensaje adecuado.

## 📦 Ejemplo de Resultado

```
🌤️
Madrid, ES
Temperatura actual: 20 °C
Viento: 10 km/h
```

## ✨ Funcionalidades

- Búsqueda de clima por nombre de ciudad (soporta caracteres especiales y mayúsculas/minúsculas)
- Muestra temperatura, velocidad del viento y emoji del clima
- Manejo de errores para ciudades no encontradas o problemas de red
- Interfaz simple y responsiva
- Pruebas automatizadas con Jest y jsdom

## 🔬 Pruebas

Ejecuta las pruebas con:
```bash
npm test
```


## 🔒 Seguridad, Privacidad y Cumplimiento

Esta aplicación ha sido desarrollada siguiendo buenas prácticas para proteger la seguridad y privacidad de los usuarios, así como para facilitar el cumplimiento legal:

- **Sin claves de API expuestas:** No se utilizan claves de API ni credenciales sensibles en el código fuente. La API de Open-Meteo es pública y no requiere autenticación.
- **Sin datos personales sensibles:** La aplicación solo procesa nombres de ciudades, sin recolectar ni almacenar información personal identificable (PII) de los usuarios.
- **Validación y manejo de errores:** Todas las entradas del usuario se validan y el sistema maneja errores de red y datos inválidos de forma segura, evitando fugas de información.
- **Licencias compatibles:** Todas las dependencias principales (Babel, Jest, jsdom, etc.) usan licencia MIT, permitiendo el uso comercial y la redistribución.
- **Cumplimiento y revisión:** El código ha sido revisado para cumplir con estándares de seguridad y privacidad. Se recomienda mantener esta práctica si se agregan nuevas funcionalidades o dependencias.

### Recomendaciones para el futuro

- Si se integran APIs que requieran claves, almacenarlas siempre en variables de entorno y nunca en el código fuente ni repositorios públicos.
- Revisar las licencias de nuevas dependencias antes de su uso en producción.
- Documentar cualquier cambio relevante en la arquitectura de seguridad o privacidad en este archivo.

---

- Mostrar humedad y otros datos meteorológicos
- Historial de búsquedas recientes
- Soporte multilingüe
- Selección de unidades (°C/°F)
- Mejorar la visualización y estilos
- Guardar logs de consultas en un archivo local (actualmente solo en consola/navegador)

---
Desarrollado con ❤️ usando JavaScript y Open-Meteo API.
