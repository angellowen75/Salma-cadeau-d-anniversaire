// =============================================================
//  PERSONNALISE TON CADEAU ICI (change seulement le texte)
// =============================================================
const CONFIG = {
  chanson: "chanson.mp3",      // <-- LE NOM DE TA CHANSON ICI
  prenom: "Salma",             // le prénom de la personne
  de: "Angelo",                // ta signature
  bougies: 5,                  // nombre de bougies (1 à 8)
  ballons: ["Tu", "es", "une", "bonne", "personne", "avec", "ta", "voix", "là"],
  cartes: [
    { emoji: "😄", titre: "Ton sourire",  texte: "Ça me fait rire." },
    { emoji: "💪", titre: "Ton courage",  texte: "Tu n'abandonnes pas, et ça se voit." },
    { emoji: "🤝", titre: "Ta présence",  texte: "Tu rends Mouksit parfois heureux." },
    { emoji: "🎉", titre: "Ton ambiance", texte: "Sans toi, la classe n'est pas pareille." }
  ],
  surprise: "Bon pour un bonbon de 25 🍬\nC'est moi qui offre !",
  question: "Tu aimes ton cadeau ?",
  lettre: "Aujourd'hui, c'est ton jour.\nJe te souhaite la santé, la joie et la réussite dans tout ce que tu entreprends.\nMerci d'être dans ma vie. Profite à fond de cette nouvelle année !"
};
// =============================================================

const $ = (s) => document.querySelector(s);
const COULEURS = ["#ff4d8d", "#ffd23f", "#2ec4b6", "#8f5bff", "#ff7b39", "#4da6ff"];
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasard = (min, max) => min + Math.random() * (max - min);
const nom = CONFIG.prenom.trim();
const joyeux = nom ? `Joyeux anniversaire, ${nom} !` : "Joyeux anniversaire !";

/* ---------- Sons ---------- */
const chanson = new Audio(CONFIG.chanson);
chanson.loop = true;
let audio, sonActif = true;
function note(freq, duree = 0.15, delai = 0, type = "triangle", volume = 0.18) {
  if (!sonActif) return;
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  const t = audio.currentTime + delai;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duree);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + duree);
}
const pop = () => note(hasard(500, 900), 0.09, 0, "square", 0.12);
const bravo = () => [523, 659, 784, 1047].forEach((f, i) => note(f, 0.25, i * 0.09));
function melodie() {
  const G = 392, A = 440, B = 494, C = 523, D = 587, E = 659, F = 698, G2 = 784;
  const air = [[G,.75],[G,.25],[A,1],[G,1],[C,1],[B,2],[G,.75],[G,.25],[A,1],[G,1],[D,1],[C,2],
    [G,.75],[G,.25],[G2,1],[E,1],[C,1],[B,1],[A,2],[F,.75],[F,.25],[E,1],[C,1],[D,1],[C,2]];
  let t = 0.3;
  air.forEach(([f, temps]) => { note(f, temps * 0.42, t); t += temps * 0.4; });
}
$("#son").onclick = (e) => {
  sonActif = !sonActif;
  e.target.textContent = sonActif ? "🔊 Son" : "🔇 Muet";
  if (audio) sonActif ? audio.resume() : audio.suspend();
  chanson.muted = !sonActif;
};

/* ---------- Confettis et feux d'artifice ---------- */
const fx = $("#fx"), ctx = fx.getContext("2d");
let particules = [];
function taille() { fx.width = innerWidth; fx.height = innerHeight; }
addEventListener("resize", taille);
taille();

