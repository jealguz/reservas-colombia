// Base de datos estática y helpers de consulta para Evasión & Natura
const propertiesData = [
    {
        id: 'finca-1',
        title: 'Hacienda Cafetera & Spa Los Arrayanes',
        type: 'Finca Privada',
        category: 'fincas_campestres',
        location: 'Viotá, Cundinamarca',
        rating: 4.95,
        reviews: 128,
        guests: 16,
        bedrooms: 6,
        bathrooms: 7,
        priceCOP: 1250000,
        priceUSD: 310,
        image: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
        images: [
            'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80'
        ],
        badge: 'SuperAnfitrión',
        petFriendly: true,
        pool: true,
        wifi: true,
        bbq: true,
        description: 'Espectacular finca campestre con arquitectura colonial republicana rodeada de cafetales. Cuenta con piscina sin fin climatizada, jacuzzi panorámico, canchas de tenis y servicio de mayordomo incluido.'
    },
    {
        id: 'finca-2',
        title: 'Villa Panorama & Infinity Pool',
        type: 'Finca Privada',
        category: 'fincas_campestres',
        location: 'Anapoima, Cundinamarca',
        rating: 4.92,
        reviews: 94,
        guests: 14,
        bedrooms: 5,
        bathrooms: 6,
        priceCOP: 1480000,
        priceUSD: 370,
        image: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80',
        images: [
            'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80'
        ],
        badge: 'Exclusiva',
        petFriendly: true,
        pool: true,
        wifi: true,
        bbq: true,
        description: 'Moderna villa de diseño minimalista con vista privilegiada al valle. Disfrute de atardeceres mágicos, zona BBQ totalmente equipada, aire acondicionado en todas las habitaciones y amplias zonas verdes.'
    },
    {
        id: 'hotel-1',
        title: 'Hotel Boutique Casa San Jerónimo',
        type: 'Hotel Boutique',
        category: 'hoteles_boutique',
        location: 'Cartagena de Indias, Bolívar',
        rating: 4.88,
        reviews: 215,
        guests: 3,
        bedrooms: 1,
        bathrooms: 1,
        priceCOP: 680000,
        priceUSD: 170,
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
        images: [
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80'
        ],
        badge: 'Top Histórico',
        petFriendly: false,
        pool: true,
        wifi: true,
        bbq: false,
        description: 'Ubicado en el corazón del Centro Amurallado. Una casona colonial restaurada con elegancia contemporánea, piscina en el patio central, terraza solárium y desayuno gourmet incluido.'
    },
    {
        id: 'cabaña-1',
        title: 'Cabaña Alpina Neblina & Bosque',
        type: 'Cabaña de Montaña',
        category: 'cabanas',
        location: 'Guasca, Cundinamarca',
        rating: 4.97,
        reviews: 78,
        guests: 6,
        bedrooms: 3,
        bathrooms: 2,
        priceCOP: 520000,
        priceUSD: 130,
        image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80',
        images: [
            'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80'
        ],
        badge: 'Eco-Friendly',
        petFriendly: true,
        pool: false,
        wifi: true,
        bbq: true,
        description: 'Refugio íntimo en medio del bosque alto andino cerca al Parque Nacional Chingaza. Chimenea de leña, jacuzzi exterior privado de agua caliente y grandes ventanales con vista a la niebla.'
    },
    {
        id: 'finca-3',
        title: 'Finca Cafetera El Edén del Quindío',
        type: 'Finca Privada',
        category: 'fincas_campestres',
        location: 'Montenegro, Quindío',
        rating: 4.91,
        reviews: 142,
        guests: 20,
        bedrooms: 7,
        bathrooms: 8,
        priceCOP: 1800000,
        priceUSD: 450,
        image: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80',
        images: [
            'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1200&q=80'
        ],
        badge: 'Ideal Grupos',
        petFriendly: true,
        pool: true,
        wifi: true,
        bbq: true,
        description: 'Auténtica hacienda cafetera cerca al Parque del Café. Piscina semiolímpica, juegos infantiles, sendero ecológico privado, cancha múltiple y degustación de café especial de bienvenida.'
    },
    {
        id: 'glamping-1',
        title: 'Glamping Cúpula Estelar Guatavita',
        type: 'Glamping',
        category: 'glamping',
        location: 'Guatavita, Cundinamarca',
        rating: 4.89,
        reviews: 110,
        guests: 2,
        bedrooms: 1,
        bathrooms: 1,
        priceCOP: 420000,
        priceUSD: 105,
        image: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80',
        images: [
            'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80'
        ],
        badge: 'Romántico',
        petFriendly: false,
        pool: false,
        wifi: true,
        bbq: true,
        description: 'Domo geodésico de lujo frente al embalse de Tominé. Cama king size orientada al cielo nocturno, malla de descanso suspendida, jacuzzi privado en la terraza y proyector de cine.'
    },
    {
        id: 'hotel-2',
        title: 'Bio Hotel & Reserva Natural Tayrona',
        type: 'Hotel Boutique',
        category: 'hoteles_boutique',
        location: 'Tayrona, Magdalena',
        rating: 4.94,
        reviews: 167,
        guests: 4,
        bedrooms: 2,
        bathrooms: 2,
        priceCOP: 950000,
        priceUSD: 240,
        image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
        images: [
            'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80'
        ],
        badge: 'Playa Privada',
        petFriendly: false,
        pool: true,
        wifi: true,
        bbq: false,
        description: 'Bungalows de lujo inmersos en la selva tropical con acceso directo a playas vírgenes del Caribe. Arquitectura sostenible, spa holístico y alta cocina con frutos del mar.'
    },
    {
        id: 'finca-4',
        title: 'Finca Campestre San Alejo & Lago',
        type: 'Finca Privada',
        category: 'fincas_campestres',
        location: 'Melgar, Tolima',
        rating: 4.87,
        reviews: 89,
        guests: 18,
        bedrooms: 6,
        bathrooms: 6,
        priceCOP: 1100000,
        priceUSD: 275,
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        images: [
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
        ],
        badge: 'Clima Caliente',
        petFriendly: true,
        pool: true,
        wifi: true,
        bbq: true,
        description: 'Amplia propiedad en condominio cerrado con sol todo el año. Piscina privada con tobogán, kiosco con asador a carbón, billar pool, mesas de ping-pong y amplias zonas verdes.'
    },
    // Nuevas propiedades añadidas para la categoría "weekend" (Escapadas Fin de Semana)
    {
        id: 'weekend-1',
        title: 'Refugio de Fin de Semana Villa Sofía',
        type: 'Finca Campestre',
        category: 'weekend',
        location: 'Girardot, Cundinamarca',
        rating: 4.90,
        reviews: 64,
        guests: 10,
        bedrooms: 4,
        bathrooms: 4,
        priceCOP: 890000,
        priceUSD: 220,
        image: 'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=1200&q=80',
        images: [
            'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=1200&q=80'
        ],
        badge: 'Pack Weekend',
        petFriendly: true,
        pool: true,
        wifi: true,
        bbq: true,
        description: 'Especial fin de semana: incluye late check-out el domingo a las 5:00 PM, coctel de bienvenida, piscina privada y zona de hamacas bajo la sombra de palmas.'
    },
    {
        id: 'weekend-2',
        title: 'Cabaña Romántica Fin de Semana Brisas',
        type: 'Cabaña de Montaña',
        category: 'weekend',
        location: 'Suesca, Cundinamarca',
        rating: 4.93,
        reviews: 51,
        guests: 4,
        bedrooms: 2,
        bathrooms: 2,
        priceCOP: 490000,
        priceUSD: 125,
        image: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80',
        images: [
            'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80'
        ],
        badge: 'Escapada Exprés',
        petFriendly: false,
        pool: false,
        wifi: true,
        bbq: true,
        description: 'Disfruta de un fin de semana inolvidable con desayuno artesanal incluido las dos mañanas, chimenea lista para encender y senderos para caminatas ecológicas.'
    },
    {
        id: 'weekend-3',
        title: 'Hacienda Relax & BBQ Weekend',
        type: 'Finca Privada',
        category: 'weekend',
        location: 'Villeta, Cundinamarca',
        rating: 4.96,
        reviews: 83,
        guests: 12,
        bedrooms: 5,
        bathrooms: 5,
        priceCOP: 1150000,
        priceUSD: 290,
        image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80',
        images: [
            'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80'
        ],
        badge: 'Todo Incluido Weekend',
        petFriendly: true,
        pool: true,
        wifi: true,
        bbq: true,
        description: 'Paquete de fin de semana con carbón ilimitado para asados, juegos de mesa, piscina privada temperada y ambiente musical campestre.'
    }
];

