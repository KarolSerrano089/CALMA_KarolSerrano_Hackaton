let map;
let layer;
let shown = [...PLACES];

const $ = id => document.getElementById(id);

// Navegación
function go(id) {
    document.querySelectorAll(".page").forEach(page =>
        page.classList.toggle("active", page.id === id)
    );

    $("nav").classList.remove("open");

    if (id === "mapa") {
        initMap();

        setTimeout(() => {
            map.invalidateSize();
            map.setView([36.7213, -4.4214], 13);
        }, 150);

        filter();
    }

    if (id === "perfil") favorites();
    if (id === "aportar") contributions();

    window.scrollTo(0, 0);
}

document.querySelectorAll("[data-page]").forEach(button => {
    button.onclick = event => {
        event.preventDefault();
        go(button.dataset.page);
    };
});

$("menu").onclick = () => $("nav").classList.toggle("open");

// Inicializar mapa
function initMap() {
    if (map) return;

    map = L.map("map", {
        center: [36.7213, -4.4214],
        zoom: 13,
        zoomControl: true
    });

    // Capa cartográfica
    const carto = L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=cb1_5f6q_1_92d8bcafdc7d2ff80ea60131",
        {
            subdomains: "abcd",
            maxZoom: 19,
            attribution:
                '&copy; OpenStreetMap contributors &copy; CARTO'
        }
    );

    // Capa alternativa si falla la primera
    const osm = L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap contributors'
        }
    );

    let fallbackUsed = false;

    carto.on("tileerror", () => {
        if (!fallbackUsed) {
            fallbackUsed = true;
            map.removeLayer(carto);
            osm.addTo(map);
        }
    });

    carto.addTo(map);

    layer = L.layerGroup().addTo(map);
}

// Niveles sensoriales
function level(value, first, second) {
    if (value === 1) return first;
    if (value === 2) return second;
    return "Sin datos";
}

function colorNoise(value) {
    if (value === 1) return "#62856B";
    if (value === 2) return "#D1A34D";
    return "#8B8B8B";
}

// Filtros
function filter() {
    const q = $("search").value.trim().toLowerCase();
    const t = $("type").value;
    const n = $("noise").value;
    const c = $("crowd").value;
    const l = $("light").value;
    const r = $("rest").checked;

    shown = PLACES.filter(p => {

        const matchesSearch =
            !q ||
            p.name.toLowerCase().includes(q) ||
            p.address.toLowerCase().includes(q);

        const matchesType =
            !t || p.type === t;

        // Los datos desconocidos no se consideran niveles bajos
        const matchesNoise =
            !n || (p.noise > 0 && p.noise <= +n);

        const matchesCrowd =
            !c || (p.crowd > 0 && p.crowd <= +c);

        const matchesLight =
            !l || (p.light > 0 && p.light <= +l);

        const matchesRest =
            !r || p.rest === true;

        return matchesSearch &&
               matchesType &&
               matchesNoise &&
               matchesCrowd &&
               matchesLight &&
               matchesRest;
    });

    render();
}

// Mostrar resultados
function render()    {
    if (!layer) return;

    layer.clearLayers();

    $("count").textContent = `(${shown.length})`;

    $("results").innerHTML = shown.length
        ? shown.map(p => `
            <div class="place" data-id="${p.id}">
                <b>${p.name}</b>
                <small>${p.type} · Ruido: ${level(
                    p.noise, "bajo", "medio"
                )}</small>
            </div>
        `).join("")
        : "<p class='hint'>No hay resultados. Prueba otros filtros.</p>";

    shown.forEach(p => {

        const marker = L.circleMarker(
            [p.lat, p.lng],
            {
                radius: 10,
                color: "#FFFFFF",
                weight: 2,
                fillColor: colorNoise(p.noise),
                fillOpacity: 0.95
            }
        );

        marker.addTo(layer);

        marker.bindPopup(`
            <div class="popup-calma">
                <b>${p.name}</b>
                <p>${p.type}</p>
                <button onclick="detail(${p.id})">
                    Ver ficha completa
                </button>
            </div>
        `);
    });

    document.querySelectorAll("[data-id]").forEach(el => {
        el.onclick = () => {
            const id = +el.dataset.id;
            const p = PLACES.find(x => x.id === id);

            if (p) {
                map.setView([p.lat, p.lng], 17);
            }

            const marker = layer.getLayers().find(m => {
                const coords = m.getLatLng();
                return coords.lat === p.lat && coords.lng === p.lng;
            });

            if (marker) marker.openPopup();
        };
    });
}

