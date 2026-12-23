# Cartas

Juego de cartas por turnos, hecho con las cartas dibujadas a mano de la clase. Contra un bot o en línea.

**Jugar: https://lsmcraft.github.io/cartas/**

## Reglas

**Elegir.** Hay 14 cartas. Se eligen por turnos hasta tener 5 cada uno, sin repetir.

**Alinear.** 3 cartas salen a la mesa y 2 quedan de suplentes. Cuando los dos están listos, empieza.

**Ronda.** Cada carta juega una vez, de mayor a menor velocidad. En su turno ataca o usa su habilidad.

**Daño.** Ataque menos defensa del rival, mínimo 5. Si el rival es débil contra la clase del atacante, ×1,5.

**Habilidad.** Una vez por partida. Está detrás de la carta.

**Refuerzo.** Salta solo, una vez, cuando la carta baja de 40 de vida.

**Turnos extra.** Se juegan en el momento, interrumpiendo la ronda.

**Bajas.** Todas empiezan con 100 de vida y no pasan de ahí. Si una cae, entra un suplente, que juega desde la ronda siguiente.

**Final.** Gana quien deja al otro sin cartas. Si caen todas a la vez, o tras 60 rondas, es empate.

Las stats pueden bajar de 0: una defensa negativa suma daño.

### ELO

- Solo cuentan las partidas en línea. Con `?`, todavía es poco fiable.
- Rendirse o irse cuenta como derrota. Irse antes de elegir la primera carta cancela la partida y cuesta 5 puntos.
- Si se corta la conexión, hay 20 segundos para volver.
- La cuenta vive en el navegador: si se borran sus datos, se pierde.

## Desarrollo

Hace falta Node. No hay nada que instalar.

```sh
node src/build.js src/arte src/arte/mano.woff2   # crea cartas.html
```

`cartas.html` es el juego entero en un archivo y se abre con doble clic.

| Archivo | Qué es |
|---|---|
| `index.html` | El juego publicado. Se genera, no se edita |
| `src/engine.js` | Reglas, stats y bots, sin nada de pantalla |
| `src/game.js` | Mesa, menú, ranking, estadísticas, en línea y chat |
| `src/game.css`, `src/index.html` | Estilo y estructura |
| `src/arte/` | Cartas, figuras, números y letra |
| `src/build.js` | Junta todo en `cartas.html` |
| `firebase/rules.json` | Permisos de la base de datos |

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
4. `draw()` en `src/game.js` reparte 14 cartas al elegir. Con otro número hay que cambiarlo.

El arte sale de las fotos con `src/rectify.py` (endereza e iguala la luz) y `src/art.py` (borra los números y recorta las figuras). Las fotos originales no están aquí.

## En línea

No hay servidor de juego. Los dos navegadores calculan la misma partida con la misma semilla y solo se mandan las jugadas, por Firebase Realtime Database. Cada jugada lleva una comprobación: si las dos partidas no coinciden, se corta y no cuenta.

Todo el azar de una partida tiene que salir de `die(semilla, clave)`. Con `Math.random()` en las reglas, cada jugador vería una partida distinta.

| Ruta | Qué guarda |
|---|---|
| `q/<versión>` | Quien está buscando partida |
| `r/<sala>` | Partida en curso: jugadas y chat. La borra el último en salir |
| `e/<jugador>` | Ranking |
| `k/<jugador>` | Clave para que nadie más escriba esa fila |
| `s/<partida>` | Resultado y jugadas, sin nombres |

**Versiones.** La versión es un hash de `src/engine.js`. Cualquier cambio en ese archivo, aunque sea un comentario, hace que quien no haya recargado no se empareje con los demás y que las estadísticas de «Cartas» empiecen de cero. Si cambian los mensajes entre jugadores en `game.js`, hay que cambiar también el `'chat1'` de `src/build.js`.

**Permisos.** `firebase/rules.json` no se publica con el resto:

```sh
cd firebase
npx firebase-tools deploy --only database --project cartas-duelo-w596d
```

`src/firebase.config.json` no es secreto: va dentro de la página. Lo que protege los datos son los permisos.