function explose(x, y, n = 60, force = 8) {
  if (calme) n = Math.ceil(n / 5);
  for (let i = 0; i < n; i++) {
    const angle = hasard(0, Math.PI * 2), v = hasard(1, force);
    particules.push({
      x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - 2,
      g: 0.18, vie: hasard(50, 100), t: hasard(4, 9), c: COULEURS[i % COULEURS.length]
    });
  }
}
function pluie() {
  for (let i = 0; i < (calme ? 30 : 160); i++) {
    particules.push({
      x: hasard(0, innerWidth), y: hasard(-innerHeight, 0), vx: hasard(-1, 1), vy: hasard(2, 4),
      g: 0.02, vie: 260, t: hasard(5, 10), c: COULEURS[i % COULEURS.length]
    });
  }
}
function feux(nombre = 5) {
  for (let i = 0; i < nombre; i++) {
    setTimeout(() => {
      explose(hasard(60, innerWidth - 60), hasard(60, innerHeight * 0.55), 70, 7);
      if (chanson.paused) note(hasard(120, 220), 0.4, 0, "sawtooth", 0.08);
    }, i * 320);
  }
}
(function dessine() {
  ctx.clearRect(0, 0, fx.width, fx.height);
  particules = particules.filter((p) => p.vie-- > 0 && p.y < fx.height + 20);
  particules.forEach((p) => {
    p.vy += p.g; p.vx *= 0.98; p.x += p.vx; p.y += p.vy;
    ctx.globalAlpha = Math.min(1, p.vie / 30);
    ctx.fillStyle = p.c;
    ctx.fillRect(p.x, p.y, p.t, p.t * 0.6);
  });
  ctx.globalAlpha = 1;
  requestAnimationFrame(dessine);
})();

// Étincelles derrière la souris / le doigt
let dernier = 0;
addEventListener("pointermove", (e) => {
  if (calme || e.timeStamp - dernier < 45) return;
  dernier = e.timeStamp;
  particules.push({
    x: e.clientX, y: e.clientY, vx: hasard(-1, 1), vy: hasard(-1, 1),
    g: 0.05, vie: 30, t: 6, c: COULEURS[Math.floor(hasard(0, COULEURS.length))]
  });
});

/* ---------- Navigation entre les écrans ---------- */
const scenes = [...document.querySelectorAll(".scene")];
scenes.forEach(() => $("#progres").appendChild(document.createElement("li")));
function aller(nomScene) {
  const index = scenes.findIndex((s) => s.dataset.scene === nomScene);
  scenes.forEach((s, i) => s.classList.toggle("active", i === index));
  [...$("#progres").children].forEach((li, i) => {
    li.className = i < index ? "fait" : i === index ? "ici" : "";
  });
  scrollTo(0, 0);
  if (nomScene !== "gateau") couperMicro();
  if (nomScene === "grattage") preparerGrattage();
}
document.querySelectorAll("[data-vers]").forEach((b) => (b.onclick = () => aller(b.dataset.vers)));
const montrerSuivant = (scene) => ($(`[data-scene="${scene}"] .suivant`).hidden = false);

/* ---------- 1. La boîte cadeau ---------- */
let coups = 0;
$("#titre-cadeau").textContent = nom ? `${nom}, tu as reçu un cadeau` : "Tu as reçu un cadeau";
$("#boite").onclick = () => {
  if (coups >= 3) return;
  coups++;
  const boite = $("#boite");
  boite.classList.remove("secoue");
  void boite.offsetWidth; // relance l'animation
  boite.classList.add("secoue");
  note(200 + coups * 140, 0.2);
  $("#aide-cadeau").textContent = ["Ça bouge là-dedans… encore 2 fois", "Presque ! Encore 1 fois", "C'est ouvert !"][coups - 1];
  if (coups === 3) {
    setTimeout(() => {
      boite.classList.add("ouverte");
      const r = boite.getBoundingClientRect();
      explose(r.left + r.width / 2, r.top + 50, 180, 12);
      bravo();
    }, 450);
    setTimeout(() => aller("ballons"), 2200);
  }
};

/* ---------- 2. Les ballons ---------- */
let restants = CONFIG.ballons.length;
const mots = CONFIG.ballons.map(() => {
  const s = document.createElement("span");
  $("#phrase").appendChild(s);
  return s;
});
CONFIG.ballons.forEach((mot, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "ballon";
  b.style.setProperty("--c", COULEURS[i % COULEURS.length]);
  b.style.setProperty("--d", `${-hasard(0, 3)}s`);
  b.onclick = () => {
    if (b.classList.contains("eclate")) return;
    const r = b.getBoundingClientRect();
    explose(r.left + r.width / 2, r.top + r.height / 2, 35, 6);
    pop();
    b.classList.add("eclate");
    mots[i].textContent = mot;
    mots[i].className = "trouve";
    if (--restants === 0) { bravo(); pluie(); montrerSuivant("ballons"); }
  };
  $("#ciel").appendChild(b);
});

