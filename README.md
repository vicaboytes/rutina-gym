# Rutina de gimnasio

Página web para seguir la rutina semana por semana y registrar pesos desde el celular. HTML, CSS y JavaScript sin dependencias ni compilación.

- `npm start` la sirve en http://localhost:8000
- `npm test` corre las pruebas

## Capas

| Carpeta | Responsabilidad |
|---|---|
| `js/data` | Ejercicios, posturas de las figuras y rutinas. Solo datos |
| `js/domain` | Semanas, peso anterior, avance y conclusiones del tablero (`insights.js`). Sin pantalla ni almacenamiento |
| `js/storage` | Guardado en el dispositivo y archivo `.txt` |
| `js/ui` | Pantallas y figuras SVG |

## Agregar una rutina

1. Copia `js/data/programs/2027-01-02.js`, por ejemplo a `2027-03-04.js`, y cambia `id`, `name`, `start` (un lunes), `firstWeek`, `weeks` y los días.
2. Agrégala en `js/data/programs/index.js` y en `FILES` de `sw.js`.
3. Si hay ejercicios nuevos, súmalos a `exercises.js` y su postura a `poses.js`. Reutiliza los ids existentes para conservar el historial.
4. Sube `VERSION` en `sw.js`.

Las opciones de repeticiones salen del texto de las series: `8 a 10 rep` ofrece 8, 9 y 10; `6 rep`, solo 6; `al fallo`, de 1 a 30. Sin ninguno de esos textos (isométricos) no se piden.

## Imágenes

Las fotos vienen de [free-exercise-db](https://github.com/yuhonas/free-exercise-db) y se cargan desde su origen; no se incluyen aquí porque sus derechos no están claros. La lista está en `js/data/photos.js`: al quitar una entrada, el ejercicio vuelve a su figura dibujada.

## Archivo .txt

Columnas separadas por tabulador: `rutina, tipo, anio, semana, fecha, dia, orden, ejercicio, valor, unidad, repeticiones, hecho, nota`. También se aceptan archivos anteriores, sin `repeticiones`. `fecha` es la programada en la rutina. `valor` es el peso; en cardio son minutos, en estiramiento la opción elegida y en evaluación el resultado.
