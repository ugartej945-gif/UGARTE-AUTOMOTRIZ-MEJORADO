# UGARTE AUTOMOTRIZ

Proyecto web en Next.js 14.

## Funciones incluidas
- Pantalla de acceso y bienvenida antes de entrar.
- Catálogo separado en pestañas de AUTOS y MOTOS.
- Ficha de información al seleccionar un vehículo: marca, modelo, año, categoría, potencia referencial, precio y disponibilidad.
- Calificación de clientes de 1 a 5 estrellas, con nombre y comentario opcional.
- Personalización de color disponible para la vista preparada del Toyota Supra MK4.
- Juego de carreras y panel administrativo que ya formaban parte del proyecto.

## Ejecutar en Windows (PowerShell)
1. Extrae el ZIP.
2. Abre la carpeta que contiene directamente `package.json` en VS Code.
3. En la terminal ejecuta:

```powershell
npm install
npm run dev
```

4. Abre `http://localhost:3000`.

## Publicar la actualización
Copia el contenido de esta carpeta en la raíz del repositorio conectado a Vercel. Después, desde esa carpeta ejecuta:

```powershell
git add .
git commit -m "Mejoras de catalogo, fichas y calificaciones"
git push
```

Vercel iniciará un nuevo despliegue cuando GitHub reciba los cambios.

## Nota sobre calificaciones
Las calificaciones se guardan en el navegador mediante `localStorage`; por eso aparecen en el mismo navegador/dispositivo donde se registraron. Para que todos los clientes vean las opiniones desde cualquier dispositivo, hace falta conectar una base de datos.