/* ---------- 3. Le gâteau ---------- */
const nbBougies = Math.min(8, Math.max(1, CONFIG.bougies));
let allumees = nbBougies, fluxMicro = null, boucleMicro = 0;
function eteindre(bougie) {
  if (bougie.classList.contains("eteinte")) return;
  bougie.classList.add("eteinte");
  note(160, 0.12, 0, "sine");
  if (--allumees === 0) {
    couperMicro();
    $("#titre-gateau").textContent = joyeux;
    $("#aide-gateau").textContent = "Ton vœu est parti vers les étoiles ✨";
    $("#micro").hidden = true;
    melodie();
    pluie();
    montrerSuivant("gateau");
  }
}
for (let i = 0; i < nbBougies; i++) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "bougie";
  b.onclick = () => eteindre(b);
  $("#bougies").appendChild(b);
}
function couperMicro() {
  cancelAnimationFrame(boucleMicro);
  if (fluxMicro) fluxMicro.getTracks().forEach((t) => t.stop());
  fluxMicro = null;
}
$("#micro").onclick = async () => {
  if (fluxMicro) return;
  const aide = $("#aide-gateau");
  if (!navigator.mediaDevices) {
    aide.textContent = "Micro impossible ici : ouvre la page avec Live Server dans Chrome, ou touche les flammes.";
    return;
  }
  try {
    // sans ces filtres, sinon le navigateur efface le bruit du souffle
    fluxMicro = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    const analyse = ac.createAnalyser();
    ac.createMediaStreamSource(fluxMicro).connect(analyse);
    const donnees = new Uint8Array(analyse.fftSize);
    let pause = 0;
    aide.textContent = "Micro activé : souffle fort, tout près du micro ! 🌬️";
    (function ecoute() {
      analyse.getByteTimeDomainData(donnees);
      const volume = Math.sqrt(donnees.reduce((s, v) => s + ((v - 128) / 128) ** 2, 0) / donnees.length);
      if (volume > 0.12 && performance.now() > pause) {
        const b = document.querySelector(".bougie:not(.eteinte)");
        if (b) eteindre(b);
        pause = performance.now() + 220;
      }
      if (allumees > 0 && fluxMicro) boucleMicro = requestAnimationFrame(ecoute);
    })();
  } catch (erreur) {
    const causes = {
      NotAllowedError: "Le micro est bloqué : autorise-le dans le navigateur.",
      NotFoundError: "Aucun micro détecté sur cet appareil.",
      NotReadableError: "Le micro est occupé ou bloqué par Windows."
    };
    couperMicro();
    aide.textContent = (causes[erreur.name] || `Micro indisponible (${erreur.name}).`) + " Sinon, touche les flammes.";
  }
};

/* ---------- 4. Les cartes ---------- */
let aVoir = CONFIG.cartes.length;
CONFIG.cartes.forEach((c, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "carte";
  b.style.setProperty("--c", COULEURS[i % COULEURS.length]);
  b.innerHTML = `<span class="faces"><span class="face recto">${c.emoji}</span>
    <span class="face verso"><strong>${c.titre}</strong><span>${c.texte}</span></span></span>`;
  let vue = false;
  b.onclick = () => {
    b.classList.toggle("retournee");
    note(440 + i * 80, 0.18);
    if (!vue) {
      vue = true;
      if (--aVoir === 0) { bravo(); montrerSuivant("cartes"); }
    }
  };
  $("#cartes").appendChild(b);
});

