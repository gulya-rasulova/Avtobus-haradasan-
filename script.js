// 1. Firebase bağlantısı
const firebaseConfig = {
  apiKey: "AIzaSyB_wz3tk_erp5yGlI0RYB5kf7TTC9_l6Sw",
  authDomain: "baku-bus-f7a23.firebaseapp.com",
  databaseURL: "https://baku-bus-f7a23-default-rtdb.firebaseio.com",
  projectId: "baku-bus-f7a23",
  storageBucket: "baku-bus-f7a23.firebasestorage.app",
  messagingSenderId: "893451378482",
  appId: "1:893451378482:web:07360fffaab1c51f76412b",
  measurementId: "G-BVNP2VN6Y7"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const busRef = db.ref("qala_koroglu/status");

const stops=[
  { name: "Qala(mənim dayanacağım)", coords: [40.472072, 50.114054] },
  { name: "Milli Aviasiya akademiyası", coords: [40.455893, 50.069663] },
  { name: "Baku Expo Centre", coords: [40.436051, 50.031591] },
  { name: "Heydər Əliyev prospekti 370", coords: [40.440091, 50.012435] },
  { name: "Koroğlu metro stansiyası", coords: [40.420653, 49.918046]}
];

// Status ayarları
const statusConfig = {
  bos:  { text: "Oturmağa yer var",      color: "#22c55e" },
  orta: { text: "Ayaqüstü yer var",      color: "#eab308" },
  dolu: { text: "Doludur / Yer yoxdur",  color: "#ef4444" }
};

let currentStatus = localStorage.getItem("busStatus") || "bos";
let lastUpdated = Number(localStorage.getItem("busTime")) || Date.now();
let currentStopIndex = 0;

// Xəritəni qururuq
const map = L.map("map").setView(stops[0].coords, 14);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap"
}).addTo(map);

// Marşrut xəttini çəkirik
const routeLine = L.polyline(stops.map(s => s.coords), {
  color: "#3b82f6",
  weight: 5,
  opacity: 0.7
}).addTo(map);

// Dayanacaqlara kiçik nöqtələr qoyuruq
stops.forEach(stop => {
  L.circleMarker(stop.coords, {
    radius: 6,
    color: "#1e293b",
    fillColor: "#fff",
    fillOpacity: 1
  }).addTo(map).bindPopup(stop.name);
});

// Avtobus ikonası yaradırıq
function createBusIcon(color) {
  return L.divIcon({
    className: "",
    html: `<div class="bus-marker" style="border-color:${color};">🚌</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });
}

let busMarker = L.marker(stops[0].coords, {
  icon: createBusIcon(statusConfig[currentStatus].color) 
}).addTo(map);

// Ekrandakı statusu yeniləyirik (ən son məlumat köhnəni silir)
function renderStatus() {
  const info = statusConfig[currentStatus];
  document.getElementById("statusText").textContent = info.text;
  document.getElementById("statusDot").style.backgroundColor = info.color;
  document.getElementById("statusCard").style.borderLeftColor = info.color;
  busMarker.setIcon(createBusIcon(info.color));
  updateTimeLabel();
}

// İstifadəçi düyməyə basanda
function updateStatus(newStatus) {
  busRef.set({
    status: newStatus,
    time: Date.now()
  });
}
busRef.on("value", (snapshot) => {
  const data = snapshot.val();
  if (data) {
    currentStatus = data.status;
    lastUpdated = data.time;
    renderStatus();
  }
});

// Zaman etiketini hesablayır ("indicə", "1 dəq əvvəl"...)
function updateTimeLabel() {
  const diffMinutes = Math.floor((Date.now() - lastUpdated) / 60000);
  const label = diffMinutes === 0 ? "indicə" : `${diffMinutes} dəq əvvəl`;
  document.getElementById("timeLabel").textContent = label;
}

// Avtobusun xəritədə simulyasiya hərəkəti (hər 3.5 saniyədə növbəti dayanacaq)
setInterval(() => {
  currentStopIndex = (currentStopIndex + 1) % stops.length;
  const nextStop = stops[currentStopIndex];
  busMarker.setLatLng(nextStop.coords);
  document.getElementById("nextStop").textContent = nextStop.name;
}, 3500);

// Hər 15 saniyədən bir zaman etiketini təzələyir
setInterval(updateTimeLabel, 15000);

// İlk açılışda göstər
renderStatus();
document.getElementById("nextStop").textContent = stops[1].name;
