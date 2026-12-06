# ORBITA · Imperio Estelar

Un **idle de naves espaciales** con escena 3D caricaturesca y una interfaz alegre de estilo *juguete* (bordes gruesos tipo cómic, sombras duras, tipografía redondeada tipo **Fredoka**, paleta morada / cian / amarillo / rosa).

## Concepto

Conduces la **nave insignia** tocando un botón gigante. Cada toque genera créditos, la flota los produce solo, y cuando acumulas lo suficiente puedes **renacer** para obtener una recompensa nueva por cada ciclo. Cada renacimiento:

- El **planeta** del escenario crece un poco más.
- La **nave insignía** orbita alrededor del planeta cada vez más rápido.
- Tu producción multplica (`×1,3` por renacimiento).

## Escena 3D

- **Three.js** (local, `vendor/three.min.js`) con un mundo procedural: isla espacial, planeta con anillos, lunas, nebulosas, monedas, seguidores de la flota, ondas de choque y partículas.
- La nave tiene **cara de piloto** (ojos, boca y mejillas) y cambia con las **skins**.
- Paleta con `THREE.NoToneMapping`, luces contenidas, niebla suave y partículas para que se vea colorido sin lavarse.
- API mínima para el resto del juego: `window.Orbita3D` (`init`, `setState`, `pulse`, `burst`, `resize`, `getOrbit`).

## Economía y mecánicas

- **Créditos**: por toques y por la flota automática. Formato abreviado `K` / `M` / `B`…
- **Gemas**: premios, tienda de skins y ventajas temporales.
- **Estrellas**: moneda permanente para constelaciones (ventajas que nunca se reinician).
- **Renacimiento**: reinicia créditos, flota y poderes; conserva estrellas, gemas, skins, ventajas y Premium. Requiere créditos acumulados en el ciclo actual.
- **Ruta de recompensas**: un hito por renacimiento (hitos 1–10) y, a partir del hito 11, botines crecientes en cada ciclo.
- **Ventajas**: multiplicador ×2, súper velocidad (+50% producción), toque estelar (×3), cámaras de estasis, drones, etc.

## Interfaz

- **HUD** superior con créditos, estrellas y gemas.
- **Escenario**: barra superior con mini-stats y boost, placa de la nave, objetivo, barra de renacimiento, botones **MEJORAR** y **RENACER**, controles de toque.
- **Tienda** (`#shop-panel`): panel deslizante inferior con pestañas **Naves** / **Poderes**, tarjetas de compra, MEJORAR.
- **Bazar**: skins gratuitas y de pago, boosts, constelaciones, misiones, cofres.
- **Premium**: pase con producción ×2, velocidad +50%, auto-clic, skins exclusivas, +75 gemas semanales, +25% estrellas al renacer.

## Modo Poki

Con `?poki=1` (o en los hosts oficiales detectados por `window.LUMEN_POKI_BUILD`):

- Se ocultan las **compras**, las **gemas de pago** y el **Premium**.
- Los botones de compra redirigen al flujo de **gemas** (consignas para conseguir gemas).
- El pase Premium no se ofrece; las skins premium/de pago no se listan.
- El juego pausa el gameplay cuando hay modales abiertos.

## Controles

| Acción | Acción del juego |
| --- | --- |
| Tocar / hacer clic en la nave | Generar créditos |
| Botón **MEJORAR** | Abrir la tienda deslizante |
| Botón **RENACER** | Ir a la ruta de recompensas |
| Flechas / WASD o mouse | Parallax sutil de la cámara |
| `Esc` | Cerrar tienda / modales |
| `Enter` / `Espacio` | Activar el control enfocado |

## Ejecución local

```powershell
cd LumenIdle
.\serve.ps1 -Port 8080   # servidor principal
.\serve.ps1 -Port 8081   # servidor de pruebas aislado (localStorage limpio)
```

Abre <http://127.0.0.1:8080/>.

## Guardado

- Clave local: `orbita_save_v1`.
- Se guarda en `localStorage` del navegador (navegador, no servidor).
- Incluye créditos, flota, poderes, constelaciones, gemas, estrellas, skins, recompensas reclamadas, misiones, boosts y estado Premium.

## Créditos

- Motor 3D: Three.js
- Tipografía: Fredoka
- Arte: escenas procedurales en código
