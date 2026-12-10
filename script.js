/* ===== Apariciones suaves al desplazarse ===== */
const io = new IntersectionObserver(entradas => entradas.forEach(e => {
  if (e.isIntersecting) {
    e.target.classList.add('visible');
    io.unobserve(e.target);
  }
}), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ===== Campana ===== */
// Si agregás un archivo real de campana en esta ruta, se usa en lugar del sonido generado
const CAMPANA_ARCHIVO = 'assets/audio/campana.mp3';
let archivoFalla = false;
let ctx = null;
const campana = document.getElementById('campana');

// Un golpe de campana: varios tonos parciales que se apagan con el tiempo
function golpe(t, volumen) {
  const salida = ctx.createGain();
  salida.gain.value = .4 * volumen;
  salida.connect(ctx.destination);

  // [proporción del tono, intensidad, duración en segundos]
  const parciales = [[1, .5, 2.8], [2, .25, 2], [2.4, .18, 1.6], [3, .12, 1.2], [4.2, .07, .8], [5.4, .04, .5]];
  parciales.forEach(([proporcion, intensidad, duracion]) => {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.frequency.value = 880 * proporcion;
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(intensidad, t + .005);
    amp.gain.exponentialRampToValueAtTime(.0001, t + duracion);
    osc.connect(amp).connect(salida);
    osc.start(t);
    osc.stop(t + duracion + .05);
  });
}

async function sonarCampana() {
  if (!archivoFalla) {
    try {
      await new Audio(CAMPANA_ARCHIVO).play();
      return;
    } catch (e) {
      archivoFalla = true; // no existe el archivo: usamos el sonido generado
    }
  }
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
  golpe(ctx.currentTime, 1);        // primer golpe
  golpe(ctx.currentTime + .9, .5);  // segundo golpe, más suave
}

campana.addEventListener('click', () => {
  if (campana.classList.contains('sonando')) return;
  campana.classList.add('sonando');
  sonarCampana();
  // Después del sonido, bajamos suavemente a las fotos
  setTimeout(() => document.getElementById('fotos').scrollIntoView({ behavior: 'smooth' }), 1300);
  setTimeout(() => campana.classList.remove('sonando'), 2600);
});
