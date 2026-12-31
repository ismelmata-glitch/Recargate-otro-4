# Cartas Locas 3D 🃏🎮

**Cartas Locas 3D ** es un juego de cartas tridimensional de colores y números para navegador en pc y android respectivamente. Permite jugar de forma individual contra bots o crear salas multijugador en tiempo real con amigos mediante un servidor autoritativo con WebSockets.

---

## ✨ Características principales

- **🎮 Partidas individuales y multijugador en línea:** Juega de 2 a 6 asientos contra bots sin conexión, o crea una sala en línea e invita a tus amigos con código de sala o enlace directo (los espacios libres se completan con bots).
- **🤝 Modo parejas (equipos):** En salas de 4 o 6 asientos puedes activar equipos frente a frente, ver las cartas de tu pareja mientras las rivales siguen ocultas y elegir jugar en dúo humano contra bots.
- **🔄 Gestión completa de sala:** Cambio de orden de asientos en el vestíbulo, marcador acumulado de victorias (individual o por pareja), regreso a la misma sala al terminar cada partida, herencia de liderazgo si sale quien la creó y reconexión automática a partidas en curso.
- **🤖 Relevo automático por IA (AFK):** Si alguien se desconecta o tarda demasiado, la IA toma el relevo para no frenar la mesa y se puede recuperar el control pulsando **«Jugar»**.
- **🌍 32 escenarios 3D interactivos:** 10 planetas y 22 mesas, salas y naves intercambiables en vivo sin reiniciar la partida (incluyendo islas, desiertos, volcanes, cafeterías, bibliotecas, taberna medieval, observatorio astral, laboratorio de alquimia, casino noir, ciber Tokio, galeón pirata, taller steampunk y templo sakura).
- **🃏 34 estilos visuales de baraja:** 10 estilos de planeta, 22 de mesas y naves, y 2 ediciones especiales (**Neón Nocturno** y **Edición Real**). En salas en línea el estilo se sincroniza para toda la mesa.
- **⚡ Modos Clásico y Sin Piedad (*No Mercy*):** Reglas personalizables que incluyen mazo, acumulación (`+2 → +4 → +6 → +10`), acumulación mixta (`+4` sobre `+2`), regla del 7 (intercambiar mano), regla del 0 (rotar manos), eliminación por piedad con límite configurable (10 a 40 cartas), robar hasta poder jugar, jugar automáticamente la carta robada, salto rápido (*jump-in*), desafío dinámico `+4`, penalización por no avisar la penúltima carta y puntaje meta (ronda única, 250 o 500 puntos).
- **🎥 Cámara y ajustes visuales:** Distancia de cámara configurable (70% a 160%, valor predeterminado **135%**, con botón para restablecer), movimiento de cámara / paralaje, iluminación de turno personalizable (Dorado Clásico, Cian Brillante, Esmeralda Viva o Rosa Neón), contador de FPS opcional y orientación en móvil (`Auto`, `Vertical` u `Horizontal`).
- **📱 PWA instalable y empaquetado:** Funciona en teléfonos, tablets y ordenadores, se instala como aplicación web progresiva con soporte sin conexión y cuenta con proyectos de empaquetado para **Android** y **escritorio**.
- **⚡ Motor WebGL 2 ligero:** Construido con Three.js empaquetado localmente en `vendor/`, con animaciones de cartas 3D y controles táctiles o de ratón (arrastrar y soltar o pulsar).

---

## 🚀 Inicio rápido