/* ---------- 5. Le ticket à gratter ---------- */
const grattoir = $("#grattoir"), g = grattoir.getContext("2d");
let prec = null, gratte = false, pret = false;
$("#surprise").textContent = CONFIG.surprise;
function preparerGrattage() {
  if (pret) return;
  pret = true;
  grattoir.width = grattoir.offsetWidth;
  grattoir.height = grattoir.offsetHeight;
  const degrade = g.createLinearGradient(0, 0, grattoir.width, grattoir.height);
  degrade.addColorStop(0, "#8f5bff");
  degrade.addColorStop(1, "#ff4d8d");
  g.fillStyle = degrade;
  g.fillRect(0, 0, grattoir.width, grattoir.height);
  g.fillStyle = "#fff8f0";
  g.font = '28px "Bagel Fat One", sans-serif';
  g.textAlign = "center";
  g.fillText("✨ Gratte ici ✨", grattoir.width / 2, grattoir.height / 2 + 8);
}
function revele() {
  if (gratte) return;
  gratte = true;
  grattoir.classList.add("fini");
  $("#reveler").hidden = true;
  const r = grattoir.getBoundingClientRect();
  explose(r.left + r.width / 2, r.top + r.height / 2, 140, 11);
  bravo();
  montrerSuivant("grattage");
}
function frotte(e) {
  const r = grattoir.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  g.globalCompositeOperation = "destination-out";
  g.lineWidth = 46;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(prec ? prec.x : x, prec ? prec.y : y);
  g.lineTo(x + 0.1, y);
  g.stroke();
  prec = { x, y };
}
function verifie() {
  prec = null;
  const d = g.getImageData(0, 0, grattoir.width, grattoir.height).data;
  let vides = 0, total = 0;
  for (let i = 3; i < d.length; i += 64) { total++; if (d[i] === 0) vides++; }
  if (vides / total > 0.5) revele();
}
grattoir.onpointerdown = (e) => { grattoir.setPointerCapture(e.pointerId); frotte(e); };
grattoir.onpointermove = (e) => { if (e.buttons) frotte(e); };
grattoir.onpointerup = verifie;
grattoir.onpointercancel = verifie;
$("#reveler").onclick = revele;

/* ---------- 6. La question piège ---------- */
const non = $("#non"), oui = $("#oui");
const taquineries = ["Hé ! Raté 😜", "Essaie encore…", "Le bouton a peur de toi", "Vraiment ?!", "Tu es têtue hein 😂", "Bon, abandonne…"];
let fuites = 0;
$("#question").textContent = CONFIG.question;
function fuir() {
  if (fuites >= taquineries.length) return;
  $("#taquin").textContent = taquineries[fuites++];
  oui.style.setProperty("--taille", 1 + fuites * 0.1);
  non.classList.add("fuite");
  const o = oui.getBoundingClientRect();
  let x, y, essais = 0;
  do {
    x = hasard(16, innerWidth - non.offsetWidth - 16);
    y = hasard(80, innerHeight - non.offsetHeight - 24);
  } while (++essais < 40 && x < o.right + 20 && x + non.offsetWidth > o.left - 20 && y < o.bottom + 20 && y + non.offsetHeight > o.top - 20);
  non.style.left = `${x}px`;
  non.style.top = `${y}px`;
  note(300, 0.1, 0, "sine");
  if (fuites === taquineries.length) non.textContent = "Bon… oui 🙈";
}
function accepte() {
  non.classList.remove("fuite");
  aller("lettre");
  feux(6);
  bravo();
}
non.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") fuir(); });
non.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") { e.preventDefault(); fuir(); non.dataset.touche = "1"; } });
non.onclick = () => {
  if (non.dataset.touche) { delete non.dataset.touche; return; }
  fuites >= taquineries.length ? accepte() : fuir();
};
oui.onclick = accepte;

/* ---------- 7. La lettre et le final ---------- */
$("#titre-final").textContent = joyeux;
$("#enveloppe").onclick = () => {
  $("#enveloppe").hidden = true;
  $("#lettre").hidden = false;
  pluie();
  chanson.muted = !sonActif;
  chanson.play().catch(() => melodie()); // sans ta chanson, joue la mélodie
  let i = 0;
  const lettres = [...CONFIG.lettre];
  (function ecrit() {
    if (i < lettres.length) {
      $("#texte").textContent += lettres[i++];
      setTimeout(ecrit, calme ? 0 : 35);
    } else {
      $("#signature").textContent = `— ${CONFIG.de}`;
      feux(4);
      setInterval(() => { if (!document.hidden) feux(1); }, 900); // feux sans fin
    }
  })();
};
addEventListener("pointerdown", (e) => {
  if ($('[data-scene="lettre"]').classList.contains("active") && !e.target.closest("button")) {
    explose(e.clientX, e.clientY, 70, 7);
    pop();
  }
});
$("#rejouer").onclick = () => location.reload();

aller("cadeau");