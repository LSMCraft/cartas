# Cartas LSM

Juego de cartas por turnos, hecho con las cartas dibujadas a mano de la clase. Contra un bot o en línea.

**Jugar: https://lsmcraft.github.io/cartas/**

La versión anterior, con elección de cartas y ELO, sigue en https://lsmcraft.github.io/cartas/old/

## Reglas

**Mazo.** 5 cartas. Las tres primeras salen a la mesa y las otras dos son suplentes. Los dos jugadores pueden llevar la misma carta.

**Ronda.** Cada carta juega una vez, de mayor a menor velocidad. En su turno ataca o usa su habilidad.

**Daño.** Ataque menos defensa del rival, mínimo 5. Si el rival es débil contra la clase del atacante, ×1,5.

**Habilidad.** Una vez por partida, menos la que lleva ∞. Está detrás de la carta.

**Refuerzo.** Salta solo, una vez, cuando la carta baja de 50 de vida.

**Turnos extra.** Se juegan en el momento, interrumpiendo la ronda.

**Bajas.** Todas empiezan con 150 de vida y no pasan de ahí. Si una cae y quedan dos suplentes, su dueño elige cuál entra (45 segundos en línea); si queda uno, entra solo. Hereda el turno: si la carta que cayó no había jugado, juega en esa misma ronda; si no, en la siguiente.

**Final.** Gana quien deja al otro sin cartas. Si caen todas a la vez, o tras 60 rondas, es empate.

Las stats pueden bajar de 0: una defensa negativa suma daño.

### Progreso

- **Trofeos.** Solo cuentan las partidas en línea. Irse es derrota. Si se corta la conexión, hay 20 segundos para volver.
- **Arenas.** Salón, Comedor, Biblioteca, Cómputo, Laboratorio, Patio, Secretaría y Galería. Cada una desbloquea cartas y paga más soles. De una arena no se baja.
- **Soles.** Se ganan jugando. Contra bots se gana menos, y solo las 5 primeras victorias del día.
- **Cofres.** Cartuchera y Mochila: una carta nueva, si queda alguna, y copias de las que ya se tienen.
- **Niveles.** Del 1 al 10, con copias y soles. Cada nivel suma 1 de ataque y 1 de defensa.
- **Rarezas.** Común, rara, épica y legendaria. Cuanto más rara, menos copias salen y más cuesta subirla. Claudio Muni y Claudio son cartas distintas.
- **Cuenta.** Con Google. Sin cuenta se juega contra bots con las cartas del Salón y no se guarda nada.

## Desarrollo

Hace falta Node. No hay nada que instalar.

```sh
node src/build.js src/arte src/arte/mano.woff2   # crea cartas.html
```

`cartas.html` es el juego entero en un archivo y se abre con doble clic.

| Archivo | Qué es |
|---|---|
| `index.html` | El juego publicado. Se genera, no se edita |
| `old/index.html` | La versión anterior. Se genera con `node old/src/build.js`, no se edita |
| `old/src/` | Su código, con sus propias reglas y balance. `dobles.js` es el 2v2. El arte y las librerías son los de `src/` |
| `old/src/sonidos/` | Sus sonidos: grabaciones CC0 de Kenney y rubberduck, recortadas con `old/src/sonidos.py`. Qué suena y a qué volumen está en `FX`, en `sonidos.js` |
| `beta/index.html` | Redirige al juego |
| `src/engine.js` | Reglas, stats y bots, sin nada de pantalla |
| `src/progreso.js` | Arenas, soles, cofres, rarezas y niveles |
| `src/game.js` | Mesa, menú, cuenta, mazo, tienda, ranking, en línea y chat |
| `src/arenas.js` | El dibujo de cada arena |
| `src/game.css`, `src/index.html` | Estilo y estructura |
| `src/arte/` | Cartas, figuras, números y letra |
| `src/build.js` | Junta todo en `cartas.html` |
| `src/reglas.js` | Genera `firebase/rules.json`, los permisos de la base de datos |

### Publicar

```sh
node src/build.js src/arte src/arte/mano.woff2
cp cartas.html index.html
git add index.html src
git commit -m "..."
git push
```

GitHub Pages lo actualiza en un minuto o así.

### Cambiar el balance

Las stats y los refuerzos están en `K`, y los números de las habilidades en `AB`, al principio de `src/engine.js`. La pantalla toma los números de ahí.

```sh
node src/sim.js 30     # % de victorias por carta, 30 s de partidas simuladas
node src/elo.js 50     # ELO de cada nivel de bot
node src/datos.js      # partidas reales en línea (pide acceso a Firebase)
```

`RATE` es lo que cree el bot que vale cada carta. Conviene ajustarlo después de un cambio.

### Añadir una carta

