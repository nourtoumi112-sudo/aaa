"use strict";
const SCORE_MAX = 5;
const choixPossibles = ["pierre", "feuille", "ciseaux"];
const nomsChoix = {
    pierre: "Pierre",
    feuille: "Feuille",
    ciseaux: "Ciseaux"
};
const scoreJoueurEl = document.querySelector("#score-joueur");
const scoreEgaliteEl = document.querySelector("#score-egalite");
const scoreOrdiEl = document.querySelector("#score-ordi");
const boutonsChoix = document.querySelectorAll(".btn-choix");
const boiteJoueur = document.querySelector("#boite-joueur");
const boiteOrdi = document.querySelector("#boite-ordi");
const choixJoueurEl = document.querySelector("#choix-joueur");
const choixOrdiEl = document.querySelector("#choix-ordi");
const resultatMancheEl = document.querySelector("#resultat-manche");
const messageFinEl = document.querySelector("#message-fin");
const btnRejouer = document.querySelector("#btn-rejouer");
const historiqueVideEl = document.querySelector("#historique-vide");
const conteneurHistorique = document.querySelector("#conteneur-historique");
const corpsHistorique = document.querySelector("#corps-historique");
let scoreJoueur = 0;
let scoreOrdi = 0;
let scoreEgalite = 0;
let numeroManche = 0;
let partieTerminee = false;
function tirerChoixOrdi() {
    const index = Math.floor(Math.random() * choixPossibles.length);
    return choixPossibles[index];
}
function evaluerManche(joueur, ordi) {
    if (joueur === ordi) {
        return "egalite";
    }
    if (
        (joueur === "pierre" && ordi === "ciseaux") ||
        (joueur === "feuille" && ordi === "pierre") ||
        (joueur === "ciseaux" && ordi === "feuille")
    ) {
        return "gagne";
    }
    return "perdu";
}
function lancerAnimation(element) {
    element.classList.remove("anime");
    void element.offsetWidth;
    element.classList.add("anime");
}
function mettreAJourScores() {
    scoreJoueurEl.textContent = scoreJoueur;
    scoreEgaliteEl.textContent = scoreEgalite;
    scoreOrdiEl.textContent = scoreOrdi;
}
function ajouterHistorique(manche, joueur, ordi, resultat) {
    historiqueVideEl.classList.add("cache");
    conteneurHistorique.classList.remove("cache");
    const tr = document.createElement("tr");
    const tdManche = document.createElement("td");
    tdManche.textContent = "#" + manche;
    const tdJoueur = document.createElement("td");
    tdJoueur.textContent = nomsChoix[joueur];
    const tdOrdi = document.createElement("td");
    tdOrdi.textContent = nomsChoix[ordi];
    const tdResultat = document.createElement("td");
    if (resultat === "gagne") {
        tdResultat.textContent = "Gagne";
        tdResultat.className = "statut-gagne";
    } else if (resultat === "perdu") {
        tdResultat.textContent = "Perdu";
        tdResultat.className = "statut-perdu";
    } else {
        tdResultat.textContent = "Egalite";
        tdResultat.className = "statut-egalite";
    }
    tr.appendChild(tdManche);
    tr.appendChild(tdJoueur);
    tr.appendChild(tdOrdi);
    tr.appendChild(tdResultat);
    if (corpsHistorique.firstChild) {
        corpsHistorique.insertBefore(tr, corpsHistorique.firstChild);
    } else {
        corpsHistorique.appendChild(tr);
    }
}
function verifierFinPartie() {
    if (scoreJoueur < SCORE_MAX && scoreOrdi < SCORE_MAX) {
        return;
    }
    partieTerminee = true;
    boutonsChoix.forEach(bouton => {
        bouton.disabled = true;
    });
    messageFinEl.classList.remove("cache");
    if (scoreJoueur === SCORE_MAX) {
        messageFinEl.textContent = `Bravo ! Vous avez gagne la partie (${scoreJoueur} a ${scoreOrdi}).`;
    } else {
        messageFinEl.textContent = `Fin de partie : l'ordinateur gagne (${scoreOrdi} a ${scoreJoueur}).`;
    }
}
function jouerManche(choixJoueur) {
    if (partieTerminee) {
        return;
    }
    const choixOrdi = tirerChoixOrdi();
    const resultat = evaluerManche(choixJoueur, choixOrdi);
    numeroManche++;
    choixJoueurEl.textContent = nomsChoix[choixJoueur];
    choixOrdiEl.textContent = nomsChoix[choixOrdi];
    lancerAnimation(boiteJoueur);
    lancerAnimation(boiteOrdi);
    resultatMancheEl.classList.remove("gagne", "perdu", "egalite");
    resultatMancheEl.classList.add(resultat);
    if (resultat === "gagne") {
        scoreJoueur++;
        resultatMancheEl.textContent = `Gagne ! ${nomsChoix[choixJoueur]} bat ${nomsChoix[choixOrdi]}.`;
    } else if (resultat === "perdu") {
        scoreOrdi++;
        resultatMancheEl.textContent = `Perdu ! ${nomsChoix[choixOrdi]} bat ${nomsChoix[choixJoueur]}.`;
    } else {
        scoreEgalite++;
        resultatMancheEl.textContent = `Egalite ! Vous avez tous les deux choisi ${nomsChoix[choixJoueur]}.`;
    }
    mettreAJourScores();
    ajouterHistorique(numeroManche, choixJoueur, choixOrdi, resultat);
    verifierFinPartie();
}
function reinitialiserPartie() {
    scoreJoueur = 0;
    scoreOrdi = 0;
    scoreEgalite = 0;
    numeroManche = 0;
    partieTerminee = false;
    mettreAJourScores();
    choixJoueurEl.textContent = "-";
    choixOrdiEl.textContent = "-";
    resultatMancheEl.classList.remove("gagne", "perdu", "egalite");
    resultatMancheEl.textContent = "Choisissez Pierre, Feuille ou Ciseaux pour demarrer.";
    messageFinEl.textContent = "";
    messageFinEl.classList.add("cache");
    corpsHistorique.innerHTML = "";
    conteneurHistorique.classList.add("cache");
    historiqueVideEl.classList.remove("cache");
    boutonsChoix.forEach(bouton => {
        bouton.disabled = false;
    });
}
boutonsChoix.forEach(bouton => {
    bouton.addEventListener("click", function () {
        const choix = bouton.getAttribute("data-choix");
        jouerManche(choix);
    });
});
btnRejouer.addEventListener("click", reinitialiserPartie);
