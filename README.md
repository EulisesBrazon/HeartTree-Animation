# HeartTree Animation

Pequeña animación de un árbol con hojas en forma de corazón, creada con React + Vite.

**Resumen**
- Componente principal: `src/components/ValentineAnimation.tsx`.
- Muestra una animación secuencial: corazón inicial → semilla → tronco/ramas → hojas → mensaje con efecto máquina de escribir → efecto viento.

**Ejecutar en desarrollo**
1. Instala dependencias:

```bash
npm install
```

2. Levanta el servidor de desarrollo:

```bash
npm run dev
```

3. Abre el navegador en `http://localhost:5173` (o la URL que muestre Vite).

**Construir para producción**

```bash
npm run build
npm run preview
```

**Personalización rápida**
- El texto se configura en `src/components/ValentineAnimation.tsx` en la constante `CONFIG.message`.
- Puedes pasar un nombre por query string: `?name=Nombre` para mostrar "Hola, Nombre" al inicio.
- Colores y tiempos están en `CONFIG.colors` y `CONFIG.timing`.
