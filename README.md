# Uno con Amigos 🃏🎮

**Uno con Amigos** es un juego de cartas 3D interactivo para navegador, inspirado en las dinámicas de UNO® Clásico y UNO® Show 'Em No Mercy. 

Permite jugar en solitario contra bots inteligentes con IA o crear salas multijugador en tiempo real con amigos mediante un servidor autoritativo con WebSockets.

---

## ✨ Características principales

- **🎮 Partidas Un Jugador & Multijugador:** Juega contra la máquina sin conexión o crea una sala en línea e invita a tus amigos mediante enlace directo o código de sala.
- **🌍 20 Escenarios 3D interactivos:** Cambia el entorno en tiempo real sin reiniciar la partida: islas tropicales, desiertos, volcanes, naves espaciales, cafeterías, bibliotecas y planetas curvos con partículas y luces dinámicas.
- **🃏 22 Estilos visuales de baraja:** Personaliza el aspecto, colores e iconos de tus cartas para adaptarlas a tu estilo o al escenario actual.
- **⚡ Modos Clásico y Sin Piedad (No Mercy):** Soporte de acumulación de cartas (+2, +4, +6, +10), saltos globales (*skip everyone*), descartar todo de un color, ruleta de colores y límite de eliminación por piedad.
- **💡 Iluminación de turno configurable:** Elige tu color favorito de aura cuando te toque jugar (Dorado Clásico, Cian Brillante, Esmeralda Viva o Rosa Neón) desde el menú de Ajustes.
- **📱 PWA y optimización móvil:** Compatible con teléfonos, tablets y computadoras. Soporta rotación de pantalla (vertical / horizontal) y se puede instalar como aplicación nativa.
- **⚡ Motor WebGL ligero:** Desarrollado con Three.js en WebGL 2 a 60 FPS, con cartas tridimensionales y gestos táctiles y de ratón (arrastrar y soltar o pulsar para jugar).

---

## 🚀 Inicio rápido

### Requisitos previos
- [Node.js](https://nodejs.org/) (versión 18 o superior)

### Instalación y ejecución local

1. Clona el repositorio:
   ```bash
   git clone https://github.com/ismelmata-glitch/uno-con-amigos.git
   cd uno-con-amigos
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

4. Abre tu navegador en **http://localhost:3000**.

---

## 🌐 Despliegue del servidor de salas

El juego incluye un servidor autoritativo ligero basado en Node.js y WebSockets (`ws`) en la carpeta `server/`:

```bash
# Iniciar servidor de juego y salas en el puerto por defecto (3000)
npm start

# O especificar un puerto personalizado
node server/server.mjs --port=9080
```

### Opciones de despliegue:
- **Render:** Incluye plantilla `render.yaml` lista para desplegar el servidor con WebSockets en Render Blueprint.
- **Vercel / GitHub Pages:** La parte cliente es totalmente estática y puede desplegarse en cualquier CDN o servicio de hosting estático (incluye `vercel.json`).

---

## 🧪 Pruebas automáticas

El proyecto incluye tests unitarios para las reglas del juego, simulaciones masivas con bots y pruebas de conectividad en red:

```bash
npm run pruebas
```

Esto ejecuta:
- Pruebas del motor de reglas y validaciones de cartas.
- Más de 3,000 partidas simuladas entre bots para garantizar la integridad del mazo.
- Pruebas de integración del servidor WebSocket y salas.

---

## 📁 Estructura del proyecto

```text
├── assets/                # Gráficos SVG de cartas clásicas, No Mercy e iconos
├── docs/                  # Decisiones de diseño y notas técnicas
├── packaging/             # Configuraciones para empaquetado móvil y escritorio
├── public/                # Archivos estáticos y recursos descargables
├── server/
│   └── server.mjs         # Servidor autoritativo de salas y WebSockets
├── src/
│   ├── card_styles/       # Los 22 temas y paletas visuales para las cartas
│   ├── scenarios/         # Los 20 entornos 3D, cielos, luces y geometrías
│   ├── audio_manager.js   # Efectos de sonido y audio sintetizado
│   ├── bot_ai.js          # Inteligencia artificial para los rivales bot
│   ├── card_data.js       # Modelos y utilidades de cartas
│   ├── config.js          # Configuración global del título del juego
│   ├── game_session.js    # Controlador de sesión de partida
│   ├── game_state.js      # Estado puro del juego
│   ├── hud.js             # Capa visual 2D (avatares, avisos, modales)
│   ├── main.js            # Bucle principal, eventos de interfaz y renderizado
│   ├── network_manager.js # Protocolo de red cliente-servidor
│   ├── rule_settings.js   # Definición de reglas (Clásico / No Mercy)
│   ├── rules_engine.js    # Validación de jugadas y turnos
│   └── world3d.js         # Escena 3D con Three.js, cámara y abanico de cartas
├── tests/                 # Suite de pruebas unitarias y de estrés
├── index.html             # Entrada principal de la aplicación web
├── manifest.webmanifest   # Manifiesto para Progressive Web App (PWA)
├── package.json           # Scripts y dependencias del proyecto
└── styles.css             # Estilos de interfaz de usuario y animaciones
```

---

## 📜 Licencia

Este proyecto está disponible para propósitos educativos y de entretenimiento.
