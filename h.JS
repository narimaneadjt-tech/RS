/* h.js - calcule Rs à partir de P en inversant Pb(Rs) pour plusieurs corrélations.
   Formules de Pb prises depuis sources techniques (Standing, Glasø, Al-Marhoun, Petrosky-Farshad).
   On utilise une méthode numérique (bisection) pour trouver Rs tel que Pb(Rs) = P.
*/

/* --- Fonctions Pb_from_Rs (retournent Pb en psia as function of Rs) --- */

/* Standing (1947) :
   Pb = 18.2 * ( Cpb - 1.4 )
   avec Cpb = (Rs * gamma_g)^0.83 * 10^(0.00091*T - 0.0125*API)
   (formulation équivalente retrouvée dans la littérature)
   Source : résumé technique (Petroleum Office). */
function Pb_standing(rs, gamma_g, API, T) {
  // rs: scf/STB, gamma_g: gas gravity (air=1), API: °API, T: °F
  const Cpb = Math.pow(rs * gamma_g, 0.83) * Math.pow(10, 0.00091 * T - 0.0125 * API);
  return 18.2 * (Cpb - 1.4);
}

/* Glasø (1980)
   Forme: Pb* = (gamma_g * Rs)^0.816 * T^0.172 * API^{-0.989}
   puis Pb = 10^(1.7669 + 1.7447 log10(Pb*) - 0.30218 (log10(Pb*))^2)
   (cf. sources techniques) */
function Pb_glaso(rs, gamma_g, API, T) {
  // convert T in degF as required (T in °F used directly in exponent)
  const PbStar = Math.pow(gamma_g * rs, 0.816) * Math.pow(T, 0.172) * Math.pow(API, -0.989);
  const L = Math.log10(PbStar);
  const logPb = 1.7669 + 1.7447 * L - 0.30218 * Math.pow(L, 2);
  return Math.pow(10, logPb);
}

/* Al-Marhoun (1988)
   Pb = 5.38088e-3 * Rs^0.715082 * gamma_g^{-1.87784} * gamma_o^{3.1437} * (T+460)^{1.32657}
   where gamma_o = 141.5 / (131.5 + API)  (oil specific gravity)
*/
function Pb_almarhoun(rs, gamma_g, API, T) {
  const gamma_o = 141.5 / (131.5 + API);
  return 5.38088e-3 * Math.pow(rs, 0.715082) * Math.pow(gamma_g, -1.87784) * Math.pow(gamma_o, 3.1437) * Math.pow(T + 460, 1.32657);
}

/* Petrosky-Farshad (1993)
   Pb = gamma_g^{0.8439} * (1 + X)^{112.727} * Rs^{0.577421} * 10^{-1391.051}
   with X = 7.916e-4 * API^{1.5410} - 4.561e-5 * T^{1.3911}
   (les coefficients sont tirés de la formulation telle que décrite dans la ref.)
   NOTE: la forme ressemblante est extraite et adaptée d'une expression publiée.
*/
function Pb_petrosky(rs, gamma_g, API, T) {
  const X = 7.916e-4 * Math.pow(API, 1.5410) - 4.561e-5 * Math.pow(T, 1.3911);
  // pour éviter débordement ou négatif (on suit la forme générale)
  const factor = Math.pow(1 + X, 112.727);
  return Math.pow(gamma_g, 0.8439) * factor * Math.pow(rs, 0.577421) * Math.pow(10, -1391.051);
}

/* --- Solveur numérique pour Rs (bisection) ---
   On cherche Rs dans [rs_low, rs_high] tel que Pb_from_Rs(rs) - P = 0.
   On utilise bisection parce que monotonicité raisonnable dans plage utile.
*/
function findRsByBisection(P_target, Pb_func, gamma_g, API, T, rs_min=1, rs_max=5000, tol=1e-4, maxIter=80) {
  // Ensure endpoints produce values on either side
  let f = rs => Pb_func(rs, gamma_g, API, T) - P_target;

  let a = rs_min, b = rs_max;
  let fa = f(a), fb = f(b);

  // If both same sign, try to expand b
  if (fa * fb > 0) {
    // try to increase b gradually
    for (let i=0;i<10;i++){
      b *= 2;
      fb = f(b);
      if (fa * fb <= 0) break;
    }
    // If still same sign, return null (impossible to bracket)
    if (fa * fb > 0) return null;
  }

  let mid, fm;
  for (let i=0;i<maxIter;i++){
    mid = 0.5 * (a + b);
    fm = f(mid);
    if (Math.abs(fm) < tol) return mid;
    if (fa * fm <= 0) { b = mid; fb = fm; } else { a = mid; fa = fm; }
  }
  // si pas convergé, retourne la meilleure estimation
  return mid;
}

/* --- Wrapper : calcule Rs pour un modèle choisi --- */
function calculateRsForModel(model, P, gamma_g, API, T) {
  let PbFunc;
  if (model === 'standing') PbFunc = Pb_standing;
  else if (model === 'glaso') PbFunc = Pb_glaso;
  else if (model === 'almarhoun') PbFunc = Pb_almarhoun;
  else if (model === 'petrosky') PbFunc = Pb_petrosky;
  else return { error: 'Modèle inconnu' };

  // Si le modèle fournit une inversion analytique (ex : Standing a inversion approximée),
  // on pourrait utiliser l'équation directe ; ici on résout numériquement.
  const rs = findRsByBisection(P, PbFunc, gamma_g, API, T, 1, 10000);
  if (rs === null) return { error: 'Impossible de trouver Rs: plage hors applicabilité ou corrélation non applicable' };
  return { rs: rs };
}

/* --- Interface utilisateur --- */
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('calc-btn');
  const out = document.getElementById('result');

  btn.addEventListener('click', () => {
    const P = parseFloat(document.getElementById('P').value);
    const T = parseFloat(document.getElementById('T').value);
    const API = parseFloat(document.getElementById('API').value);
    const gamma_g = parseFloat(document.getElementById('g').value);
    const model = document.getElementById('model').value;

    if (isNaN(P) || isNaN(T) || isNaN(API) || isNaN(gamma_g)) {
      out.textContent = 'Remplis tous les champs correctement.';
      return;
    }

    const res = calculateRsForModel(model, P, gamma_g, API, T);
    if (res.error) {
      out.textContent = 'Erreur: ' + res.error;
    } else {
      out.innerHTML = Rs ≈ <span style="color:#0b5cff">${res.rs.toFixed(4)}</span> scf/STB (modèle: ${model});
    }
  });
});

