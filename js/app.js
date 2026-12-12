const { useState, useEffect, useMemo, useRef } = React;
const { motion, AnimatePresence } = window.Motion;

// Configuración global para WhatsApp y Google Sheets Webhook
const ADVISOR_WHATSAPP = "573114411028"; // Reemplazar con el número del asesor (ej: 573101234567)
const GOOGLE_SHEETS_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbwymD6wabg2sLmpxni8xEjqwuBMS9n_Tw2j00czoSeLxMe6tDOOcbv9EUebG5jSmXYifw/exec"; // Pegar aquí la URL de Google Apps Script si se desea conectar

function App() {
    const [currency, setCurrency] = useState('COP');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchDestination, setSearchDestination] = useState('');
    const [searchCheckIn, setSearchCheckIn] = useState('2026-06-15');
    const [searchCheckOut, setSearchCheckOut] = useState('2026-06-18');
    const [searchGuests, setSearchGuests] = useState(4); // Número exacto de huéspedes
    
    // Estados para autocompletado de destino y selector de huéspedes
    const [isDestinationOpen, setIsDestinationOpen] = useState(false);
    const [isGuestsOpen, setIsGuestsOpen] = useState(false);
    const destinationRef = useRef(null);
    const guestsRef = useRef(null);

    // Estado para el modal de reserva
    const [selectedProperty, setSelectedProperty] = useState(null);
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [isConfirmed, setIsConfirmed] = useState(false);
    const [favorites, setFavorites] = useState({});

    // Estados editables dentro del modal de reserva
    const [modalCheckIn, setModalCheckIn] = useState('2026-06-15');
    const [modalCheckOut, setModalCheckOut] = useState('2026-06-18');
    const [modalGuests, setModalGuests] = useState(2);
    const [includePet, setIncludePet] = useState(false);
    const [clientName, setClientName] = useState('');
    const [clientPhone, setClientPhone] = useState('');
    const [clientNotes, setClientNotes] = useState('');

    // Obtener categorías y destinos únicos desde el módulo de datos
    const categories = window.AlojamientosDB.getCategories();
    
    const uniqueDestinations = useMemo(() => {
        const props = window.AlojamientosDB.getAllProperties();
        const locations = props.map(p => p.location);
        return [...new Set(locations)];
    }, []);

    // Cerrar menús desplegables al hacer click fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (destinationRef.current && !destinationRef.current.contains(event.target)) {
                setIsDestinationOpen(false);
            }
            if (guestsRef.current && !guestsRef.current.contains(event.target)) {
                setIsGuestsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Favoritos toggle
    const toggleFavorite = (id, e) => {
        e.stopPropagation();
        setFavorites(prev => ({ ...prev, [id]: !prev[id] }));
    };

    // Calcular noches entre check-in y check-out
    const nightsCount = useMemo(() => {
        const start = new Date(searchCheckIn);
        const end = new Date(searchCheckOut);
        const diffTime = end - start;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 3;
    }, [searchCheckIn, searchCheckOut]);

    // Filtrado de propiedades considerando categoría, destino y número de huéspedes
    const filteredProperties = useMemo(() => {
        const allProps = window.AlojamientosDB.filterProperties({
            category: selectedCategory,
            destination: searchDestination
        });

        // Filtrar adicionalmente por capacidad de huéspedes seleccionada
        return allProps.filter(prop => prop.guests >= searchGuests);
    }, [selectedCategory, searchDestination, searchGuests]);

    // Formateador de moneda
    const formatPrice = (prop) => {
        if (currency === 'COP') {
            return `$${prop.priceCOP.toLocaleString('es-CO')} COP`;
        } else {
            return `$${prop.priceUSD} USD`;
        }
    };

    // Iconos Lucide re-render
    useEffect(() => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }, [selectedCategory, isBookingModalOpen, filteredProperties, isDestinationOpen, isGuestsOpen]);

    const handleOpenBooking = (prop) => {
        setSelectedProperty(prop);
        setModalGuests(Math.min(searchGuests, prop.guests));
        setIncludePet(false);
        setClientName('');
        setClientPhone('');
        setClientNotes('');
        setIsConfirmed(false);
        setIsBookingModalOpen(true);
    };

    // Calcular noches dinámicamente en el modal
    const modalNights = useMemo(() => {
        const start = new Date(modalCheckIn);
        const end = new Date(modalCheckOut);
        const diffTime = end - start;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 1;
    }, [modalCheckIn, modalCheckOut]);

    // Calcular costos totales en el modal
    const modalPricing = useMemo(() => {
        if (!selectedProperty) return { baseCOP: 0, baseUSD: 0, cleaningCOP: 120000, cleaningUSD: 30, taxCOP: 0, taxUSD: 0, totalCOP: 0, totalUSD: 0 };
        
        const baseCOP = selectedProperty.priceCOP * modalNights;
        const baseUSD = selectedProperty.priceUSD * modalNights;
        const cleaningCOP = 120000;
        const cleaningUSD = 30;
        const taxCOP = Math.round(baseCOP * 0.19);
        const taxUSD = Math.round(baseUSD * 0.19);
        const totalCOP = baseCOP + cleaningCOP + taxCOP;
        const totalUSD = baseUSD + cleaningUSD + taxUSD;

        return { baseCOP, baseUSD, cleaningCOP, cleaningUSD, taxCOP, taxUSD, totalCOP, totalUSD };
    }, [selectedProperty, modalNights]);

    // Manejar envío de solicitud de reserva (Google Sheets + WhatsApp)
    const handleConfirmBooking = (e) => {
        e.preventDefault();
        if (!clientName.trim() || !clientPhone.trim()) {
            alert('Por favor completa tu Nombre y Teléfono/WhatsApp.');
            return;
        }

        const bookingData = {
            timestamp: new Date().toISOString(),
            propertyId: selectedProperty.id,
            propertyTitle: selectedProperty.title,
            location: selectedProperty.location,
            checkIn: modalCheckIn,
            checkOut: modalCheckOut,
            nights: modalNights,
            guests: modalGuests,
            includePet: includePet ? 'Sí' : 'No',
            clientName,
            clientPhone,
            clientNotes,
            currency,
            estimatedTotal: currency === 'COP' ? `$${modalPricing.totalCOP.toLocaleString('es-CO')} COP` : `$${modalPricing.totalUSD} USD`
        };

        // Enviar a Google Sheets Webhook si está configurado
        if (GOOGLE_SHEETS_WEBHOOK_URL && GOOGLE_SHEETS_WEBHOOK_URL.trim() !== '') {
            fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bookingData)
            }).catch(err => console.log('Google Sheets Sync:', err));
        }

        // Construir mensaje ordenado para WhatsApp
        const waMessage = `Hola, quiero solicitar la siguiente reserva en Evasión & Natura:
🏡 *${selectedProperty.title}*
📍 Ubicación: ${selectedProperty.location}
📅 Check-in: ${modalCheckIn}
📅 Check-out: ${modalCheckOut} (${modalNights} noches)
👥 Huéspedes: ${modalGuests}
🐾 Incluye mascota: ${includePet ? 'Sí' : 'No'}
👤 Cliente: ${clientName}
📞 Teléfono: ${clientPhone}
💬 Notas: ${clientNotes || 'Ninguna'}
💰 Total Estimado: ${bookingData.estimatedTotal} (${currency})`.trim();

        // Abrir WhatsApp en nueva pestaña
        const whatsappUrl = `https://wa.me/${ADVISOR_WHATSAPP}?text=${encodeURIComponent(waMessage)}`;
        window.open(whatsappUrl, '_blank');

        setIsConfirmed(true);
    };

    return (
        <div className="min-h-screen flex flex-col bg-ivory-50">
            {/* NAVBAR */}
            <header className="sticky top-0 z-40 glass-nav border-b border-ivory-200 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center space-x-3 cursor-pointer" onClick={() => { setSelectedCategory('all'); setSearchDestination(''); }}>
                        <div className="w-11 h-11 rounded-xl bg-forest-900 flex items-center justify-center text-white shadow-md">
                            <i data-lucide="palmtree" className="w-6 h-6"></i>
                        </div>
                        <div>
                            <span className="text-xl font-serif font-bold text-forest-900 tracking-tight">Evasión & Natura</span>
                            <span className="block text-xs uppercase tracking-widest text-amber-600 font-semibold">Exclusivo Colombia</span>
                        </div>
                    </div>

                    {/* Enlaces de navegación rápidos */}
                    <nav className="hidden md:flex items-center space-x-8 font-medium text-sm text-charcoal-800">
                        <button onClick={() => setSelectedCategory('all')} className="hover:text-forest-900 transition-colors">Explorar</button>
                        <button onClick={() => setSelectedCategory('fincas_campestres')} className="hover:text-forest-900 transition-colors">Fincas Campestres</button>
                        <button onClick={() => setSelectedCategory('hoteles_boutique')} className="hover:text-forest-900 transition-colors">Hoteles Boutique</button>
                        <button onClick={() => setSelectedCategory('weekend')} className="hover:text-forest-900 transition-colors">Ofertas Fin de Semana</button>
                    </nav>

                    {/* Controles derechos: Moneda y Acciones */}
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center bg-ivory-100 rounded-xl p-1 border border-ivory-200 text-xs font-semibold">
                            <button 
                                onClick={() => setCurrency('COP')}
                                className={`px-3 py-1.5 rounded-lg transition-all ${currency === 'COP' ? 'bg-forest-900 text-white shadow-sm' : 'text-charcoal-800 hover:text-forest-900'}`}
                            >
                                COP $
                            </button>
                            <button 
                                onClick={() => setCurrency('USD')}
                                className={`px-3 py-1.5 rounded-lg transition-all ${currency === 'USD' ? 'bg-forest-900 text-white shadow-sm' : 'text-charcoal-800 hover:text-forest-900'}`}
                            >
                                USD $
                            </button>
                        </div>

                        <button className="hidden sm:inline-flex items-center space-x-2 text-sm font-semibold text-forest-900 bg-forest-900/10 hover:bg-forest-900/15 px-4 py-2.5 rounded-xl transition-all">
                            <i data-lucide="plus-circle" className="w-4 h-4"></i>
                            <span>Publica tu propiedad</span>
                        </button>

                        <button className="w-10 h-10 rounded-xl bg-forest-900 text-white flex items-center justify-center hover:bg-forest-950 shadow-md transition-all">
                            <i data-lucide="user" className="w-5 h-5"></i>
                        </button>
                    </div>
                </div>
            </header>

            {/* HERO SECTION CON BUSCADOR FLOTANTE AVANZADO */}
            <section className="relative min-h-[580px] lg:min-h-[640px] flex items-center justify-center overflow-hidden">
                {/* Imagen de fondo de alto impacto */}
                <div className="absolute inset-0 z-0">
                    <img 
                        src="https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=2000&q=85" 
                        alt="Finca campestre con piscina infinita"
                        className="w-full h-full object-cover object-center scale-105 animate-pulse duration-[10000ms]"
                    />
                    <div className="absolute inset-0 hero-gradient"></div>
                </div>

                {/* Contenido Hero */}
                <div className="relative z-10 max-w-5xl mx-auto px-4 text-center pt-8 pb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="inline-flex items-center space-x-2 bg-white/15 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-6 border border-white/20 shadow-sm">
                            <i data-lucide="sparkles" className="w-3.5 h-3.5 text-amber-400"></i>
                            <span>Colección Exclusiva 2026</span>
                        </span>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-tight mb-6 drop-shadow-sm">
                            Escapadas inolvidables a un clic:<br className="hidden sm:inline" /> reserva fincas y hoteles exclusivos.
                        </h1>
                        <p className="text-lg text-ivory-100 max-w-2xl mx-auto font-light mb-10 drop-shadow">
                            Disfrute de la naturaleza, el confort y la privacidad en los mejores destinos campestres de Colombia.
                        </p>
                    </motion.div>

                    {/* Buscador Flotante Interactivo Avanzado */}
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.2 }}
                        className="bg-white rounded-3xl p-3 shadow-2xl max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 border border-ivory-200 relative text-left"
                    >
                        {/* 1. Destino con Autocompletado Desplegable */}
                        <div className="relative p-3 rounded-2xl hover:bg-ivory-50 transition-colors cursor-pointer" ref={destinationRef}>
                            <div className="flex items-center space-x-3" onClick={() => setIsDestinationOpen(prev => !prev)}>
                                <div className="w-10 h-10 rounded-xl bg-forest-900/10 text-forest-900 flex items-center justify-center shrink-0">
                                    <i data-lucide="map-pin" className="w-5 h-5"></i>
                                </div>
                                <div className="w-full">
                                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">Destino</label>
                                    <input 
                                        type="text" 
                                        placeholder="¿A dónde quieres ir?" 
                                        value={searchDestination}
                                        onChange={(e) => {
                                            setSearchDestination(e.target.value);
                                            setIsDestinationOpen(true);
                                        }}
                                        onClick={() => setIsDestinationOpen(true)}
                                        className="w-full text-sm font-semibold text-charcoal-800 bg-transparent focus:outline-none placeholder:text-gray-400 cursor-pointer"
                                    />
                                </div>
                            </div>

                            {/* Dropdown de sugerencias de destinos */}
                            {isDestinationOpen && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-ivory-200 z-50 overflow-hidden max-h-60 overflow-y-auto">
                                    <div 
                                        className="px-4 py-2.5 text-xs font-semibold text-gray-500 hover:bg-ivory-100 cursor-pointer border-b border-ivory-100"
                                        onClick={() => { setSearchDestination(''); setIsDestinationOpen(false); }}
                                    >
                                        🌐 Todos los destinos
                                    </div>
                                    {uniqueDestinations
                                        .filter(loc => loc.toLowerCase().includes(searchDestination.toLowerCase()))
                                        .map((loc, idx) => (
                                            <div 
                                                key={idx}
                                                className="px-4 py-3 text-xs font-semibold text-charcoal-800 hover:bg-forest-900 hover:text-white transition-colors cursor-pointer flex items-center space-x-2"
                                                onClick={() => {
                                                    setSearchDestination(loc);
                                                    setIsDestinationOpen(false);
                                                }}
                                            >
                                                <i data-lucide="map-pin" className="w-3.5 h-3.5"></i>
                                                <span>{loc}</span>
                                            </div>
                                        ))
                                    }
                                </div>
                            )}
                        </div>

                        {/* 2. Check-in con selector de fecha nativo */}
                        <div className="flex items-center space-x-3 p-3 rounded-2xl hover:bg-ivory-50 transition-colors">
                            <div className="w-10 h-10 rounded-xl bg-forest-900/10 text-forest-900 flex items-center justify-center shrink-0">
                                <i data-lucide="calendar" className="w-5 h-5"></i>
                            </div>
                            <div className="w-full">
                                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">Check-in</label>
                                <input 
                                    type="date" 
                                    value={searchCheckIn}
                                    onChange={(e) => setSearchCheckIn(e.target.value)}
                                    className="w-full text-xs font-semibold text-charcoal-800 bg-transparent focus:outline-none cursor-pointer pt-0.5"
                                />
                            </div>
                        </div>

                        {/* 3. Check-out con selector de fecha nativo */}
                        <div className="flex items-center space-x-3 p-3 rounded-2xl hover:bg-ivory-50 transition-colors">
                            <div className="w-10 h-10 rounded-xl bg-forest-900/10 text-forest-900 flex items-center justify-center shrink-0">
                                <i data-lucide="calendar-check" className="w-5 h-5"></i>
                            </div>
                            <div className="w-full">
                                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">Check-out</label>
                                <input 
                                    type="date" 
                                    value={searchCheckOut}
                                    onChange={(e) => setSearchCheckOut(e.target.value)}
                                    className="w-full text-xs font-semibold text-charcoal-800 bg-transparent focus:outline-none cursor-pointer pt-0.5"
                                />
                            </div>
                        </div>

                        {/* 4. Huéspedes con selector flexible interactivo */}
                        <div className="relative p-3 rounded-2xl hover:bg-ivory-50 transition-colors cursor-pointer" ref={guestsRef}>
                            <div className="flex items-center space-x-3" onClick={() => setIsGuestsOpen(prev => !prev)}>
                                <div className="w-10 h-10 rounded-xl bg-forest-900/10 text-forest-900 flex items-center justify-center shrink-0">
                                    <i data-lucide="users" className="w-5 h-5"></i>
                                </div>
                                <div className="w-full">
                                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">Huéspedes</label>
                                    <div className="text-xs font-semibold text-charcoal-800 pt-0.5">
                                        {searchGuests} {searchGuests === 1 ? 'huésped' : 'huéspedes'}
                                    </div>
                                </div>
                            </div>

                            {/* Dropdown de selección de huéspedes */}
                            {isGuestsOpen && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-ivory-200 z-50 p-4 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-charcoal-800">Número de huéspedes:</span>
                                        <span className="text-sm font-bold text-forest-900">{searchGuests}</span>
                                    </div>
                                    <div className="flex items-center justify-between space-x-2">
                                        {[1, 2, 3, 4, 5, 6, 8, 10, 14, 18].map(num => (
                                            <button
                                                key={num}
                                                type="button"
                                                onClick={() => {
                                                    setSearchGuests(num);
                                                    setIsGuestsOpen(false);
                                                }}
                                                className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${
                                                    searchGuests === num 
                                                        ? 'bg-forest-900 text-white shadow-sm' 
                                                        : 'bg-ivory-100 text-charcoal-800 hover:bg-ivory-200'
                                                }`}
                                            >
                                                {num}
                                            </button>
                                        ))}
                                    </div>
                                    <p className="text-[10px] text-gray-400 text-center">Filtra alojamientos con capacidad para este grupo o más.</p>
                                </div>
                            )}
                        </div>

                        {/* 5. Botón Buscar */}
                        <button className="bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-2xl px-6 py-4 flex items-center justify-center space-x-2 shadow-lg hover:shadow-amber-600/30 transition-all self-center">
                            <i data-lucide="search" className="w-5 h-5"></i>
                            <span>Buscar</span>
                        </button>
                    </motion.div>
                </div>
            </section>

            {/* BARRA DE CATEGORÍAS RÁPIDAS CON ICONOS */}
            <section className="bg-white border-b border-ivory-200 sticky top-20 z-30 shadow-xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center space-x-4 overflow-x-auto no-scrollbar py-1">
                        {categories.map(cat => {
                            const isActive = selectedCategory === cat.id;
                            return (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className={`flex items-center space-x-2 px-5 py-3 rounded-2xl whitespace-nowrap text-sm font-semibold transition-all shrink-0 ${
                                        isActive 
                                            ? 'bg-forest-900 text-white shadow-md scale-105' 
                                            : 'bg-ivory-100 text-charcoal-800 hover:bg-ivory-200'
                                    }`}
                                >
                                    <i data-lucide={cat.icon} className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-forest-900'}`}></i>
                                    <span>{cat.name}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* GRID DE PROPIEDADES DESTACADAS */}
            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest-900">
                            {selectedCategory === 'all' ? 'Alojamientos Destacados en Colombia' : categories.find(c => c.id === selectedCategory)?.name}
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Mostrando {filteredProperties.length} propiedades exclusivas verificadas para {searchGuests} huéspedes
                        </p>
                    </div>
                    <div className="hidden sm:flex items-center space-x-2 text-xs font-semibold text-gray-500 bg-ivory-100 px-4 py-2 rounded-xl border border-ivory-200">
                        <i data-lucide="shield-check" className="w-4 h-4 text-forest-900"></i>
                        <span>Garantía de Estadías Seguras</span>
                    </div>
                </div>

                {filteredProperties.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl border border-ivory-200 p-8 shadow-xs">
                        <div className="w-16 h-16 bg-ivory-100 rounded-full flex items-center justify-center mx-auto text-forest-900 mb-4">
                            <i data-lucide="search-x" className="w-8 h-8"></i>
                        </div>
                        <h3 className="text-lg font-serif font-bold text-charcoal-900">No encontramos alojamientos con esos criterios</h3>
                        <p className="text-sm text-gray-500 mt-1 mb-6">Intenta cambiando el filtro de categoría, destino o reduciendo el número de huéspedes.</p>
                        <button 
                            onClick={() => { setSelectedCategory('all'); setSearchDestination(''); setSearchGuests(4); }}
                            className="bg-forest-900 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-forest-950 transition-all"
                        >
                            Ver todos los alojamientos
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredProperties.map(prop => {
                            const isFav = favorites[prop.id];
                            return (
                                <motion.div
                                    key={prop.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.3 }}
                                    className="bg-white rounded-3xl overflow-hidden border border-ivory-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group cursor-pointer"
                                    onClick={() => handleOpenBooking(prop)}
                                >
                                    {/* Imagen y badges */}
                                    <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                                        <img 
                                            src={prop.image} 
                                            alt={prop.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                        <div className="absolute top-3 left-3 flex gap-2">
                                            <span className="bg-forest-900/90 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                                                {prop.badge}
                                            </span>
                                            {prop.petFriendly && (
                                                <span className="bg-white/90 backdrop-blur-md text-forest-900 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm flex items-center space-x-1">
                                                    <i data-lucide="dog" className="w-3 h-3"></i>
                                                </span>
                                            )}
                                        </div>

                                        <button 
                                            onClick={(e) => toggleFavorite(prop.id, e)}
                                            className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all shadow-sm ${
                                                isFav ? 'bg-rose-500 text-white scale-110' : 'bg-white/80 text-charcoal-800 hover:bg-white'
                                            }`}
                                        >
                                            <i data-lucide="heart" className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`}></i>
                                        </button>

                                        <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg flex items-center space-x-1">
                                            <i data-lucide="map-pin" className="w-3 h-3 text-amber-400"></i>
                                            <span>{prop.location}</span>
                                        </div>
                                    </div>

                                    {/* Contenido de la tarjeta */}
                                    <div className="p-5 flex flex-col flex-grow justify-between">
                                        <div>
                                            <div className="flex items-center justify-between mb-1.5">
                                                <span className="text-xs font-bold uppercase tracking-wider text-amber-600">{prop.type}</span>
                                                <div className="flex items-center space-x-1 text-xs font-bold text-charcoal-900 bg-ivory-100 px-2 py-0.5 rounded-md">
                                                    <i data-lucide="star" className="w-3 h-3 text-amber-500 fill-amber-500"></i>
                                                    <span>{prop.rating}</span>
                                                    <span className="text-gray-400 font-normal">({prop.reviews})</span>
                                                </div>
                                            </div>

                                            <h3 className="font-serif font-bold text-base text-charcoal-900 line-clamp-1 group-hover:text-forest-900 transition-colors">
                                                {prop.title}
                                            </h3>

                                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                                {prop.description}
                                            </p>

                                            <div className="flex items-center space-x-3 mt-3 text-xs text-gray-600 font-medium">
                                                <span className="flex items-center space-x-1">
                                                    <i data-lucide="users" className="w-3.5 h-3.5 text-forest-900"></i>
                                                    <span>Hasta {prop.guests} huéspedes</span>
                                                </span>
                                                <span>•</span>
                                                <span className="flex items-center space-x-1">
                                                    <i data-lucide="bed-double" className="w-3.5 h-3.5 text-forest-900"></i>
                                                    <span>{prop.bedrooms} hab</span>
                                                </span>
                                            </div>
                                        </div>

                                        <div className="pt-4 mt-4 border-t border-ivory-200 flex items-center justify-between">
                                            <div>
                                                <span className="text-xs text-gray-500 block">Precio por noche</span>
                                                <span className="text-base font-bold text-forest-900">{formatPrice(prop)}</span>
                                            </div>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); handleOpenBooking(prop); }}
                                                className="bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-all"
                                            >
                                                Reservar ahora
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </main>

            {/* SECCIÓN DE BENEFICIOS / CONFIANZA */}
            <section className="bg-ivory-100 border-y border-ivory-200 py-16 mt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <span className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-2 block">Garantía Evasión & Natura</span>
                        <h2 className="text-3xl font-serif font-bold text-forest-900">¿Por qué reservar con nosotros?</h2>
                        <p className="text-sm text-gray-600 mt-2">Diseñamos cada experiencia para brindarle total tranquilidad y confort en su descanso.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-white p-8 rounded-3xl border border-ivory-200 shadow-sm text-center">
                            <div className="w-14 h-14 bg-forest-900/10 text-forest-900 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <i data-lucide="shield-check" className="w-7 h-7"></i>
                            </div>
                            <h3 className="font-serif font-bold text-lg text-charcoal-900 mb-2">Reserva 100% Verificada</h3>
                            <p className="text-sm text-gray-500 leading-relaxed">
                                Inspeccionamos cada finca y hotel personalmente para garantizar que cumpla con los más altos estándares de calidad y dotación.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-3xl border border-ivory-200 shadow-sm text-center">
                            <div className="w-14 h-14 bg-forest-900/10 text-forest-900 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <i data-lucide="calendar-check" className="w-7 h-7"></i>
                            </div>
                            <h3 className="font-serif font-bold text-lg text-charcoal-900 mb-2">Cancelación Flexible 48h</h3>
                            <p className="text-sm text-gray-500 leading-relaxed">
                                Modifique o cancele su estadía sin penalización hasta 48 horas antes de su fecha de llegada estipulada.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-3xl border border-ivory-200 shadow-sm text-center">
                            <div className="w-14 h-14 bg-forest-900/10 text-forest-900 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <i data-lucide="headphones" className="w-7 h-7"></i>
                            </div>
                            <h3 className="font-serif font-bold text-lg text-charcoal-900 mb-2">Atención Personalizada 24/7</h3>
                            <p className="text-sm text-gray-500 leading-relaxed">
                                Un conserje dedicado le asistirá vía WhatsApp antes, durante y después de su estadía para cualquier requerimiento especial.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* FOOTER PROFESIONAL */}
            <footer className="bg-charcoal-900 text-white pt-16 pb-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-gray-800">
                        <div className="lg:col-span-2">
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="w-10 h-10 rounded-xl bg-forest-900 flex items-center justify-center text-white">
                                    <i data-lucide="palmtree" className="w-5 h-5"></i>
                                </div>
                                <span className="text-xl font-serif font-bold tracking-tight">Evasión & Natura</span>
                            </div>
                            <p className="text-sm text-gray-400 max-w-sm mb-6 leading-relaxed">
                                La plataforma líder en alquiler vacacional de alta gama en Colombia. Fincas campestres con piscina, hoteles boutique y refugios naturales.
                            </p>
                            <div className="flex items-center space-x-4">
                                <a href="#" className="w-10 h-10 rounded-xl bg-gray-800 hover:bg-forest-900 flex items-center justify-center transition-colors">
                                    <i data-lucide="instagram" className="w-4 h-4"></i>
                                </a>
                                <a href="#" className="w-10 h-10 rounded-xl bg-gray-800 hover:bg-forest-900 flex items-center justify-center transition-colors">
                                    <i data-lucide="facebook" className="w-4 h-4"></i>
                                </a>
                                <a href="#" className="w-10 h-10 rounded-xl bg-gray-800 hover:bg-forest-900 flex items-center justify-center transition-colors">
                                    <i data-lucide="message-circle" className="w-4 h-4"></i>
                                </a>
                            </div>
                        </div>

                        <div>
                            <h4 className="font-semibold text-sm uppercase tracking-wider mb-4 text-amber-400">Alojamientos</h4>
                            <ul className="space-y-3 text-sm text-gray-400">
                                <li><a href="#" className="hover:text-white transition-colors">Fincas con Piscina</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Hoteles Boutique</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Cabañas en la Montaña</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Glamping de Lujo</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-semibold text-sm uppercase tracking-wider mb-4 text-amber-400">Compañía</h4>
                            <ul className="space-y-3 text-sm text-gray-400">
                                <li><a href="#" className="hover:text-white transition-colors">Acerca de nosotros</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Programa de Anfitriones</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Política de Privacidad</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Términos y Condiciones</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-semibold text-sm uppercase tracking-wider mb-4 text-amber-400">Ofertas Fin de Semana</h4>
                            <p className="text-xs text-gray-400 mb-4">Suscríbete y recibe un 15% de descuento en tu primera reserva de finca.</p>
                            <form onSubmit={(e) => { e.preventDefault(); alert('¡Gracias por suscribirte!'); }} className="space-y-2">
                                <input 
                                    type="email" 
                                    placeholder="Tu correo electrónico" 
                                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                                    required
                                />
                                <button type="submit" className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs py-2.5 rounded-xl transition-all shadow-md">
                                    Suscribirme
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
                        <p>© 2026 Evasión & Natura S.A.S. Todos los derechos reservados. NIT 901.456.789-1</p>
                        <div className="flex items-center space-x-6 mt-4 sm:mt-0">
                            <span>Pagos seguros con PSE, Tarjetas y Bancolombia</span>
                        </div>
                    </div>
                </div>
            </footer>

            {/* MODAL / PANEL DE RESERVA RÁPIDA */}
            <AnimatePresence>
                {isBookingModalOpen && selectedProperty && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-ivory-200 my-8"
                        >
                            {/* Cabecera del modal */}
                            <div className="relative h-56 sm:h-64">
                                <img src={selectedProperty.image} alt={selectedProperty.title} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                                <button 
                                    onClick={() => setIsBookingModalOpen(false)}
                                    className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/70 transition-all"
                                >
                                    <i data-lucide="x" className="w-5 h-5"></i>
                                </button>
                                <div className="absolute bottom-4 left-6 right-6 text-white">
                                    <span className="bg-amber-600 text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                                        {selectedProperty.type}
                                    </span>
                                    <h3 className="font-serif font-bold text-xl sm:text-2xl mt-2 drop-shadow">{selectedProperty.title}</h3>
                                    <p className="text-xs text-ivory-100 flex items-center space-x-1 mt-1">
                                        <i data-lucide="map-pin" className="w-3.5 h-3.5 text-amber-400"></i>
                                        <span>{selectedProperty.location}</span>
                                    </p>
                                </div>
                            </div>

                            {/* Cuerpo del modal / Resumen de reserva editable */}
                            <div className="p-6 sm:p-8 max-h-[80vh] overflow-y-auto">
                                {isConfirmed ? (
                                    <div className="text-center py-8 space-y-4">
                                        <div className="w-16 h-16 bg-forest-900 text-white rounded-full flex items-center justify-center mx-auto shadow-lg">
                                            <i data-lucide="check" className="w-8 h-8"></i>
                                        </div>
                                        <h4 className="font-serif font-bold text-2xl text-forest-900">¡Reserva Solicitada con Éxito!</h4>
                                        <p className="text-sm text-gray-600 max-w-md mx-auto">
                                            Hemos abierto WhatsApp con el resumen para <strong className="text-charcoal-900">{selectedProperty.title}</strong>. Un asesor continuará la atención y confirmación de pago de inmediato.
                                        </p>
                                        <button 
                                            onClick={() => setIsBookingModalOpen(false)}
                                            className="bg-forest-900 hover:bg-forest-950 text-white font-semibold px-8 py-3 rounded-xl text-sm transition-all shadow-md mt-4"
                                        >
                                            Volver al catálogo
                                        </button>
                                    </div>
                                ) : (
                                    <form onSubmit={handleConfirmBooking} className="space-y-6">
                                        <div>
                                            <h4 className="font-serif font-bold text-lg text-charcoal-900 mb-1">Personaliza tu estancia</h4>
                                            <p className="text-xs text-gray-500">Puedes modificar fechas, huéspedes y datos de contacto antes de solicitar.</p>
                                        </div>
                                        
                                        {/* Fechas y Huéspedes editables */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="bg-ivory-100 p-4 rounded-2xl border border-ivory-200 space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <label className="text-[11px] font-bold uppercase text-gray-500">Check-in / Check-out</label>
                                                    <span className="text-[11px] text-forest-900 font-bold">{modalNights} {modalNights === 1 ? 'noche' : 'noches'}</span>
                                                </div>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <div>
                                                        <span className="text-[10px] text-gray-400 block">Llegada</span>
                                                        <input 
                                                            type="date" 
                                                            value={modalCheckIn}
                                                            onChange={(e) => setModalCheckIn(e.target.value)}
                                                            className="w-full text-xs font-semibold text-charcoal-900 bg-white p-2 rounded-xl border border-ivory-200 focus:outline-none"
                                                            required
                                                        />
                                                    </div>
                                                    <div>
                                                        <span className="text-[10px] text-gray-400 block">Salida</span>
                                                        <input 
                                                            type="date" 
                                                            value={modalCheckOut}
                                                            onChange={(e) => setModalCheckOut(e.target.value)}
                                                            className="w-full text-xs font-semibold text-charcoal-900 bg-white p-2 rounded-xl border border-ivory-200 focus:outline-none"
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="bg-ivory-100 p-4 rounded-2xl border border-ivory-200 flex flex-col justify-between">
                                                <div className="flex justify-between items-center mb-2">
                                                    <label className="text-[11px] font-bold uppercase text-gray-500">Huéspedes</label>
                                                    <span className="text-[11px] text-forest-900 font-bold">Máx. {selectedProperty.guests}</span>
                                                </div>
                                                <div className="flex items-center justify-between bg-white px-4 py-2 rounded-xl border border-ivory-200">
                                                    <span className="text-xs font-semibold text-charcoal-900">{modalGuests} {modalGuests === 1 ? 'huésped' : 'huéspedes'}</span>
                                                    <div className="flex items-center space-x-2">
                                                        <button 
                                                            type="button"
                                                            onClick={() => setModalGuests(prev => Math.max(1, prev - 1))}
                                                            className="w-7 h-7 rounded-lg bg-ivory-100 hover:bg-ivory-200 flex items-center justify-center text-charcoal-900 font-bold text-xs transition-all"
                                                        >
                                                            -
                                                        </button>
                                                        <button 
                                                            type="button"
                                                            onClick={() => setModalGuests(prev => Math.min(selectedProperty.guests, prev + 1))}
                                                            className="w-7 h-7 rounded-lg bg-ivory-100 hover:bg-ivory-200 flex items-center justify-center text-charcoal-900 font-bold text-xs transition-all"
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Checkbox Mascota si la propiedad es Pet-Friendly */}
                                        {selectedProperty.petFriendly && (
                                            <div className="flex items-center space-x-3 bg-forest-900/5 p-3.5 rounded-2xl border border-forest-900/10">
                                                <input 
                                                    type="checkbox" 
                                                    id="petCheckbox"
                                                    checked={includePet}
                                                    onChange={(e) => setIncludePet(e.target.checked)}
                                                    className="w-4 h-4 accent-forest-900 rounded cursor-pointer"
                                                />
                                                <label htmlFor="petCheckbox" className="text-xs font-semibold text-forest-900 cursor-pointer flex items-center space-x-1.5">
                                                    <i data-lucide="dog" className="w-4 h-4"></i>
                                                    <span>Incluye mascota (Pet-Friendly verificado)</span>
                                                </label>
                                            </div>
                                        )}

                                        {/* Formulario de datos del cliente */}
                                        <div className="space-y-3 bg-ivory-50 p-4 rounded-2xl border border-ivory-200">
                                            <h5 className="text-xs font-bold uppercase tracking-wider text-gray-600">Datos de contacto</h5>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">Nombre completo *</label>
                                                    <input 
                                                        type="text" 
                                                        placeholder="Ej. Camila Torres" 
                                                        value={clientName}
                                                        onChange={(e) => setClientName(e.target.value)}
                                                        className="w-full text-xs font-semibold text-charcoal-900 bg-white p-2.5 rounded-xl border border-ivory-200 focus:outline-none focus:border-forest-900"
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">Teléfono / WhatsApp *</label>
                                                    <input 
                                                        type="tel" 
                                                        placeholder="Ej. +57 310 1234567" 
                                                        value={clientPhone}
                                                        onChange={(e) => setClientPhone(e.target.value)}
                                                        className="w-full text-xs font-semibold text-charcoal-900 bg-white p-2.5 rounded-xl border border-ivory-200 focus:outline-none focus:border-forest-900"
                                                        required
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-[11px] font-semibold text-gray-500 mb-1">Notas o solicitudes especiales (opcional)</label>
                                                <textarea 
                                                    rows="2"
                                                    placeholder="Horarios de llegada, alimentación, evento especial..." 
                                                    value={clientNotes}
                                                    onChange={(e) => setClientNotes(e.target.value)}
                                                    className="w-full text-xs font-semibold text-charcoal-900 bg-white p-2.5 rounded-xl border border-ivory-200 focus:outline-none focus:border-forest-900 resize-none"
                                                ></textarea>
                                            </div>
                                        </div>

                                        {/* Desglose de precios dinámico */}
                                        <div className="space-y-2.5 text-sm border-t border-ivory-200 pt-4">
                                            <div className="flex justify-between text-gray-600 text-xs">
                                                <span>Tarifa por {modalNights} {modalNights === 1 ? 'noche' : 'noches'}</span>
                                                <span className="font-semibold text-charcoal-900">
                                                    {currency === 'COP' ? `$${modalPricing.baseCOP.toLocaleString('es-CO')} COP` : `$${modalPricing.baseUSD} USD`}
                                                </span>
                                            </div>
                                            <div className="flex justify-between text-gray-600 text-xs">
                                                <span>Tarifa de limpieza y desinfección</span>
                                                <span className="font-semibold text-charcoal-900">
                                                    {currency === 'COP' ? `$${modalPricing.cleaningCOP.toLocaleString('es-CO')} COP` : `$${modalPricing.cleaningUSD} USD`}
                                                </span>
                                            </div>
                                            <div className="flex justify-between text-gray-600 text-xs">
                                                <span>Impuestos y tasas hoteleras (19%)</span>
                                                <span className="font-semibold text-charcoal-900">
                                                    {currency === 'COP' ? `$${modalPricing.taxCOP.toLocaleString('es-CO')} COP` : `$${modalPricing.taxUSD} USD`}
                                                </span>
                                            </div>
                                            <div className="pt-3 border-t border-ivory-200 flex justify-between text-base font-bold text-forest-900">
                                                <span>Total estimado</span>
                                                <span>
                                                    {currency === 'COP' 
                                                        ? `$${modalPricing.totalCOP.toLocaleString('es-CO')} COP`
                                                        : `$${modalPricing.totalUSD} USD`
                                                    }
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-3 pt-2">
                                            <button 
                                                type="button"
                                                onClick={() => setIsBookingModalOpen(false)}
                                                className="w-1/3 bg-ivory-100 hover:bg-ivory-200 text-charcoal-800 font-semibold py-3.5 rounded-xl text-sm transition-all"
                                            >
                                                Cancelar
                                            </button>
                                            <button 
                                                type="submit"
                                                className="w-2/3 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3.5 rounded-xl text-sm shadow-lg hover:shadow-amber-600/30 transition-all flex items-center justify-center space-x-2"
                                            >
                                                <i data-lucide="check-circle" className="w-4 h-4"></i>
                                                <span>Solicitar Reserva con Asesor</span>
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
