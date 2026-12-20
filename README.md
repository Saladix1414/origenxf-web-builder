# OriginX Web Builder
Constructor web independiente de OriginX Foundation. Código extraído de
`Saladix1414/originx-foundation`, commit `1a85c3ece7ca07d4256304b707733e387c0b0527`
(rama `feat/neon-arena-armadura-visual`). El monolito permanece intacto.
Repositorio privado recomendado: `Saladix1414/originx-web-builder`.

## Arranque
Node 22.13+ (recomendado 24), npm y Git.
```sh
npm ci
npm run check
npm run dev
```
Abrí http://127.0.0.1:3014. Producción local: `npm run build && npm start`.
El servidor escucha únicamente en loopback por diseño; todavía no es un SaaS multiusuario.

## Migración
En el builder original, abrir Export project y descargar JSON. En este builder,
abrir Export project → Importar JSON de OriginX. Se validan estructura, páginas,
SEO, tokens y recursos embebidos. La importación reemplaza el proyecto local
activo solo tras confirmación; exportalo antes. El almacenamiento del navegador
no viaja entre distintos orígenes/puertos, aun conservando las claves históricas.
La importación acepta el esquema canónico v1 generado por el editor; no código
fuente arbitrario ni adjuntos externos.

## Modos
Direct predeterminado: propuesta determinista, edición manual, preview, HTML y
JSON locales; no solicita IA ni DBX. IA optativa: copiar variables de .env.example
al entorno del proceso; especificar un modelo Gemini disponible en tu cuenta.
No hay facturación DBX real. La cuota local limita solicitudes por proceso y
se reinicia con él; no es un ledger de producción ni garantía sobre costos.
La IA devuelve una propuesta estructurada, nunca publica ni modifica archivos.

## Alcance y trazabilidad
- Se conservan workspace, canvas, modelo, herramientas locales, tema Sky Workshop,
  tres recursos gráficos y 19 pruebas originales.
- Se añaden servidor mínimo, manifest/lockfile reducido, CI, control de IA e importación.
- No se trasladan Commerce OS, Store Builder, PULSE, Neon Arena, secretos ni históricos
  ajenos al constructor. Historial original permanece en el repositorio fuente;
  el nuevo repo contiene dos commits propios, no una reescritura filtrada del histórico.
- Licencia UNLICENSED preservada del manifest fuente; revisar derechos de recursos
  antes de cualquier publicación pública.
- Sin autenticación, DB, hosting público, cobros ni sincronización de proyectos GitHub.
  Estas funciones pertenecen a fases posteriores y no se simulan.
