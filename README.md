# Mercado — tienda de abarrotes

Base inicial de una tienda web de abarrotes y alimentos con React, Vite y Supabase.

## Requisitos
- Node.js 20.19+ o 22.12+
- Una cuenta/proyecto de Supabase
- Git

## Ejecutar en tu computadora
1. Descarga y descomprime el proyecto.
2. Abre una terminal dentro de esta carpeta.
3. Instala dependencias:
   ```bash
   npm install
   ```
4. Crea `.env.local` copiando `.env.example` y agrega la URL y la clave pública de tu proyecto Supabase.
5. Inicia el sitio:
   ```bash
   npm run dev
   ```

## Supabase
1. Abre el SQL Editor de tu proyecto.
2. Ejecuta el contenido de `supabase/migrations/001_initial_schema.sql`.
3. Agrega categorías y productos desde Table Editor.

La clave `anon`/publishable es apta para el navegador cuando las políticas RLS están bien configuradas. **Nunca** pongas `service_role`, contraseñas de base de datos ni claves privadas en variables `VITE_*` o en GitHub.

## Estado de esta primera entrega
- Catálogo conectado a Supabase.
- Búsqueda y filtro por categoría en el cliente.
- Diseño adaptable a móvil.
- Carrito local de demostración (todavía no crea pedidos ni cobra).
- Esquema inicial y política pública de lectura del catálogo.

## Próximas etapas
1. Autenticación y perfiles.
2. Direcciones y cálculo de envío con paquetería.
3. Creación segura de pedidos en servidor.
4. Integración de Mercado Pago y webhook.
5. Panel de administración.
