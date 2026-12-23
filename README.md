# OriginX Web Builder
Constructor web independiente de OriginX Foundation. Código extraído de
`Saladix1414/originx-foundation`, commit `1a85c3ece7ca07d4256304b707733e387c0b0527`
(rama `feat/neon-arena-armadura-visual`). El monolito permanece intacto.
Repositorio: `Saladix1414/origenxf-web-builder`.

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

## Motor propio
Generación determinista de propuestas, edición visual, preview, HTML y JSON locales.
No hay modos de IA, claves de API, llamadas a modelos ni dependencia de proveedores.
No hay facturación DBX real. Cada cambio se revisa antes de aplicarse.

## Alcance y trazabilidad
- Se conservan workspace, canvas, modelo, herramientas locales, tema Sky Workshop,
  tres recursos gráficos y 19 pruebas originales.
- Se añaden servidor mínimo, manifest/lockfile reducido, CI, motor local e importación.
- No se trasladan Commerce OS, Store Builder, PULSE, Neon Arena, secretos ni históricos
  ajenos al constructor. Historial original permanece en el repositorio fuente;
  el nuevo repo contiene dos commits propios, no una reescritura filtrada del histórico.
- Licencia UNLICENSED preservada del manifest fuente; revisar derechos de recursos
  antes de cualquier publicación pública.
- Sin autenticación, DB, hosting público, cobros ni sincronización de proyectos GitHub.
  Estas funciones pertenecen a fases posteriores y no se simulan.

## F02 — Web Operator
Creá una página en Build y abrí Agent. Seleccioná una sección en el canvas.
El motor local acepta instrucciones como `texto: Nuevo título`, `fondo azul`,
`color #ffffff`, `padding 64`, `alinear centro` y
`agregá sección: Nuestro equipo`. Escribí hasta seis instrucciones, una por línea.
Podés dirigir un comando a un tipo único con el sufijo `en hero`.
Revisá antes de aplicar; un cambio externo invalida la propuesta.
El historial es local a la sesión. No es un modelo generativo de lenguaje libre;
las instrucciones fuera de la gramática admitida se rechazan explícitamente.
Para crear sitios con más control, Build acepta campos separados por punto y coma:
`Marca: Estudio Sur; Oferta: Arquitectura; Público: Familias; CTA: Consultar`.
