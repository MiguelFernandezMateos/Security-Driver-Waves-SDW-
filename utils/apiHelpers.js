const axios = require('axios');

const getWeather = async (lat, lon) => {
    try {
        const apiKey = process.env.OPENWEATHER_API_KEY;
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
        
        const response = await axios.get(url);
        return response.data.main.temp; 
    } catch (error) {
        console.error("Error obteniendo el clima:", error.message);
        return null; 
    }
};

// NUEVA FUNCIÓN: Obtiene la velocidad y calcula la congestión
const getTrafficData = async (lat, lon) => {
    try {
        const apiKey = process.env.TOMTOM_API_KEY;
        // Endpoint de TomTom para flujo de tráfico (Flow Segment Data)
        const url = `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?point=${lat},${lon}&key=${apiKey}`;

        const response = await axios.get(url);
        const flowData = response.data.flowSegmentData;

        const currentSpeed = flowData.currentSpeed || 0;
        const freeFlowSpeed = flowData.freeFlowSpeed || 1; // 1 para evitar división por 0 si falla

        // Calculamos el volumen de tráfico (congestión) como un porcentaje (0% a 100%)
        let carVolume = Math.round((1 - (currentSpeed / freeFlowSpeed)) * 100);
        if (carVolume < 0) carVolume = 0;

        return {
            averageSpeed: currentSpeed,
            carVolume: carVolume
        };
    } catch (error) {
        console.error("Error obteniendo flujo de tráfico:", error.message);
        // Fallback seguro en caso de error
        return { averageSpeed: 0, carVolume: 0 };
    }
};

const getTrafficIncidents = async (minLon, minLat, maxLon, maxLat) => {
    try {
        const apiKey = process.env.TOMTOM_API_KEY;
        const bbox = `${minLon},${minLat},${maxLon},${maxLat}`;
        const url = `https://api.tomtom.com/traffic/services/5/incidentDetails?key=${apiKey}&bbox=${bbox}&fields={incidents{properties{iconCategory,magnitudeOfDelay,events{description}}}}&language=es-ES`;
        
        const response = await axios.get(url);
        const incidents = response.data.incidents || [];
        
        const accidentCount = incidents.filter(inc => inc.properties.iconCategory === 1).length;
        const jamCount = incidents.filter(inc => inc.properties.iconCategory === 6).length;
        const roadworksCount = incidents.filter(inc => inc.properties.iconCategory === 9).length;

        return {
            hasAccidents: accidentCount > 0,
            accidentCount: accidentCount,
            jamCount: jamCount,
            roadworksCount: roadworksCount,
            totalIncidents: incidents.length,
            details: incidents.map(inc => ({
                type: inc.properties.iconCategory,
                delaySeconds: inc.properties.magnitudeOfDelay,
                description: inc.properties.events[0]?.description || "Incidencia en la vía"
            }))
        };
    } catch (error) {
        console.error("Error obteniendo incidencias:", error.message);
        return { hasAccidents: false, accidentCount: 0, jamCount: 0, roadworksCount: 0, totalIncidents: 0, details: [] };
    }
};

// NUEVA FUNCIÓN: Devuelve el objeto meteorológico COMPLETO que espera WeatherCard
const getWeatherFull = async (lat, lon) => {
    try {
        const apiKey = process.env.OPENWEATHER_API_KEY;
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=es&appid=${apiKey}`;

        const response = await axios.get(url);
        const d = response.data;

        return {
            description:   d.weather?.[0]?.description || 'Sin datos',
            conditionCode: d.weather?.[0]?.id || 800,
            temperature:   d.main?.temp,
            feelsLike:     d.main?.feels_like,
            humidity:      d.main?.humidity,
            windSpeed:     d.wind?.speed ? Math.round(d.wind.speed * 3.6) : 0, // m/s → km/h
            visibility:    d.visibility,                                        // en metros
            cityName:      d.name || ''
        };
    } catch (error) {
        console.error("Error obteniendo clima completo:", error.message);
        return null;
    }
};

// Exportamos las CUATRO funciones para que el controlador las pueda usar
module.exports = { getWeather, getTrafficData, getTrafficIncidents, getWeatherFull };