### Requisitos previos
- [Node.js](https://nodejs.org/) versión 18 o superior (`render.yaml` utiliza Node 22).

### Instalación y ejecución local

1. Clona el repositorio:
   ```bash
   git clone <URL-del-repositorio>
   cd <carpeta-del-proyecto>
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

## 🧰 Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia la web y el servidor de salas en el puerto `3000`. |
| `npm start` | Arranca `server/server.mjs` en el puerto configurado (por defecto `3000`). |
| `npm run servidor` | Arranca el servidor autoritativo en el puerto `9080`. |
| `npm run build` | Regenera `sw.js` y construye la carpeta estática `dist/`. |
| `npm run sw` | Regenera el service worker (`sw.js`) con la lista actualizada de archivos. |
| `npm run iconos` | Regenera los iconos de la aplicación. |
| `npm run pruebas` | Ejecuta las suites de reglas, red e integración del servidor. |

---

## 🌐 Despliegue y empaquetado

El servidor en `server/server.mjs` utiliza Node.js y WebSockets (`ws`) para gestionar las salas y servir los archivos estáticos de la aplicación:

```bash
# Servidor completo (web + WebSockets) en puerto personalizado
node server/server.mjs --port=9080

# Solo servidor WebSocket (si la web se aloja en otro servicio)
node server/server.mjs --port=9080 --sin-web
```

- **Comprobación de salud:** el servidor expone la ruta `/salud`.
- **Render:** incluye `render.yaml` preparado para despliegue automático con Node 22.
- **Vercel / hosting estático:** incluye `vercel.json`, que ejecuta `build_sw.mjs` y `build_dist.mjs` para publicar `dist/`.
- **Web / PWA, Android y Escritorio:** consulta [`packaging/README.md`](packaging/README.md) para generar la versión PWA sin conexión, el APK de Android (Capacitor) o los ejecutables de escritorio (Electron para Linux, Windows y macOS).

---

## 🧪 Pruebas automáticas

```bash
npm run pruebas
```

Esto ejecuta tres suites principales:
- `tests/run_tests.mjs`: validaciones del motor de reglas y simulaciones extensas entre bots.
- `tests/run_net_tests.mjs`: sincronización cliente-servidor, relevo por bots y seguridad de manos ocultas.
- `tests/run_server_tests.mjs`: integración completa del servidor WebSocket, salas, equipos y regreso al vestíbulo.

También puedes comprobar el cálculo de posiciones de los asientos ejecutando:

```bash
node tests/seat_layout.test.mjs
```

---

## 📁 Estructura del proyecto

```text
├── assets/                 # Gráficos SVG de cartas, iconos y manifiesto de recursos
├── docs/                   # Decisiones de diseño y notas de progreso
├── packaging/              # Empaquetado para Android (Capacitor) y escritorio (Electron)
├── public/                 # Recursos públicos adicionales
├── server/
│   └── server.mjs          # Servidor autoritativo de salas, WebSockets y ruta /salud
├── src/
│   ├── card_styles/        # 34 temas visuales de baraja y registro central
│   ├── scenarios/          # 32 escenarios 3D (planetas, mesas, salas y naves)
│   ├── audio_manager.js    # Efectos de sonido sintetizados
│   ├── bot_ai.js           # Inteligencia artificial para bots y relevo AFK
│   ├── card_data.js        # Tipos, colores y utilidades de cartas
│   ├── config.js           # Configuración visible del juego
│   ├── deck_builder.js     # Construcción de mazos (Clásico y Sin Piedad)
│   ├── game_session.js     # Controlador de sesión de partida
│   ├── game_state.js       # Estado puro de la partida
│   ├── hand_layout.js      # Cálculo del abanico de cartas en mano
│   ├── hud.js              # Interfaz 2D (avatares, avisos, modales y marcadores)
│   ├── main.js             # Bucle principal, ajustes, cámara y eventos
│   ├── net_room.js         # Lógica de sala, equipos y protocolo compartido
│   ├── network_manager.js  # Cliente de red y sincronización en línea
│   ├── public_view.js      # Vista pública y visibilidad de manos en equipos
│   ├── pwa.js              # Registro de service worker e instalación PWA
│   ├── rng.js              # Generador pseudoaleatorio reproducible
│   ├── rule_settings.js    # Definición y validación de reglas
│   ├── rules_engine.js     # Validación de jugadas, turnos y efectos
│   ├── seat_layout.js      # Ubicación de asientos para 2 a 6 jugadores
│   ├── secret_hand.js      # Sellado de manos privadas en red
│   ├── server_room.js      # Adaptador cliente para salas con servidor
│   └── world3d.js          # Escena Three.js, cámara, iluminación y animaciones
├── tests/                  # Suites de pruebas unitarias, de red y de servidor
├── tools/                  # Scripts de empaquetado, service worker e iconos
├── vendor/                 # Copia local de Three.js
├── index.html              # Entrada principal de la aplicación web
├── manifest.webmanifest    # Manifiesto de Progressive Web App (PWA)
├── package.json            # Scripts y dependencias del proyecto
├── render.yaml             # Configuración de despliegue para Render
├── styles.css              # Estilos de interfaz y animaciones
├── sw.js                   # Service worker generado para uso sin conexión
└── vercel.json             # Configuración de despliegue estático para Vercel
```

---

## 📜 Licencia y aviso

Este proyecto está disponible con fines educativos y de entretenimiento. Es una implementación independiente de un juego de cartas de colores y números, sin afiliación ni respaldo de marcas comerciales de terceros.
