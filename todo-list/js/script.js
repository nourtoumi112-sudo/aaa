"use strict";

const CLE_STOCKAGE ="mes_taches_todo";


const formulaire =document.querySelector("#form-tache");
const champTache =document.querySelector("#champ-tache");
const messageErreur =document.querySelector("#message-erreur");
const listeTaches =document.querySelector("#liste-taches");
const compteur =document.querySelector("#compteur");
const messageVide =document.querySelector("#message-vide");
const boutonsFiltres =document.querySelectorAll(".btn-filtre");
const btnEffacerTerminees =document.querySelector("#btn-effacer-terminees");

// Données de l'application
let taches =chargerTaches();
let filtreActuel ="toutes";
let idEnModification =null;

// Récupère les tâches ml localStorage
function chargerTaches() {
    const donnees =localStorage.getItem(CLE_STOCKAGE);
    if (!donnees) {
        return [];
    }

    try {
        const tableau = JSON.parse(donnees);
        if (Array.isArray(tableau)) {
            return tableau;
        }
        return [];
    } catch (erreur) {
        console.error("Erreur lors de la lecture du localStorage :", erreur);
        return [];
    }
}

// Sauvegarde le tableau de tâches dans localStorage
function sauvegarderTaches() {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(taches));
}

// Ajoute une nouvelle tâche si le champ n'est pas vide
function ajouterTache(texte) {
    const texteNettoye = texte.trim();

    if (texteNettoye ==="") {
        messageErreur.textContent = "Veuillez saisir une tâche avant d'ajouter.";
        champTache.focus();
        return;
    }

    messageErreur.textContent ="";

    const nouvelleTache ={
        id: Date.now(),
        texte: texteNettoye,
        terminee: false
    };

    taches.push(nouvelleTache);
    sauvegarderTaches();

    champTache.value = "";
    champTache.focus();
    afficherTaches();
}

// Change l'état terminé / actif d'une tâche
function basculerTache(id) {
    const tache = taches.find(t => t.id === id);
    if (tache) {
        tache.terminee = !tache.terminee;
        sauvegarderTaches();
        afficherTaches();
    }
}

// Supprime une tâche par son identifiant
function supprimerTache(id) {
    taches = taches.filter(t => t.id !== id);
    if (idEnModification === id) {
        idEnModification = null;
    }
    sauvegarderTaches();
    afficherTaches();
}

// Enregistre le nouveau texte d'une tâche modifiée
function validerModification(id, nouveauTexte, champ) {
    const texteNettoye = nouveauTexte.trim();

    if (texteNettoye === "") {
        champ.focus();
        return;
    }

    const tache = taches.find(t => t.id === id);
    if (tache) {
        tache.texte = texteNettoye;
        sauvegarderTaches();
    }

    idEnModification = null;
    afficherTaches();
}

// Retourne la liste filtrée selon le bouton actif
function obtenirTachesFiltrees() {
    if (filtreActuel === "actives") {
        return taches.filter(t => !t.terminee);
    }
    if (filtreActuel === "terminees") {
        return taches.filter(t => t.terminee);
    }
    return taches;
}

// Met à jour le texte du compteur et le bouton de suppression groupée
function mettreAJourCompteur() {
    const restantes = taches.filter(t => !t.terminee).length;
    const terminees = taches.length - restantes;

    if (restantes <= 1) {
        compteur.textContent = `${restantes} tâche restante`;
    } else {
        compteur.textContent = `${restantes} tâches restantes`;
    }

    if (terminees > 0) {
        btnEffacerTerminees.classList.remove("cache");
    } else {
        btnEffacerTerminees.classList.add("cache");
    }
}

