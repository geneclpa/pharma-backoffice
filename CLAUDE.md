# Pharma Backoffice

Panel de administración que alimenta una API REST en PHP 8.3,
situada en ~/pharma-api.

## Reglas
- Next.js (App Router) con TypeScript y carpeta src/.
- CSS puro con CSS Modules. Sin Tailwind ni librerías de componentes.
- Mínimas dependencias: pregunta antes de instalar cualquier paquete.
- Nunca conectar a MySQL: todo pasa por la API.
- Guardar el JWT en una cookie httpOnly.
- La API responde { status, data, meta } y pagina con page y per_page.
- Rol user: productos, marcas y fabricantes (ver, crear y editar).
  Rol admin: además, eliminar, activar/desactivar y gestionar usuarios y tiendas.
- En productos, elegir la marca por nombre en un desplegable.
- Buenas prácticas desde el principio y evitar código repetido: lo que
  se use en más de un sitio (llamadas a la API, tablas, formularios,
  paginación, estilos) va en una pieza común reutilizable.

## Forma de trabajar
- Responder en español, de forma breve y profesional.
- No tengo experiencia programando: explica cada paso.
- Avanzar paso a paso.

## Orden
1. Login  2. Estructura del panel  3. Fabricantes y marcas
4. Productos  5. Control de SKU  6. Usuarios y estadísticas

@AGENTS.md
