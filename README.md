# TemucoLimpio

Prototipo móvil-first de trazabilidad logística de residuos (GovTech / Smart City Araucanía).

## Estructura

```
index.html         Redirige a prueba.html o login.html segun haya sesion
login.html          RF02 - Inicio de sesion (email/contraseña + Google)
registro.html        Crear cuenta
recuperar.html        RF03 - Recuperar contraseña
prueba.html          RF06 - Mapa con ubicacion en vivo del camion de tu sector
reciclaje.html        Puntos de reciclaje (filtros, orden, detalle)
perfil.html          RF14 - Notificaciones, direccion anclada al mapa, sector, cerrar sesion
admin.html          RF04 - Gestion de flota (crear/editar/eliminar camiones), solo admin

css/styles.css        Estilos compartidos
js/firebase-config.js    Config publica de tu proyecto Firebase (reemplazar placeholders)
js/firebase-init.js     Inicializa Auth + Firestore
js/auth-guard.js       Protege paginas (requireAuth) y logout()
js/profile-store.js     CRUD del perfil de usuario en Firestore (coleccion "users")
js/gps-sim.js         Simulacion de movimiento del camion (RF05) + escritura a Firestore cada 5s
js/admin.js          Logica del panel de flota (llama a /api/vehicles)

api/_firebaseAdmin.js    Admin SDK compartido (verifica tokens, chequea rol admin)
api/vehicles.js       Funcion serverless: CRUD de camiones (solo admin)
api/seed-demo.js       Funcion serverless: bootstrap del primer admin + 3 camiones de ejemplo

firestore.rules        Reglas de seguridad de Firestore
firebase.json / .firebaserc Configuracion de los emuladores locales (opcional, ver mas abajo)
```

## 1. Crear el proyecto Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/) y crea un proyecto nuevo.
2. **Authentication** > Sign-in method: habilita **Correo/contraseña** y **Google**.
3. **Firestore Database**: crea una base en modo producción (las reglas ya están en `firestore.rules`).
4. **Configuración del proyecto** (ícono de engranaje) > pestaña **Tus apps** > agrega una app **Web** (</>) > copia el objeto de configuración.
5. Pega esos valores en [`js/firebase-config.js`](js/firebase-config.js) reemplazando los placeholders `TU_API_KEY`, `TU_PROYECTO`, etc. (Esta config es pública, no es secreta — la usa el navegador.)
6. Despliega las reglas de seguridad: con el [CLI de Firebase](https://firebase.google.com/docs/cli) instalado, ejecuta `firebase deploy --only firestore:rules` (o pega el contenido de `firestore.rules` directamente en la consola, en Firestore > Reglas).

## 2. Credenciales del Admin SDK (para las funciones en /api)

1. **Configuración del proyecto** > pestaña **Cuentas de servicio** > **Generar nueva clave privada** (descarga un JSON).
2. Copia `project_id`, `client_email` y `private_key` del JSON a las variables de entorno `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (ver [`.env.example`](.env.example)).
3. **Estas SÍ son secretas.** Nunca las subas al repositorio.

## 3. Desplegar en Vercel

1. Sube este proyecto a un repositorio Git (GitHub/GitLab/Bitbucket) e impórtalo en [Vercel](https://vercel.com/new). Vercel detecta automáticamente las páginas estáticas y las funciones en `/api`, no se necesita configuración adicional.
2. En **Project Settings > Environment Variables**, agrega `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` y `FIREBASE_PRIVATE_KEY` (los del paso 2).
3. Despliega. La app queda disponible en tu dominio `*.vercel.app`.

## 4. Convertirte en el primer administrador

No hay administradores por defecto. Para crear el primero:

1. Regístrate normalmente desde `registro.html` (quedas como rol `user`).
2. Visita `/admin.html` directamente escribiendo la URL — verás una pantalla de "Aún no hay administrador".
3. Pulsa **Sembrar demo**: te asigna el rol `admin` automáticamente (porque todavía no existe ninguno) y crea 3 camiones de ejemplo en distintos sectores (Centro, Labranza, Amanecer) para que RF06/RF07 tengan datos con los que probar.
4. Una vez que exista un admin, ese botón ya no vuelve a promover a nadie más — los siguientes administradores se asignan manualmente editando el campo `role` a `"admin"` en el documento `users/{uid}` desde Firestore Console.

## Limitaciones conocidas del prototipo

- **GPS simulado**: no hay hardware GPS real. El navegador del ciudadano que tiene el Mapa abierto interpola el movimiento del camión y guarda su posición en Firestore cada 5 segundos (RF05). Si nadie tiene el mapa abierto, la posición no avanza.
- **Escritura de posición sin restricción de rol**: por simplicidad, cualquier usuario autenticado puede escribir `lastLat`/`lastLng`/`lastUpdate` de un vehículo (es lo que permite la simulación en el navegador). En producción, con un módulo GPS real, esa escritura debería venir solo de un backend autenticado con las credenciales del módulo, no de cualquier cliente — ver `firestore.rules`.
- **Historial de rutas (RF07)**: cada posición simulada se guarda en `vehicles/{id}/positions`, pero todavía no hay una pantalla de administrador para visualizar el historial en el mapa; los datos ya están disponibles para construirla después.
- **Un solo administrador por bootstrap**: el botón "Sembrar demo" solo promueve al primer usuario que lo use. Roles adicionales se asignan manualmente por ahora.

## Desarrollo local (opcional)

Si quieres probar sin tocar el proyecto real de Firebase, puedes usar los emuladores locales:

```
npm install -g firebase-tools   # o usa npx
firebase emulators:start --only auth,firestore
```

Y en `js/firebase-init.js`, definir `window.__USE_FIREBASE_EMULATOR__ = true` antes de que cargue ese script (por ejemplo desde la consola del navegador, o agregando temporalmente esa línea) para que la app se conecte a los emuladores en `127.0.0.1:9099` (Auth) y `127.0.0.1:8080` (Firestore) en lugar del proyecto real. Las funciones en `/api` también respetan los emuladores si exportas `FIRESTORE_EMULATOR_HOST` y `FIREBASE_AUTH_EMULATOR_HOST` antes de levantarlas (por ejemplo con `vercel dev`).
