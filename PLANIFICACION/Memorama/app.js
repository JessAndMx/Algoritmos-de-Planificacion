// Lista de imágenes para las cartas (frente)
const sistemasOperativos = [
  'img/Android.png',
  'img/BlackBerry.png',
  'img/Bing.jpeg',
  'img/ChromeOS.jpeg',
  'img/CuartaGen.jpeg',
  'img/DispositivosMv.jpeg',
  'img/Brave.jpeg',
  'img/Edge.jpeg',
  'img/FirefoxSO.jpg',
  'img/FreeBSD.jpeg',
  'img/HarmonyOS.jpeg',
  'img/Debian.png',
  'img/IBM.png',
  'img/Kali.jpeg',
  'img/ios.png',
  'img/KaiOS.jpeg',
  'img/Laptop.jpeg',
  'img/Fedora.jpeg',
  'img/Linux.jpeg',
  'img/MacOs.jpeg',
  'img/MandrivaOS.png',
  'img/Microsoft.png',
  'img/MSDOS.jpeg',
  'img/palmOS.jpeg',
  'img/Ubuntu.png',
  'img/Solaris.jpeg',
  'img/OpenSUSE.jpeg',
  'img/Virus.jpeg',
  'img/Windows.jpeg',
  'img/Windows11.jpeg',
  'img/Windows98.jpeg',
  'img/WindowsPhone.png'
];

// Configuración de dificultad
const dificultades = {
  facil:   { tiempo: 300, puntosPareja: 100, penalizacion: 5 },
  medio:   { tiempo: 240, puntosPareja: 150, penalizacion: 10 },
  dificil: { tiempo: 120, puntosPareja: 300, penalizacion: 20 }
};

let cartas = [];
let cartasVolteadas = [];
let parejasEncontradas = [];
let puntos = 0;
let tiempo = 0;
let totalParejas = 32;
let temporizador;
let dificultadActual = "facil";

// Referencias HTML
const pantallas = {
  menu: document.getElementById("menu"),
  juego: document.getElementById("juego"),
  gameOver: document.getElementById("gameOver"),
  victoria: document.getElementById("victoria")
};
const tablero = document.getElementById("tablero");
const tiempoSpan = document.getElementById("tiempo");
const puntosSpan = document.getElementById("puntos");
const parejasSpan = document.getElementById("parejas");

function mostrarPantalla(nombre) {
  Object.values(pantallas).forEach(p => p.classList.remove("activa"));
  pantallas[nombre].classList.add("activa");
}

function iniciarJuego(dif) {
  dificultadActual = dif;
  tiempo = dificultades[dif].tiempo;
  puntos = 0;
  parejasEncontradas = [];
  cartasVolteadas = [];

  // Crear cartas
  cartas = [];
  sistemasOperativos.forEach((simbolo, i) => {
    cartas.push({ id: i * 2, simbolo, volteada: false, acertada: false });
    cartas.push({ id: i * 2 + 1, simbolo, volteada: false, acertada: false });
  });

  // Mezclar cartas
  cartas.sort(() => Math.random() - 0.5);

  // Pintar tablero
  tablero.innerHTML = "";
  cartas.forEach(c => {
    const btn = document.createElement("div");
    btn.className = "carta";
    btn.dataset.id = c.id;
    btn.innerHTML = '❓';
    btn.onclick = () => voltearCarta(c.id);
    tablero.appendChild(btn);
  });

  actualizarInfo();
  mostrarPantalla("juego");
  iniciarTemporizador();
}

function iniciarTemporizador() {
  clearInterval(temporizador);
  temporizador = setInterval(() => {
    tiempo--;
    if (tiempo <= 0) {
      clearInterval(temporizador);
      mostrarGameOver();
    }
    actualizarInfo();
  }, 1000);
}

function actualizarInfo() {
  tiempoSpan.textContent = "Tiempo: " + formatearTiempo(tiempo);
  puntosSpan.textContent = "Puntuación: " + puntos;
  parejasSpan.textContent = `Parejas: ${parejasEncontradas.length} / ${totalParejas}`;
}

function voltearCarta(id) {
  const carta = cartas.find(c => c.id == id);
  if (carta.volteada || carta.acertada || cartasVolteadas.length >= 2) return;

  carta.volteada = true;
  const btn = document.querySelector(`.carta[data-id="${id}"]`);
  btn.innerHTML = `<img src="${carta.simbolo}" class="carta-img">`;
  btn.classList.add("volteada");

  cartasVolteadas.push(carta);

  if (cartasVolteadas.length === 2) {
    setTimeout(verificarPareja, 1000);
  }
}

function verificarPareja() {
  const [c1, c2] = cartasVolteadas;
  const config = dificultades[dificultadActual];

  if (c1.simbolo === c2.simbolo) {
    c1.acertada = c2.acertada = true;
    puntos += config.puntosPareja;
    parejasEncontradas.push(c1.simbolo);

    document.querySelector(`.carta[data-id="${c1.id}"]`).classList.add("acertada");
    document.querySelector(`.carta[data-id="${c2.id}"]`).classList.add("acertada");

    if (parejasEncontradas.length === totalParejas) {
      clearInterval(temporizador);
      mostrarVictoria();
    }
  } else {
    c1.volteada = c2.volteada = false;
    puntos = Math.max(0, puntos - config.penalizacion);
    tiempo = Math.max(0, tiempo - 5);

    document.querySelector(`.carta[data-id="${c1.id}"]`).innerHTML = '❓';
    document.querySelector(`.carta[data-id="${c2.id}"]`).innerHTML = '❓';
    document.querySelector(`.carta[data-id="${c1.id}"]`).classList.remove("volteada");
    document.querySelector(`.carta[data-id="${c2.id}"]`).classList.remove("volteada");
  }

  cartasVolteadas = [];
  actualizarInfo();
}

function formatearTiempo(segundos) {
  const min = Math.floor(segundos / 60);
  const seg = segundos % 60;
  return `${min}:${seg.toString().padStart(2, "0")}`;
}

function mostrarGameOver() {
  document.getElementById("puntosFinal").textContent = puntos;
  document.getElementById("parejasFinal").textContent = parejasEncontradas.length;
  mostrarPantalla("gameOver");
}

function mostrarVictoria() {
  const jugador = prompt("¡Ganaste! Ingresa tu nombre:", "Jugador");
  const ranking = JSON.parse(localStorage.getItem("ranking")) || [];

  // Agregamos al jugador
  ranking.push({ nombre: jugador, dificultad: dificultadActual, puntos: puntos });

  // Agregamos bots solo la primera vez
  if (!localStorage.getItem("botsAgregados")) {
    ranking.push({ nombre: "Bill Gates", dificultad: "dificil", puntos: 800 });
    ranking.push({ nombre: "Steve Jobs", dificultad: "medio", puntos: 600 });
    ranking.push({ nombre: "Linus Torvalds", dificultad: "facil", puntos: 500 });
    localStorage.setItem("botsAgregados", "true");
  }

  localStorage.setItem("ranking", JSON.stringify(ranking));
  window.location.href = "ranking.html";
}

function reintentar() {
  iniciarJuego(dificultadActual);
}

function volverMenu() {
  clearInterval(temporizador);
  mostrarPantalla("menu");
}
