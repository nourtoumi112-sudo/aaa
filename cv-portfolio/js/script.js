"use strict";
const CLE_THEME = "theme_cv_portfolio";
const btnTheme = document.querySelector("#btn-theme");
const boutonsFiltres = document.querySelectorAll(".btn-filtre");
const cartesProjets = document.querySelectorAll(".carte-projet");
const formContact = document.querySelector("#form-contact");
const champNom = document.querySelector("#nom");
const champEmail = document.querySelector("#email");
const champSujet = document.querySelector("#sujet");
const champMessage = document.querySelector("#message");
const messageErreur = document.querySelector("#message-erreur");
const messageSucces = document.querySelector("#message-succes");
function appliquerTheme(estSombre) {
    if (estSombre) {
        document.body.classList.add("sombre");
        btnTheme.textContent = "Mode clair";
    } else {
        document.body.classList.remove("sombre");
        btnTheme.textContent = "Mode sombre";
    }
}
function chargerTheme() {
    const sauvegarde = localStorage.getItem(CLE_THEME);
    appliquerTheme(sauvegarde === "sombre");
}
function filtrerProjets(categorie) {
    cartesProjets.forEach(carte => {
        const catCarte = carte.getAttribute("data-categorie");
        if (categorie === "tous" || catCarte === categorie) {
            carte.classList.remove("cache");
        } else {
            carte.classList.add("cache");
        }
    });
}
function emailValide(email) {
    const modele = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return modele.test(email);
}
function effacerAlertes() {
    messageErreur.textContent = "";
    messageSucces.classList.add("cache");
}
btnTheme.addEventListener("click", function () {
    const estSombre = !document.body.classList.contains("sombre");
    appliquerTheme(estSombre);
    localStorage.setItem(CLE_THEME, estSombre ? "sombre" : "clair");
});
boutonsFiltres.forEach(bouton => {
    bouton.addEventListener("click", function () {
        boutonsFiltres.forEach(b => b.classList.remove("actif"));
        bouton.classList.add("actif");
        const filtre = bouton.getAttribute("data-filtre");
        filtrerProjets(filtre);
    });
});
[champNom, champEmail, champSujet, champMessage].forEach(champ => {
    champ.addEventListener("input", effacerAlertes);
});
formContact.addEventListener("submit", function (event) {
    event.preventDefault();
    const nom = champNom.value.trim();
    const email = champEmail.value.trim();
    const sujet = champSujet.value.trim();
    const message = champMessage.value.trim();
    messageSucces.classList.add("cache");
    if (nom === "" || email === "" || sujet === "" || message === "") {
        messageErreur.textContent = "Veuillez remplir tous les champs du formulaire.";
        return;
    }
    if (!emailValide(email)) {
        messageErreur.textContent = "Veuillez saisir une adresse email valide.";
        champEmail.focus();
        return;
    }
    if (message.length < 10) {
        messageErreur.textContent = "Le message doit contenir au moins 10 caracteres.";
        champMessage.focus();
        return;
    }
    messageErreur.textContent = "";
    messageSucces.textContent = `Merci ${nom}, votre message a bien ete envoye !`;
    messageSucces.classList.remove("cache");
    formContact.reset();
});
chargerTheme();