// Construit l'affichage de la liste dans le DOM
function afficherTaches() {
    listeTaches.innerHTML = "";

    const tachesAffichees = obtenirTachesFiltrees();

    if (tachesAffichees.length === 0) {
        messageVide.classList.remove("cache");
        if (filtreActuel === "actives") {
            messageVide.textContent = "Aucune tâche active.";
        } else if (filtreActuel === "terminees") {
            messageVide.textContent = "Aucune tâche terminée.";
        } else {
            messageVide.textContent = "Aucune tâche enregistrée pour le moment.";
        }
    } else {
        messageVide.classList.add("cache");
    }

    tachesAffichees.forEach(tache => {
        const li = document.createElement("li");
        li.className = "tache-item";
        if (tache.terminee) {
            li.classList.add("terminee");
        }

        // Mode édition pour cette tâche
        if (idEnModification === tache.id) {
            const champModif = document.createElement("input");
            champModif.type = "text";
            champModif.className = "champ-edition";
            champModif.value = tache.texte;
            champModif.setAttribute("aria-label", "Modifier la tâche");

            champModif.addEventListener("keydown", function (event) {
                if (event.key === "Enter") {
                    validerModification(tache.id, champModif.value, champModif);
                } else if (event.key === "Escape") {
                    idEnModification = null;
                    afficherTaches();
                }
            });

            const blocActions = document.createElement("div");
            blocActions.className = "tache-actions";

            const btnOk = document.createElement("button");
            btnOk.type = "button";
            btnOk.className = "btn-action btn-enregistrer";
            btnOk.textContent = "Enregistrer";
            btnOk.addEventListener("click", function () {
                validerModification(tache.id, champModif.value, champModif);
            });

            const btnAnnuler = document.createElement("button");
            btnAnnuler.type = "button";
            btnAnnuler.className = "btn-action btn-annuler";
            btnAnnuler.textContent = "Annuler";
            btnAnnuler.addEventListener("click", function () {
                idEnModification = null;
                afficherTaches();
            });

            blocActions.appendChild(btnOk);
            blocActions.appendChild(btnAnnuler);

            li.appendChild(champModif);
            li.appendChild(blocActions);
            listeTaches.appendChild(li);

            champModif.focus();
            return;
        }

        // Mode affichage normal
        const blocGauche = document.createElement("label");
        blocGauche.className = "tache-gauche";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "tache-checkbox";
        checkbox.checked = tache.terminee;
        checkbox.addEventListener("change", function () {
            basculerTache(tache.id);
        });

        const spanTexte = document.createElement("span");
        spanTexte.className = "tache-texte";
        spanTexte.textContent = tache.texte;

        blocGauche.appendChild(checkbox);
        blocGauche.appendChild(spanTexte);

        const blocActions = document.createElement("div");
        blocActions.className = "tache-actions";

        const btnModifier = document.createElement("button");
        btnModifier.type = "button";
        btnModifier.className = "btn-action btn-modifier";
        btnModifier.textContent = "Modifier";
        btnModifier.addEventListener("click", function () {
            idEnModification = tache.id;
            afficherTaches();
        });

        const btnSupprimer = document.createElement("button");
        btnSupprimer.type = "button";
        btnSupprimer.className = "btn-action btn-supprimer";
        btnSupprimer.textContent = "Supprimer";
        btnSupprimer.addEventListener("click", function () {
            supprimerTache(tache.id);
        });

        blocActions.appendChild(btnModifier);
        blocActions.appendChild(btnSupprimer);

        li.appendChild(blocGauche);
        li.appendChild(blocActions);
        listeTaches.appendChild(li);
    });

    mettreAJourCompteur();
}

// Soumission du formulaire (bouton Ajouter ou touche Entrée)
formulaire.addEventListener("submit", function (event) {
    event.preventDefault();
    ajouterTache(champTache.value);
});

// Efface le message d'erreur dès que l'utilisateur tape
champTache.addEventListener("input", function () {
    if (messageErreur.textContent !== "") {
        messageErreur.textContent = "";
    }
});

// Gestion des boutons de filtre
boutonsFiltres.forEach(bouton => {
    bouton.addEventListener("click", function () {
        boutonsFiltres.forEach(b => b.classList.remove("actif"));
        bouton.classList.add("actif");
        filtreActuel = bouton.getAttribute("data-filtre");
        afficherTaches();
    });
});

// Suppression de toutes les tâches terminées
btnEffacerTerminees.addEventListener("click", function () {
    taches = taches.filter(t => !t.terminee);
    sauvegarderTaches();
    afficherTaches();
});

// Affichage initial au chargement de la page
afficherTaches();
