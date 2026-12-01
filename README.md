# Proyecto WEB

Biblioteca UTR con React y Vite. Incluye catálogo, solicitudes de préstamo, historial y panel de administración.

## Desarrollo local

Copia .env.example a .env y agrega el token del equipo en API_TOKEN. Vite envía ese token a la API desde el servidor local. Conserva las contraseñas de las cuentas de prueba fuera del código.

En PowerShell, instala las dependencias y arranca Vite.

    npm.cmd ci
    npm.cmd run dev

Usa npm.cmd run build para compilar y npm.cmd run lint para revisar el código. npm.cmd run preview también utiliza el proxy local. Si alojas la web, configura un proxy para las rutas de auth, books, loans/books y users. El proxy agrega x-api-token y reenvía el JWT del usuario en Authorization.

## Estructura

- App.jsx está en la raíz y delega en src/navigation/AppNavigator.jsx. src/main.jsx inicia React desde Vite.
- src/screens/LoginScreen.jsx y src/screens/CreateAccountScreen.jsx contienen los formularios.
- Las rutas /login y /registro abren los formularios. Con una sesión puedes usar /catalogo, /solicitar-prestamo y /mis-prestamos. /administrador requiere rol ADMIN.
- AppNavigator conserva el token de sesión en el navegador, lo verifica al recargar y lo elimina al cerrar sesión.
- El cliente HTTP usa el token privado del equipo desde el proxy y el JWT de la sesión desde el navegador.


## Web en Vercel

Importa este repositorio con Vite como framework y usa main como rama de producción. Configura API_TOKEN en el entorno Production de Vercel. La función de servidor agrega ese token a la API y conserva el JWT que recibe en Authorization. API_URL es opcional y permite especificar otro origen HTTPS.

    npx.cmd vercel login
    npx.cmd vercel link
    npx.cmd vercel env add API_TOKEN production
    npx.cmd vercel deploy --prod

Después del despliegue, abre /catalogo y /administrador directamente y verifica que /api/books devuelve 401 sin JWT. Al entrar como ADMIN, la web abre directamente el panel. El catálogo sigue disponible para USER.

## Pruebas de acceso

Configura las variables BIBLIOTECA_USER_EMAIL, BIBLIOTECA_USER_PASSWORD, BIBLIOTECA_ADMIN_EMAIL y BIBLIOTECA_ADMIN_PASSWORD en la terminal. Con los servidores activos, ejecuta lo siguiente desde Proyecto WEB.

    npm.cmd run test:access -- http://localhost:5173 http://localhost:8081

La prueba usa lecturas y espera 401 sin sesión o con un JWT inválido, 403 con USER en /api/users y 200 con ADMIN. Puedes pasar solo la URL del servidor que quieras verificar.

## GitFlow

- main conserva las versiones estables.
- develop integra el trabajo de desarrollo.
- feature/* y release/* parten de develop.
- hotfix/* parte de main para correcciones urgentes.
