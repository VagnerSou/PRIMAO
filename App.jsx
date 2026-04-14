import React, { useEffect, useMemo, useState } from "react";
// Ícones do Lucide
import {
    MapPin, Car, Clock3, Wallet, Navigation, CalendarCheck, Phone, Route,
    User, MapPinned, Receipt, CheckCircle2, MessageCircle, BellRing,
    ShieldCheck, Search, History, Star, BadgeDollarSign, BarChart3,
    Users, Siren, CreditCard, Map as MapIcon
} from "lucide-react";

// Funções Utilitárias
function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function formatCurrency(value) {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value || 0);
}

function minutesToText(value) {
    if (!value || value <= 0) return "0 min";
    const h = Math.floor(value / 60);
    const m = Math.round(value % 60);
    return h > 0 ? `${h}h ${m}min` : `${m} min`;
}

export default function AppAgendaViagensCarro() {
    // Estados de Navegação e Interface
    const [appScreen, setAppScreen] = useState("home");
    const [rideStatus, setRideStatus] = useState("Aguardando solicitação");
    const [statusMessage, setStatusMessage] = useState("Sistema pronto.");

    // Estados do Cliente
    const [customerName, setCustomerName] = useState("");
    const [phone, setPhone] = useState("");
    const [originLabel, setOriginLabel] = useState("Santa Lúcia, SP");
    const [destinationLabel, setDestinationLabel] = useState("Araraquara, SP");
    const [selectedDate, setSelectedDate] = useState("2026-04-15");
    const [selectedTime, setSelectedTime] = useState("14:30");
    const [selectedPayment, setSelectedPayment] = useState("PIX");

    // Coordenadas (Simulação)
    const [clientLat, setClientLat] = useState("-21.8481");
    const [clientLng, setClientLng] = useState("-48.1158");
    const [destLat, setDestLat] = useState("-21.7842");
    const [destLng, setDestLng] = useState("-48.1789");
    const [carLat, setCarLat] = useState("-21.7944");
    const [carLng, setCarLng] = useState("-48.1756");

    // Configurações Administrativas (Tarifas)
    const [baseFare, setBaseFare] = useState("8.00");
    const [pricePerKm, setPricePerKm] = useState("2.80");
    const [pricePerMinute, setPricePerMinute] = useState("0.45");
    const [minimumFare, setMinimumFare] = useState("15.00");
    const [commissionRate, setCommissionRate] = useState("15");
    const [surgeEnabled, setSurgeEnabled] = useState(false);
    const [surgeMultiplier, setSurgeMultiplier] = useState("1.3");

    // Estados do Motorista
    const [driverName] = useState("Fabiedri");
    const [carPlate] = useState("ABC-1234");
    const [searchingDriver, setSearchingDriver] = useState(false);
    const [driverAccepted, setDriverAccepted] = useState(false);
    const [driverOnline, setDriverOnline] = useState(true);

    // Histórico
    const [rideHistory, setRideHistory] = useState([
        { id: 1, date: "2026-04-10", origin: "Centro", destination: "Shopping", value: 25.50, status: "Finalizada" }
    ]);

    // Lógica de Cálculo
    const isNightRide = useMemo(() => {
        const hour = Number(selectedTime.split(":")[0]);
        return hour >= 22 || hour < 6;
    }, [selectedTime]);

    const routeDistanceKm = useMemo(() => {
        return haversineKm(Number(clientLat), Number(clientLng), Number(destLat), Number(destLng));
    }, [clientLat, clientLng, destLat, destLng]);

    const tripMinutes = useMemo(() => (routeDistanceKm / 40) * 60, [routeDistanceKm]);

    const finalEstimatedPrice = useMemo(() => {
        const surge = surgeEnabled ? Number(surgeMultiplier) : 1;
        const raw = (Number(baseFare) + (routeDistanceKm * Number(pricePerKm)) + (tripMinutes * Number(pricePerMinute))) * surge;
        return Math.max(raw, Number(minimumFare));
    }, [baseFare, pricePerKm, pricePerMinute, routeDistanceKm, tripMinutes, surgeEnabled, surgeMultiplier]);

    // Ações
    const confirmRide = () => {
        setSearchingDriver(true);
        setRideStatus("Buscando motorista...");
        setTimeout(() => {
            setSearchingDriver(false);
            setDriverAccepted(true);
            setRideStatus("Motorista a caminho");
            setStatusMessage("Fabiedri aceitou sua viagem!");
        }, 2000);
    };

    const finishRide = () => {
        const newRide = {
            id: Date.now(),
            date: selectedDate,
            origin: originLabel,
            destination: destinationLabel,
            value: finalEstimatedPrice,
            status: "Finalizada"
        };
        setRideHistory([newRide, ...rideHistory]);
        setDriverAccepted(false);
        setRideStatus("Finalizada");
        setAppScreen("historico");
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans p-4 md:p-8 text-gray-900">
            {/* Menu Superior */}
            <nav className="flex gap-2 overflow-x-auto mb-8 no-scrollbar">
                {["home", "cliente", "motorista", "admin", "historico"].map((screen) => (
                    <button
                        key={screen}
                        onClick={() => setAppScreen(screen)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${appScreen === screen ? "bg-black text-white" : "bg-white text-gray-600 shadow-sm"
                            }`}
                    >
                        {screen.charAt(0).toUpperCase() + screen.slice(1)}
                    </button>
                ))}
            </nav>

            <div className="max-w-4xl mx-auto space-y-6">

                {/* TELA: HOME */}
                {appScreen === "home" && (
                    <div className="grid gap-6">
                        <header className="bg-blue-600 text-white p-8 rounded-3xl shadow-xl">
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <Car className="h-8 w-8" /> MobiAgenda
                            </h1>
                            <p className="mt-2 opacity-90">Agende suas viagens com precisão e transparência.</p>
                            <button onClick={() => setAppScreen("cliente")} className="mt-6 bg-white text-blue-600 px-6 py-3 rounded-xl font-bold hover:bg-gray-100 transition">
                                Solicitar Agora
                            </button>
                        </header>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border">
                                <Star className="text-yellow-500 mb-2" />
                                <h3 className="font-bold">Favoritos</h3>
                                <p className="text-xs text-gray-500">Seus destinos frequentes</p>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border">
                                <History className="text-blue-500 mb-2" />
                                <h3 className="font-bold">Histórico</h3>
                                <p className="text-xs text-gray-500">Veja suas últimas 10 viagens</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* TELA: CLIENTE (FORMULÁRIO) */}
                {appScreen === "cliente" && (
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-3xl shadow-sm border space-y-4">
                            <h2 className="text-xl font-bold">Para onde vamos?</h2>
                            <div className="space-y-3">
                                <input
                                    className="w-full p-3 bg-gray-50 border rounded-xl"
                                    placeholder="Seu Nome"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                />
                                <div className="grid grid-cols-2 gap-2">
                                    <input type="date" className="p-3 bg-gray-50 border rounded-xl text-sm" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
                                    <input type="time" className="p-3 bg-gray-50 border rounded-xl text-sm" value={selectedTime} onChange={(e) => setSelectedTime(e.target.value)} />
                                </div>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
                                    <input className="w-full pl-10 p-3 bg-gray-50 border rounded-xl" placeholder="Origem" value={originLabel} onChange={(e) => setOriginLabel(e.target.value)} />
                                </div>
                                <div className="relative">
                                    <Navigation className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
                                    <input className="w-full pl-10 p-3 bg-gray-50 border rounded-xl" placeholder="Destino" value={destinationLabel} onChange={(e) => setDestinationLabel(e.target.value)} />
                                </div>
                            </div>

                            <div className="pt-4">
                                <p className="text-xs text-gray-500 mb-2 font-medium uppercase">Pagamento</p>
                                <div className="flex gap-2">
                                    <button onClick={() => setSelectedPayment("PIX")} className={`flex-1 p-3 rounded-xl border text-sm font-bold ${selectedPayment === 'PIX' ? 'bg-black text-white' : 'bg-gray-50'}`}>PIX</button>
                                    <button onClick={() => setSelectedPayment("Cartão")} className={`flex-1 p-3 rounded-xl border text-sm font-bold ${selectedPayment === 'Cartão' ? 'bg-black text-white' : 'bg-gray-50'}`}>Cartão</button>
                                </div>
                            </div>

                            <button
                                onClick={confirmRide}
                                disabled={searchingDriver || driverAccepted}
                                className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold text-lg hover:bg-blue-700 disabled:bg-gray-300 transition"
                            >
                                {searchingDriver ? "Buscando..." : driverAccepted ? "Motorista Confirmado" : "Confirmar Viagem"}
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-blue-50 border border-blue-100 p-6 rounded-3xl">
                                <p className="text-blue-600 text-sm font-bold">Resumo Estimado</p>
                                <div className="mt-4 flex justify-between items-end">
                                    <div>
                                        <span className="text-4xl font-black text-blue-900">{formatCurrency(finalEstimatedPrice)}</span>
                                        <p className="text-sm text-blue-700">{routeDistanceKm.toFixed(1)} km • {tripMinutes.toFixed(0)} min</p>
                                    </div>
                                    <BadgeDollarSign className="h-10 w-10 text-blue-200" />
                                </div>
                            </div>

                            {driverAccepted && (
                                <div className="bg-white p-4 rounded-3xl border-2 border-green-500 flex items-center gap-4">
                                    <div className="h-12 w-12 bg-gray-200 rounded-full flex items-center justify-center"><User /></div>
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-500">Motorista a caminho</p>
                                        <p className="font-bold">{driverName} • {carPlate}</p>
                                    </div>
                                    <ShieldCheck className="text-green-500" />
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* TELA: ADMIN */}
                {appScreen === "admin" && (
                    <div className="bg-white p-8 rounded-3xl shadow-sm border">
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><BarChart3 /> Configuração de Tarifas</h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <label className="block text-sm font-bold">Tarifa Base (R$)</label>
                                <input type="number" className="w-full p-3 border rounded-xl" value={baseFare} onChange={(e) => setBaseFare(e.target.value)} />

                                <label className="block text-sm font-bold">Preço por KM (R$)</label>
                                <input type="number" className="w-full p-3 border rounded-xl" value={pricePerKm} onChange={(e) => setPricePerKm(e.target.value)} />
                            </div>
                            <div className="space-y-4">
                                <div className="p-4 bg-gray-50 rounded-2xl flex items-center justify-between">
                                    <div>
                                        <p className="font-bold">Preço Dinâmico</p>
                                        <p className="text-xs text-gray-500">Multiplicador global</p>
                                    </div>
                                    <input type="checkbox" checked={surgeEnabled} onChange={() => setSurgeEnabled(!surgeEnabled)} className="h-6 w-6" />
                                </div>
                                {surgeEnabled && (
                                    <input type="number" step="0.1" className="w-full p-3 border rounded-xl" value={surgeMultiplier} onChange={(e) => setSurgeMultiplier(e.target.value)} />
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* TELA: HISTÓRICO */}
                {appScreen === "historico" && (
                    <div className="space-y-4">
                        <h2 className="text-2xl font-bold">Suas Viagens</h2>
                        {rideHistory.map((ride) => (
                            <div key={ride.id} className="bg-white p-5 rounded-2xl shadow-sm border flex justify-between items-center">
                                <div>
                                    <p className="font-bold text-gray-800">{ride.destination}</p>
                                    <p className="text-xs text-gray-500">{ride.date} • {ride.origin}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-black text-lg">{formatCurrency(ride.value)}</p>
                                    <span className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold uppercase">Finalizada</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}