// Escuchar filtros
["search", "type", "noise", "crowd", "light", "rest"]
    .forEach(id => {
        $(id).addEventListener("input", filter);
        $(id).addEventListener("change", filter);
    });

// Limpiar filtros
$("clear").onclick = () => {
    ["search", "type", "noise", "crowd", "light"]
        .forEach(id => $(id).value = "");

    $("rest").checked = false;

    filter();
};

// Ficha del espacio
function detail(id) {
    const p = PLACES.find(x => x.id === id);

    if (!p) return;

    const favs = JSON.parse(localStorage.favs || "[]");

    $("detail").innerHTML = `
        <small>${p.type.toUpperCase()}</small>

        <h2>${p.name}</h2>

        <p>${p.address}</p>

        <div class="detailgrid">
            <div>
                Ruido
                <b>${level(p.noise, "Bajo", "Medio")}</b>
            </div>

            <div>
                Afluencia
                <b>${level(p.crowd, "Baja", "Media")}</b>
            </div>

            <div>
                Iluminación
                <b>${level(p.light, "Suave", "Moderada")}</b>
            </div>

            <div>
                Zona de descanso
                <b>${p.rest ? "Indicada" : "No indicada"}</b>
            </div>
        </div>

        <p>${p.desc}</p>

        <p class="hint">
            Origen: datos de demostración.
            No son mediciones profesionales ni datos verificados.
            Las condiciones pueden variar.
        </p>

        <button class="primary" id="fav">
            ${favs.includes(id)
                ? "♥ Quitar favorito"
                : "♡ Añadir a favoritos"}
        </button>
    `;

    $("modal").classList.remove("hidden");

    $("fav").onclick = () => {
        let a = JSON.parse(localStorage.favs || "[]");

        a = a.includes(id)
            ? a.filter(x => x !== id)
            : [...a, id];

        localStorage.favs = JSON.stringify(a);

        detail(id);
    };
}

// Cerrar ficha
function close() {
    $("modal").classList.add("hidden");
}

$("close").onclick = close;
$("shade").onclick = close;

document.onkeydown = event => {
    if (event.key === "Escape") close();
};

// Perfil sensorial
$("save").onclick = () => {
    localStorage.profile = JSON.stringify({
        n: $("pn").value,
        c: $("pc").value,
        l: $("pl").value,
        r: $("pr").checked
    });

    $("saved").textContent =
        "Preferencias guardadas en este dispositivo.";
};

let prof = JSON.parse(localStorage.profile || "{}");

$("pn").value = prof.n || "";
$("pc").value = prof.c || "";
$("pl").value = prof.l || "";
$("pr").checked = !!prof.r;

// Favoritos
function favorites() {
    const a = JSON.parse(localStorage.favs || "[]");

    $("favorites").innerHTML = a.length
        ? a.map(id => {
            const p = PLACES.find(x => x.id === id);

            if (!p) return "";

            return `
                <div class="place" onclick="detail(${id})">
                    <b>${p.name}</b>
                    <small>${p.type}</small>
                </div>
            `;
        }).join("")
        : "<p class='hint'>Todavía no tienes favoritos. Guarda espacios desde el mapa.</p>";
}

// Selector de espacios para aportaciones
$("place").innerHTML =
    '<option value="">Selecciona un espacio</option>' +
    PLACES.map(p =>
        `<option value="${p.id}">${p.name}</option>`
    ).join("");

// Formulario de aportaciones
$("form").onsubmit = event => {
    event.preventDefault();

    let a = JSON.parse(localStorage.contributions || "[]");

    const p = PLACES.find(x => x.id === +$("place").value);

    if (!p) return;

    a.unshift({
        name: p.name,
        n: $("cn").value,
        c: $("cc").value,
        l: $("cl").value,
        notes: $("notes").value,
        date: new Date().toLocaleString("es-ES")
    });

    localStorage.contributions = JSON.stringify(a);

    $("form").reset();

    $("sent").textContent =
        "¡Gracias! Aportación guardada en este navegador.";

    contributions();
};

// Mostrar aportaciones
function contributions() {
    let a = JSON.parse(localStorage.contributions || "[]");

    $("contributions").innerHTML = a.length
        ? a.map(x => `
            <p class="place">
                <b>${x.name}</b>

                <small>
                    Ruido: ${x.n} ·
                    Afluencia: ${x.c} ·
                    Luz: ${x.l}<br>

                    ${x.date}<br>
                    ${x.notes || ""}
                </small>
            </p>
        `).join("")
        : "<p class='hint'>Todavía no has enviado aportaciones.</p>";
}