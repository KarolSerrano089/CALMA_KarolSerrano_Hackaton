// CALMA - Espacios de demostración en Málaga.
// Los niveles sensoriales son orientativos y ficticios.
// 1 = bajo / suave
// 2 = medio / moderado
// 0 = sin datos

const PLACES = [
    {
        id: 1,
        name: "Biblioteca Pública Provincial",
        type: "Biblioteca",
        address: "Av. de Europa, Málaga",
        lat: 36.7025,
        lng: -4.4447,
        noise: 1,
        crowd: 2,
        light: 2,
        rest: true,
        desc: "Ejemplo de ficha para una biblioteca. El ambiente puede variar según la hora."
    },

    {
        id: 2,
        name: "Biblioteca Cánovas del Castillo",
        type: "Biblioteca",
        address: "Calle Ollerías, Málaga",
        lat: 36.7248,
        lng: -4.4201,
        noise: 1,
        crowd: 1,
        light: 2,
        rest: false,
        desc: "Lugar de lectura. Comprueba posibles cambios de afluencia antes de acudir."
    },

    {
        id: 3,
        name: "Parque de Málaga",
        type: "Parque",
        address: "Paseo del Parque, Málaga",
        lat: 36.7195,
        lng: -4.4174,
        noise: 2,
        crowd: 2,
        light: 1,
        rest: true,
        desc: "Zona verde al aire libre. El ruido puede aumentar en fines de semana."
    },

    {
        id: 4,
        name: "Jardín Botánico La Concepción",
        type: "Parque",
        address: "Camino del Jardín Botánico, Málaga",
        lat: 36.762,
        lng: -4.427,
        noise: 1,
        crowd: 1,
        light: 1,
        rest: true,
        desc: "Entorno ajardinado. La experiencia depende de la zona y la temporada."
    },

    {
        id: 5,
        name: "Museo Carmen Thyssen",
        type: "Museo",
        address: "Calle Compañía, Málaga",
        lat: 36.7212,
        lng: -4.4222,
        noise: 1,
        crowd: 2,
        light: 2,
        rest: true,
        desc: "Museo con salas interiores. Puede haber más visitantes en fines de semana."
    },

    {
        id: 6,
        name: "Centro Cultural La Térmica",
        type: "Centro cultural",
        address: "Av. de los Guindos, Málaga",
        lat: 36.6898,
        lng: -4.4518,
        noise: 2,
        crowd: 2,
        light: 2,
        rest: true,
        desc: "El ambiente depende de la programación y las actividades."
    },

    {
        id: 7,
        name: "Cafetería de ejemplo",
        type: "Cafetería",
        address: "Centro, Málaga",
        lat: 36.7219,
        lng: -4.4186,
        noise: 2,
        crowd: 2,
        light: 2,
        rest: false,
        desc: "Lugar ficticio para probar el prototipo. No representa un establecimiento real."
    }
];