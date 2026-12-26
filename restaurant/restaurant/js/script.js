
// 1. MENU 


let bouton=document.getElementById("menu-toggle");
let navigation=document.getElementById("navigation");

let ouvert=false;

bouton.onclick=function() {

    if (ouvert==false) {
        navigation.style.display="flex";
        ouvert=true;
    }
    else {
        navigation.style.display="none";
        ouvert=false;
    }

};



// 2. FORMULAIRE DE RESERVATION


let formulaire=document.getElementById("reservation-form");

if (formulaire!=null) {

    formulaire.onsubmit=function() {

        let nom=document.getElementById("fullname").value;
        let telephone=document.getElementById("phone").value;
        let date=document.getElementById("date").value;
        let heure=document.getElementById("time").value;
        let personnes=document.getElementById("people").value;

        let message=document.getElementById("form-message");

        // Verification des champs obligatoires

        if (nom=="" || telephone=="" ||
            date=="" || heure=="" ||
            personnes=="") {

            message.innerHTML="Veuillez remplir tous les champs !";
            message.style.color="red";

            return false;
        }

        // Verification du nom

        if (nom.length < 3){

            message.innerHTML="Le nom doit contenir au moins 3 caractères.";
            message.style.color="red";

            return false;
        }

        // Enregistrement 

        let reservation = "Nom : " + nom +
                          " | Téléphone : " + telephone +
                          " | Date : " + date +
                          " | Heure : " + heure +
                          " | Personnes : " + personnes;

        localStorage.setItem("reservation", reservation);

        // Affichage 

        message.innerHTML="Votre réservation a été enregistrée avec succès !";
        message.style.color="green";

        formulaire.reset();

        return false;
    };

}