const categories = [
    { id: 'all', name: 'Todas', icon: 'LayoutGrid' },
    { id: 'fincas_campestres', name: 'Fincas con Piscina', icon: 'Home' },
    { id: 'hoteles_boutique', name: 'Hoteles Boutique', icon: 'Hotel' },
    { id: 'cabanas', name: 'Cabañas de Montaña', icon: 'Trees' },
    { id: 'glamping', name: 'Glamping', icon: 'Tent' },
    { id: 'weekend', name: 'Escapadas Fin de Semana', icon: 'CalendarDays' },
    { id: 'pet_friendly', name: 'Pet-Friendly', icon: 'Dog' }
];

// Objeto global AlojamientosDB con helpers de consulta
window.AlojamientosDB = {
    properties: propertiesData,
    categories: categories,

    getAllProperties: function() {
        return this.properties;
    },

    getCategories: function() {
        return this.categories;
    },

    filterProperties: function({ category, destination } = {}) {
        return this.properties.filter(prop => {
            let matchesCategory = true;
            if (category && category !== 'all') {
                if (category === 'pet_friendly') {
                    matchesCategory = prop.petFriendly;
                } else {
                    matchesCategory = prop.category === category;
                }
            }
            
            const matchesDestination = !destination || 
                prop.title.toLowerCase().includes(destination.toLowerCase()) ||
                prop.location.toLowerCase().includes(destination.toLowerCase()) ||
                prop.type.toLowerCase().includes(destination.toLowerCase());
            
            return matchesCategory && matchesDestination;
        });
    },

    getPropertyById: function(id) {
        return this.properties.find(prop => prop.id === id) || null;
    }
};

// Mantener compatibilidad con variables globales anteriores
window.propertiesData = propertiesData;
window.categories = categories;