1. `src/engine.js`: la carta en `K`, su habilidad en `AB` y `cast`, y su valor en `RATE`.
2. `src/game.js`: el texto en `TX` y la posición de los números sobre la foto en `POS` y `RP`.
3. `src/arte/`: la carta sin números (`c_`), la figura (`f_`) y su entrada en `meta.json`.
4. `src/progreso.js`: la arena que la desbloquea y su rareza en `RAREZA`, si no es común.
5. Volver a generar y publicar los permisos: sin eso, la base de datos rechaza la carta nueva.

El arte sale de las fotos con `src/nuevas.py`. Las 14 primeras cartas se hicieron con `src/rectify.py` y `src/art.py`. Las fotos originales no están aquí.

### Raras en la versión anterior

En `/old` se elige entre 18 cartas. Claudio, Santiago, Rodrigo y Palma pueden salir en su versión rara, que ocupa su sitio. Cada una sale por su cuenta con probabilidad 0,875/√n, siendo n el número de raras: con 4, el 44 % y el 10 % de las partidas sin ninguna; con 18 sería el 21 %. Sale de la semilla, así que los dos jugadores ven las mismas. Se cambia en `RARAS` y `sale`, en `old/src/engine.js`.

### APK de la versión anterior

```sh
node old/android/build.js   # crea old/android/cartas.apk
```

Pide Java y el SDK de Android (`platforms` y `build-tools`). La app abre la página publicada de `/old`, así que se actualiza sola; lleva dentro una copia para jugar sin internet. Solo hay que repartir otro APK si cambia algo de `old/android/`, y entonces se sube el número de `VERSION` en `build.js`.

La firma está en `~/.android-claves/`, fuera del repo. Sin ella no se puede actualizar la app instalada. No subirla nunca.

### Avisos en la versión anterior

En la app, mientras se busca partida hay un servicio (`Cola.java`) que mantiene viva la búsqueda con la app en segundo plano o el móvil bloqueado, y avisa al encontrarla. A la hora se deja de buscar. Cerrar la app del todo, quitándola de recientes, sale de la cola. La página habla con la app por `window.Cartas`: `cola(si)` y `avisa(texto, fin)`.

En el navegador avisa `old/sw.js`, solo mientras el navegador mantenga viva la pestaña. No hay servidor que pueda avisar a una página cerrada.

### 2v2 en la versión anterior

Cuatro sillas, dos por equipo. Cada uno elige 3 cartas, 2 a la mesa y 1 suplente, y maneja solo las suyas. Con un solo suplente, nunca se elige cuál entra. Se empieza cuando todos los presentes están listos, o 30 segundos después del primero. Los bots ocupan las sillas vacías y la de quien se vaya, que puede volver si solo perdió la conexión. El nivel de cada bot se elige en su silla; de entrada es el del menú de quien abre la sala. No cuenta para el ELO ni para las estadísticas.

Usa la cola `q/<versión>d2` y guarda la partida en `r/<sala>/m`: `s0` a `s3` son las sillas, `b0` a `b3` los niveles y `e000`, `e001`... las órdenes. La primera escritura de cada número vale, así que los cuatro leen lo mismo. No necesita permisos nuevos. Si cambian las órdenes, hay que cambiar `COLA` en `dobles.js`.

## En línea

No hay servidor de juego. Los dos navegadores calculan la misma partida con la misma semilla y solo se mandan las jugadas, por Firebase Realtime Database. Cada jugada lleva una comprobación: si las dos partidas no coinciden, se corta y no cuenta.

Todo el azar de una partida tiene que salir de `die(semilla, clave)`. Con `Math.random()` en las reglas, cada jugador vería una partida distinta.

| Ruta | Qué guarda |
|---|---|
| `q/<versión>` | Quien está buscando partida |
| `r/<sala>` | Partida en curso: jugadas y chat. La borra el último en salir |
| `u/<jugador>` | Cuenta: nombre, trofeos, arena, soles, mazo, cartas y niveles |
| `s/<partida>` | Resultado y jugadas, sin nombres |
| `e/`, `k/` | Ranking y claves de la versión anterior |

**Versiones.** La versión es un hash de `src/engine.js`. Cualquier cambio en ese archivo, aunque sea un comentario, hace que quien no haya recargado no se empareje con los demás. Si cambian los mensajes entre jugadores en `game.js`, hay que cambiar también el `'arenas3'` de `src/build.js`.

**Permisos.** `firebase/rules.json` sale de los números de `src/progreso.js` y no se publica con el resto:

```sh
node src/reglas.js
cd firebase
npx firebase-tools deploy --only database --project cartas-duelo-w596d
```

`src/firebase.config.json` no es secreto: va dentro de la página. Lo que protege los datos son los permisos.
