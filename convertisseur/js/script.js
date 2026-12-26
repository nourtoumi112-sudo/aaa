"use strict";

// Donnees des categories et facteurs de conversion
const categories = {
    longueur: {
        titre: "Conversion de longueur",
        autoriserNegatif: false,
        unites: {
            m: { nom: "Metre (m)", facteur: 1 },
            km: { nom: "Kilometre (km)", facteur: 1000 },
            cm: { nom: "Centimetre (cm)", facteur: 0.01 },
            mm: { nom: "Millimetre (mm)", facteur: 0.001 },
            mi: { nom: "Mile (mi)", facteur: 1609.344 },
            ft: { nom: "Pied (ft)", facteur: 0.3048 }
        },
        defautDepart: "m",
        defautArrivee: "km",
        reperes: [
            ["1 kilometre (km)", "1000 metres (m)"],
            ["1 metre (m)", "100 centimetres (cm)"],
            ["1 centimetre (cm)", "10 millimetres (mm)"],
            ["1 mile (mi)", "1.6093 kilometres (km)"],
            ["1 pied (ft)", "30.48 centimetres (cm)"]
        ]
    },
    masse: {
        titre: "Conversion de masse",
        autoriserNegatif: false,
        unites: {
            kg: { nom: "Kilogramme (kg)", facteur: 1000 },
            g: { nom: "Gramme (g)", facteur: 1 },
            mg: { nom: "Milligramme (mg)", facteur: 0.001 },
            t: { nom: "Tonne (t)", facteur: 1000000 },
            lb: { nom: "Livre (lb)", facteur: 453.592 }
        },
        defautDepart: "kg",
        defautArrivee: "g",
        reperes: [
            ["1 tonne (t)", "1000 kilogrammes (kg)"],
            ["1 kilogramme (kg)", "1000 grammes (g)"],
            ["1 gramme (g)", "1000 milligrammes (mg)"],
            ["1 livre (lb)", "0.4536 kilogramme (kg)"]
        ]
    },
    temperature: {
        titre: "Conversion de temperature",
        autoriserNegatif: true,
        unites: {
            C: { nom: "Celsius (C)" },
            F: { nom: "Fahrenheit (F)" },
            K: { nom: "Kelvin (K)" }
        },
        defautDepart: "C",
        defautArrivee: "F",
        reperes: [
            ["0 C (eau qui gele)", "32 F / 273.15 K"],
            ["20 C (ambiante)", "68 F / 293.15 K"],
            ["37 C (corps humain)", "98.6 F / 310.15 K"],
            ["100 C (ebullition)", "212 F / 373.15 K"]
        ]
    },
    devises: {
        titre: "Conversion de devises",
        autoriserNegatif: false,
        // Facteurs exprimes en dinar tunisien (TND)
        unites: {
            TND: { nom: "Dinar tunisien (TND)", facteur: 1 },
            EUR: { nom: "Euro (EUR)", facteur: 3.35 },
            USD: { nom: "Dollar americain (USD)", facteur: 3.10 },
            GBP: { nom: "Livre sterling (GBP)", facteur: 3.95 },
            CAD: { nom: "Dollar canadien (CAD)", facteur: 2.25 }
        },
        defautDepart: "TND",
        defautArrivee: "EUR",
        reperes: [
            ["1 EUR", "3.35 TND"],
            ["1 USD", "3.10 TND"],
            ["1 GBP", "3.95 TND"],
            ["1 CAD", "2.25 TND"]
        ]
    }
};

// Elements du DOM
const boutonsCategories = document.querySelectorAll(".btn-categorie");
const titreCategorie = document.querySelector("#titre-categorie");
const formulaire = document.querySelector("#form-conversion");
const champValeur = document.querySelector("#valeur");
const selectDepart = document.querySelector("#unite-depart");
const selectArrivee = document.querySelector("#unite-arrivee");
const btnInverser = document.querySelector("#btn-inverser");
const btnReinitialiser = document.querySelector("#btn-reinitialiser");
const messageErreur = document.querySelector("#message-erreur");
const zoneResultat = document.querySelector("#resultat");
const corpsTableau = document.querySelector("#corps-tableau");
const noteTaux = document.querySelector("#note-taux");

let categorieActuelle = "longueur";

// Remplit les deux listes deroulantes pour la categorie choisie
function remplirSelects(nomCategorie) {
    const config = categories[nomCategorie];
    const codes = Object.keys(config.unites);

    selectDepart.innerHTML = "";
    selectArrivee.innerHTML = "";

    for (const code of codes) {
        const optionDepart = document.createElement("option");
        optionDepart.value = code;
        optionDepart.textContent = config.unites[code].nom;
        selectDepart.appendChild(optionDepart);

        const optionArrivee = document.createElement("option");
        optionArrivee.value = code;
        optionArrivee.textContent = config.unites[code].nom;
        selectArrivee.appendChild(optionArrivee);
    }

    selectDepart.value = config.defautDepart;
    selectArrivee.value = config.defautArrivee;
}

