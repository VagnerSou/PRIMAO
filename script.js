// --- Configurações Iniciais ---
let currentPayment = 'PIX';
const rideHistory = [
    { id: 1, date: "2026-04-10", origin: "Centro", destination: "Shopping", value: 25.50 }
];

// --- Funções de Navegação ---
function switchScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

    document.getElementById(`screen-${screenId}`).classList.add('active');
    document.getElementById(`btn-${screenId}`).classList.add('active');

    if (screenId === 'historico') renderHistory();
    lucide.createIcons(); // Recarrega ícones
}

// --- Cálculos de Preço ---
function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function updatePrices() {
    // Coordenadas fixas de exemplo
    const dist = haversineKm(-21.8481, -48.1158, -21.7842, -48.1789);
    const time = (dist / 40) * 60;

    const base = parseFloat(document.getElementById('baseFare').value);
    const pKm = parseFloat(document.getElementById('pricePerKm').value);
    const isSurge = document.getElementById('surgeEnabled').checked;
    const surgeMult = parseFloat(document.getElementById('surgeMultiplier').value);

    let price = base + (dist * pKm) + (time * 0.45);
    if (isSurge) price *= surgeMult;

    document.getElementById('display-price').innerText = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
    document.getElementById('display-details').innerText = `${dist.toFixed(1)} km • ${time.toFixed(0)} min`;
}

// --- Ações do Cliente ---
function setPayment(type) {
    currentPayment = type;
    document.getElementById('pay-pix').classList.toggle('active', type === 'PIX');
    document.getElementById('pay-card').classList.toggle('active', type === 'Cartão');
}

function confirmRide() {
    const btn = document.getElementById('btn-confirm');
    btn.disabled = true;
    btn.innerText = "Buscando motorista...";

    setTimeout(() => {
        btn.innerText = "Motorista Confirmado";
        document.getElementById('driver-status').classList.remove('hidden');
        lucide.createIcons();
    }, 2000);
}

// --- Histórico ---
function renderHistory() {
    const container = document.getElementById('history-list');
    container.innerHTML = rideHistory.map(ride => `
        <div class="history-item">
            <div>
                <strong>${ride.destination}</strong><br>
                <small>${ride.date} • ${ride.origin}</small>
            </div>
            <div style="text-align: right">
                <strong>R$ ${ride.value.toFixed(2)}</strong><br>
                <span style="font-size: 10px; color: green; font-weight: bold">FINALIZADA</span>
            </div>
        </div>
    `).join('');
}

// Inicialização
window.onload = () => {
    updatePrices();
    lucide.createIcons();
};