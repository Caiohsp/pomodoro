// ===== 1. CONFIGURAÇÕES =====
// Durações em segundos (para testar rápido, troque 25 * 60 por 5)
const DURACOES = {
  foco: 25 * 60,
  curta: 5 * 60,
  longa: 15 * 60,
};

const NOMES = {
  foco: "Foco",
  curta: "Pausa curta",
  longa: "Pausa longa",
};

// ===== 2. PEGAR OS ELEMENTOS DO HTML =====
const elTempo = document.getElementById("tempo");
const elModo = document.getElementById("modo");
const elCiclos = document.getElementById("ciclos");
const btnIniciar = document.getElementById("btn-iniciar");
const btnPausar = document.getElementById("btn-pausar");
const btnResetar = document.getElementById("btn-resetar");

// ===== 3. ESTADO DO APP (as "memórias" do timer) =====
let modo = "foco";                       // foco, curta ou longa
let segundosRestantes = DURACOES[modo];  // quanto falta
let fimEm = null;                        // horário exato em que o tempo acaba
let intervalo = null;                    // guarda o setInterval (null = parado)
let ciclos = 0;                          // ciclos de foco concluídos
let audioCtx = null;                     // usado para tocar o bipe

// ===== 4. FUNÇÕES =====

// Transforma 1500 em "25:00"
function formatar(segundos) {
  const min = Math.floor(segundos / 60);
  const seg = segundos % 60;
  return String(min).padStart(2, "0") + ":" + String(seg).padStart(2, "0");
}

// Atualiza o que aparece na tela
function mostrar() {
  const texto = formatar(segundosRestantes);
  elTempo.textContent = texto;
  elModo.textContent = NOMES[modo];
  elCiclos.textContent = ciclos;
  // a classe "pausa" muda a cor (definida no CSS)
  elModo.classList.toggle("pausa", modo !== "foco");
  // mostra o tempo também na aba do navegador
  document.title = texto + " - " + NOMES[modo];
}

// Calcula quanto falta usando o HORÁRIO, não a contagem de ticks.
// Assim o tempo continua certo mesmo se a tela do celular apagar.
function atualizar() {
  const restanteMs = fimEm - Date.now();
  segundosRestantes = Math.max(0, Math.round(restanteMs / 1000));
  mostrar();

  if (segundosRestantes <= 0) {
    terminar();
  }
}

function iniciar() {
  if (intervalo !== null) return; // já está rodando, não faz nada

  // Cria o sistema de áudio aqui, porque o navegador só permite
  // depois de um clique do usuário
  if (audioCtx === null) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }

  fimEm = Date.now() + segundosRestantes * 1000;
  intervalo = setInterval(atualizar, 250);
}

function pausar() {
  if (intervalo === null) return; // já está parado
  atualizar();                    // guarda o tempo exato que sobrou
  clearInterval(intervalo);
  intervalo = null;
}

function resetar() {
  clearInterval(intervalo);
  intervalo = null;
  segundosRestantes = DURACOES[modo];
  mostrar();
}

// Toca um bipe curto e vibra o celular
function avisar() {
  if (audioCtx) {
    const osc = audioCtx.createOscillator();
    const volume = audioCtx.createGain();
    osc.connect(volume);
    volume.connect(audioCtx.destination);
    osc.frequency.value = 880;   // nota (Hz)
    volume.gain.value = 0.2;     // volume baixo
    osc.start();
    osc.stop(audioCtx.currentTime + 0.6);
  }
  if (navigator.vibrate) {
    navigator.vibrate([300, 150, 300]);
  }
}

// Chamada quando o tempo chega a zero
function terminar() {
  clearInterval(intervalo);
  intervalo = null;
  avisar();

  if (modo === "foco") {
    ciclos++;
    // a cada 4 focos, pausa longa
    modo = ciclos % 4 === 0 ? "longa" : "curta";
  } else {
    modo = "foco";
  }

  segundosRestantes = DURACOES[modo];
  mostrar();
}

// ===== 5. LIGAR OS BOTÕES ÀS FUNÇÕES =====
btnIniciar.addEventListener("click", iniciar);
btnPausar.addEventListener("click", pausar);
btnResetar.addEventListener("click", resetar);

// ===== 6. MOSTRAR O ESTADO INICIAL =====
mostrar();