// Met a jour le tableau des reperes utiles
function afficherReperes(nomCategorie) {
    const config = categories[nomCategorie];
    corpsTableau.innerHTML = "";

    config.reperes.forEach(ligne => {
        const tr = document.createElement("tr");

        const tdUnite = document.createElement("td");
        tdUnite.textContent = ligne[0];

        const tdEquiv = document.createElement("td");
        tdEquiv.textContent = ligne[1];

        tr.appendChild(tdUnite);
        tr.appendChild(tdEquiv);
        corpsTableau.appendChild(tr);
    });

    if (nomCategorie === "devises") {
        noteTaux.classList.remove("cache");
    } else {
        noteTaux.classList.add("cache");
    }
}

// Calcul special pour la temperature
function convertirTemperature(valeur, depart, arrivee) {
    if (depart === arrivee) {
        return valeur;
    }

    // Etape 1 : passer en Celsius
    let enCelsius;
    if (depart === "C") {
        enCelsius = valeur;
    } else if (depart === "F") {
        enCelsius = (valeur - 32) * 5 / 9;
    } else {
        enCelsius = valeur - 273.15;
    }

    // Etape 2 : convertir vers l'unite d'arrivee
    if (arrivee === "C") {
        return enCelsius;
    } else if (arrivee === "F") {
        return (enCelsius * 9 / 5) + 32;
    } else {
        return enCelsius + 273.15;
    }
}

// Arrondit le resultat pour un affichage propre
function formaterResultat(nombre, nomCategorie) {
    if (nomCategorie === "devises") {
        return nombre.toFixed(2);
    }

    const arrondi = Math.round(nombre * 10000) / 10000;
    return String(arrondi);
}

// Effectue la validation et la conversion
function calculerConversion(signalerSiVide) {
    const saisieBrute = champValeur.value.trim().replace(",", ".");

    if (saisieBrute === "") {
        zoneResultat.textContent = "--";
        if (signalerSiVide) {
            messageErreur.textContent = "Veuillez saisir une valeur a convertir.";
        } else {
            messageErreur.textContent = "";
        }
        return;
    }

    const valeur = Number(saisieBrute);
    if (Number.isNaN(valeur)) {
        zoneResultat.textContent = "--";
        messageErreur.textContent = "Valeur invalide : veuillez saisir un nombre.";
        return;
    }

    const config = categories[categorieActuelle];
    const depart = selectDepart.value;
    const arrivee = selectArrivee.value;

    if (!config.autoriserNegatif && valeur < 0) {
        zoneResultat.textContent = "--";
        messageErreur.textContent = "La valeur doit etre positive pour cette categorie.";
        return;
    }

    if (categorieActuelle === "temperature" && depart === "K" && valeur < 0) {
        zoneResultat.textContent = "--";
        messageErreur.textContent = "Une temperature en Kelvin ne peut pas etre negative.";
        return;
    }

    messageErreur.textContent = "";

    let resultat;
    if (categorieActuelle === "temperature") {
        resultat = convertirTemperature(valeur, depart, arrivee);
    } else {
        const facteurDepart = config.unites[depart].facteur;
        const facteurArrivee = config.unites[arrivee].facteur;
        resultat = (valeur * facteurDepart) / facteurArrivee;
    }

    const texteDepart = formaterResultat(valeur, categorieActuelle);
    const texteArrivee = formaterResultat(resultat, categorieActuelle);
    zoneResultat.textContent = `${texteDepart} ${depart} = ${texteArrivee} ${arrivee}`;
}

// Change la categorie active
function changerCategorie(nomCategorie) {
    categorieActuelle = nomCategorie;
    titreCategorie.textContent = categories[nomCategorie].titre;

    boutonsCategories.forEach(bouton => {
        if (bouton.getAttribute("data-categorie") === nomCategorie) {
            bouton.classList.add("actif");
        } else {
            bouton.classList.remove("actif");
        }
    });

    remplirSelects(nomCategorie);
    afficherReperes(nomCategorie);
    messageErreur.textContent = "";
    calculerConversion(false);
}

// Inverse l'unite de depart et l'unite d'arrivee
function inverserUnites() {
    const temp = selectDepart.value;
    selectDepart.value = selectArrivee.value;
    selectArrivee.value = temp;
    calculerConversion(false);
}

// Remet le formulaire a zero
function reinitialiser() {
    champValeur.value = "";
    messageErreur.textContent = "";
    zoneResultat.textContent = "--";
    champValeur.focus();
}

// Ecouteurs d'evenements
boutonsCategories.forEach(bouton => {
    bouton.addEventListener("click", function () {
        const cat = bouton.getAttribute("data-categorie");
        changerCategorie(cat);
    });
});

champValeur.addEventListener("input", function () {
    calculerConversion(false);
});

selectDepart.addEventListener("change", function () {
    calculerConversion(false);
});

selectArrivee.addEventListener("change", function () {
    calculerConversion(false);
});

formulaire.addEventListener("submit", function (event) {
    event.preventDefault();
    calculerConversion(true);
});

btnInverser.addEventListener("click", inverserUnites);
btnReinitialiser.addEventListener("click", reinitialiser);

// Initialisation au chargement
changerCategorie("longueur");
