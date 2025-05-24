# 🧾 ProjeXus — Módulo de Verificación de Certificados QR

---

## ¿Qué hace este módulo?

- Escaneas un QR con una clave como `PROJEXUS-XXXXXXX`
- Accedes a una ruta como: `http://localhost:3000/verificar/PROJEXUS-XXXXXXX`
- Se valida contra el backend
- Si es válida, muestra:
  - Nombre completo
  - Tipo de reconocimiento
  - Convocatoria
  - Fecha de emisión
  - Confirmación institucional

---

## Cómo generar reconocimientos desde Postman

Usa este endpoint:

```
Mediante un POST a la URL
El ID de convocatoria es el que quieran poner, la checan de Supabase de la tabla "convocatorias"
http://localhost:8080/api/reconocimientos/generar?convocatoriaId=3
```

## Instalación (Frontend)

Para permitir escaneo desde celular, asegúrate de:
- Estar en la misma red Wi-Fi
- Correr el frontend así:
```
npm run dev -- --host 0.0.0.0
```
- Y usar tu IP local (ej. `192.168.1.74`) en la URL del QR generado:
```
String qrContenido = "http://192.168.1.74:3000/verificar/" + clave;
Esta es la linea 31 en ..ProjeXus\backend\src\main\java\com\projexus\ProjeXus\service\ReconocimientoService.java
```

---

##  ¿Qué comandos usar si te falta el botón de UI?

```
npx shadcn@latest init
npx shadcn@latest add button
```

Selecciona cuando lo pida:
- **Base color:** `slate`
- **Primary color:** `blue`
- Usa carpeta: `./components`
- Habilita alias `@/`

---

##  Ejemplo de URL de verificación

```
http://localhost:3000/verificar/PROJEXUS-E811E1E9
O el local en su defecto, ahi vienen comentadas hasta para produccion
```

---

> Besos, abrazos y arrimones.

---
