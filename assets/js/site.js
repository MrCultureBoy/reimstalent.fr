/* Reims Talent · site v7. Peu de script : le lecteur, les extraits au survol, les formulaires, le partage. */
(() => {
  "use strict";
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const survol = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Menu du téléphone
  const menu = document.querySelector("[data-menu]");
  const nav = document.getElementById("nav");
  if (menu && nav) {
    menu.addEventListener("click", () => {
      const ouvert = nav.classList.toggle("est-ouvert");
      menu.setAttribute("aria-expanded", ouvert ? "true" : "false");
      menu.textContent = ouvert ? "Fermer" : "Menu";
    });
  }

  // Le film : sur l'accueil, un extrait muet tourne ; au clic, le film entier se lance sur place, avec le son.
  document.querySelectorAll("[data-film]").forEach((bloc) => {
    const video = bloc.querySelector("video");
    const lancer = () => {
      if (bloc.classList.contains("est-lance")) return;
      bloc.classList.add("est-lance");
      video.loop = false;
      video.muted = false;
      video.controls = true;
      video.removeAttribute("poster");
      video.src = bloc.dataset.film;
      video.play().catch(() => {});
    };
    bloc.querySelector(".film__lancer").addEventListener("click", lancer);
    video.addEventListener("click", () => { if (!bloc.classList.contains("est-lance")) lancer(); });
    document.querySelectorAll("[data-film-lancer]").forEach((b) => b.addEventListener("click", () => {
      lancer();
      bloc.scrollIntoView({ behavior: calme ? "auto" : "smooth", block: "center" });
    }));
    if (calme && video.autoplay) { video.removeAttribute("autoplay"); video.pause(); }
  });

  // Les extraits muets des portraits : au survol à la souris ; sur téléphone, quand l'image est bien à l'écran.
  const extraits = [...document.querySelectorAll("video[data-extrait]")];
  const jouer = (v) => {
    if (!v.src) v.src = v.dataset.extrait;
    v.play().then(() => v.classList.add("joue")).catch(() => {});
  };
  const arreter = (v) => { v.pause(); v.classList.remove("joue"); };
  if (!calme && extraits.length) {
    if (survol) {
      extraits.forEach((v) => {
        const lien = v.closest("a");
        lien.addEventListener("mouseenter", () => jouer(v));
        lien.addEventListener("mouseleave", () => arreter(v));
        lien.addEventListener("focus", () => jouer(v));
        lien.addEventListener("blur", () => arreter(v));
      });
    } else if ("IntersectionObserver" in window) {
      const vue = new IntersectionObserver((entrees) => {
        entrees.forEach((en) => (en.intersectionRatio >= 0.75 ? jouer(en.target) : arreter(en.target)));
      }, { threshold: [0, 0.75] });
      extraits.forEach((v) => vue.observe(v));
    }
  }

  // Proposer un talent : le formulaire change selon « mon talent » ou « le talent de quelqu'un ».
  document.querySelectorAll("[data-choix]").forEach((choix) => {
    const form = choix.closest("form");
    const regler = () => {
      const autre = form.querySelector('input[name="qui"]:checked').value !== "moi";
      const cle = autre ? "autre" : "moi";
      form.dataset.mode = cle;
      form.querySelectorAll("[data-moi]").forEach((el) => {
        if (el.hasAttribute("data-valeur")) el.value = el.dataset[cle];
        else el.textContent = el.dataset[cle];
      });
      form.querySelectorAll("[data-moi-placeholder]").forEach((el) => { el.placeholder = autre ? el.dataset.autrePlaceholder : el.dataset.moiPlaceholder; });
      form.querySelectorAll("[data-seulement-autre]").forEach((el) => { el.hidden = !autre; });
      form.querySelectorAll("[data-requis-autre]").forEach((el) => { el.required = autre; if (!autre) el.removeAttribute("aria-invalid"); });
    };
    choix.addEventListener("change", regler);
    regler();
  });

  // Envoi des formulaires (Web3Forms), sans quitter la page.
  document.querySelectorAll("[data-formulaire]").forEach((form) => {
    const etat = form.querySelector(".formulaire__etat");
    const dire = (texte, ok) => { etat.textContent = texte; etat.classList.toggle("est-ok", ok); etat.classList.toggle("est-erreur", !ok); };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let premier = null;
      form.querySelectorAll("[required]").forEach((champ) => {
        const valide = champ.type === "checkbox" ? champ.checked : champ.checkValidity() && champ.value.trim() !== "";
        champ.setAttribute("aria-invalid", valide ? "false" : "true");
        if (!valide && !premier) premier = champ;
      });
      if (premier) {
        dire(premier.type === "checkbox" ? "Cochez la case d'accord pour envoyer." : premier.type === "email" ? "Cette adresse e-mail ne semble pas valide." : "Merci de remplir les champs demandés.", false);
        premier.focus();
        return;
      }
      const bouton = form.querySelector("[type=submit]");
      bouton.disabled = true;
      dire("Envoi…", true);
      try {
        const rep = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        const json = await rep.json().catch(() => ({}));
        if (rep.ok && (json.ok || json.success)) {
          form.classList.add("est-envoye");
          dire(form.dataset.merci || "Merci, c'est bien reçu. On vous répond vite.", true);
        } else {
          dire("L'envoi n'a pas abouti. Réessayez, ou écrivez à contact@reimstalent.fr.", false);
          bouton.disabled = false;
        }
      } catch {
        dire("Pas de connexion. Réessayez, ou écrivez à contact@reimstalent.fr.", false);
        bouton.disabled = false;
      }
    });
  });

  // Partager la page d'un talent
  document.querySelectorAll("[data-partager]").forEach((b) => {
    const libelle = b.querySelector("[data-partager-libelle]");
    const depart = libelle.textContent;
    b.addEventListener("click", async () => {
      const donnees = { title: b.dataset.titre, text: b.dataset.texte, url: location.href.split("#")[0] };
      try {
        if (navigator.share) { await navigator.share(donnees); return; }
        await navigator.clipboard.writeText(donnees.url);
        libelle.textContent = "Lien copié";
      } catch (err) {
        if (err && err.name === "AbortError") return;
        libelle.textContent = "Copie impossible : " + donnees.url;
      }
      setTimeout(() => { libelle.textContent = depart; }, 2600);
    });
  });

  // Logo de Noël dans le pied, du 1er décembre au 6 janvier
  const j = new Date(), mois = j.getMonth() + 1, jour = j.getDate();
  if (mois === 12 || (mois === 1 && jour <= 6)) {
    document.querySelectorAll("[data-noel]").forEach((img) => { img.src = img.dataset.noel; });
  }
})();
