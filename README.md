<div align="center">

# 🌿 Evasión & Natura
### *Alquiler de Fincas Campestres y Hoteles Exclusivos en Colombia*

[![Netlify Status](https://api.netlify.com/v3/badges/00000000-0000-0000-0000-000000000000/deploy-status)](https://www.netlify.com)
[![Static Site](https://img.shields.io/badge/Hosting-Netlify%20Static-00C7B7?style=flat&logo=netlify&logoColor=white)](https://www.netlify.com)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38BDF8?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![React 18](https://img.shields.io/badge/UI-React%28Babel%20Standalone%29-61DAFB?style=flat&logo=react&logoColor=white)](https://react.dev)

[Ver Demo](#-características-principales) • [Estructura del Proyecto](#-estructura-del-proyecto) • [Despliegue en Netlify](#-despliegue-en-netlify)

</div>

---

## 🏔️ ¿Qué es Evasión & Natura?

**Evasión & Natura** es una plataforma web moderna y de alta gama diseñada para el descubrimiento y alquiler vacacional de **fincas campestres privadas, hoteles boutique, cabañas de montaña y glampings de lujo en Colombia**. 

Ofrece una experiencia de usuario fluida, elegante y totalmente interactiva, inspirada en los más altos estándares de la industria turística, conectando a los viajeros con la naturaleza, el confort y la privacidad.

---

## ✨ Características Principales

- **🧭 Colección Exclusiva de Alojamientos:** Fincas con piscinas infinitas, cafetales, hoteles coloniales en Cartagena, refugios en el bosque y cúpulas estelares.
- **🔍 Buscador Avanzado Interactivo:** Filtra por destino, fechas y número de huéspedes en tiempo real.
- **🏷️ Categorías Dinámicas:** Explora rápidamente entre *Fincas con Piscina*, *Hoteles Boutique*, *Cabañas*, *Glamping*, *Escapadas de Fin de Semana* y alojamientos *Pet-Friendly*.
- **💱 Conversión de Moneda en Vivo:** Alterna instantáneamente entre **Pesos Colombianos (COP $)** y **Dólares Estadounidenses (USD $)**.
- **❤️ Sistema de Favoritos:** Guarda tus propiedades predilectas con un solo toque.
- **📅 Panel y Modal de Reserva Instantánea:** Desglose completo de tarifas por noches, limpieza e impuestos (19%), con simulación de solicitud exitosa.
- **✨ Animaciones Fluidas:** Interfaz impulsada por **Framer Motion** y diseño responsivo con **Tailwind CSS**.

---

## 📂 Estructura del Proyecto

El proyecto se encuentra totalmente refactorizado y modularizado, listo para producción sin necesidad de pasos de compilación (*npm build*):

```text
/
├── index.html              # Estructura HTML base y carga de CDNs
├── _redirects              # Regla SPA de Netlify (/* /index.html 200)
├── netlify.toml            # Configuración de publicación y caché estático
├── css/
│   └── styles.css          # Estilos personalizados (glassmorphism, gradientes)
└── js/
    ├── config.js           # Configuración extendida de Tailwind CSS
    ├── app.js              # Lógica de React, componentes, estado y modales
    └── data/
        └── properties.js   # Base de datos estática y funciones de consulta (DB)
```

---

## 🚀 Despliegue Inmediato en Netlify

Este proyecto está diseñado como un **sitio estático puro**, lo que permite subirlo y desplegarlo en segundos:

### Opción 1: Arrastrar y Soltar (Netlify Drop)
1. Entra a [Netlify Drop](https://app.netlify.com/drop).
2. Arrastra toda la carpeta raíz del proyecto (`proyecto-reservas`) directamente en el navegador.
3. ¡Listo! Tu sitio estará en línea con una URL pública al instante.

### Opción 2: Conectar con GitHub
1. Sube este repositorio a tu cuenta de GitHub.
2. Inicia sesión en [Netlify](https://app.netlify.com/) y haz clic en **Add new site > Import an existing project**.
3. Selecciona tu repositorio de GitHub.
4. Configura el despliegue:
   - **Build command:** *(Déjalo vacío)*
   - **Publish directory:** `.` (punto / raíz)
5. Haz clic en **Deploy site**.

---

## 🛠️ Tecnologías y Librerías (CDN)

- **HTML5 & CSS3**
- **Tailwind CSS** (v3 + Configuración personalizada)
- **React & ReactDOM** (v18.3.1 vía CDN)
- **Babel Standalone** (Para transformar JSX en tiempo de ejecución)
- **Framer Motion** (Animaciones y transiciones de componentes)
- **Lucide Icons** (Iconografía moderna y minimalista)

---

## 📄 Licencia

© 2026 Evasión & Natura S.A.S. Todos los derechos reservados.
