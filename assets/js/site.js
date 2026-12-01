/* Reims Talent · reimstalent.fr · v5 (01/12/2026), bâtie sur la v3 */
(() => {
  const racine = document.documentElement;
  racine.classList.remove("no-js");
  racine.classList.add("js");
  const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const survol = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const mobile = window.matchMedia("(max-width: 820px)").matches;

  // En-tête : un filet dès qu'on défile
  const entete = document.querySelector("[data-entete]");
  const majEntete = () => entete && entete.classList.toggle("est-collee", window.scrollY > 8);
  majEntete();
  window.addEventListener("scroll", majEntete, { passive: true });

  // Menu sur téléphone
  const burger = document.querySelector("[data-burger]");
  const nav = document.getElementById("nav");
  if (burger && nav) {
    const fermer = () => {
      nav.classList.remove("est-ouverte");
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Ouvrir le menu");
      document.body.style.overflow = "";
    };
    burger.addEventListener("click", () => {
      const ouvert = nav.classList.toggle("est-ouverte");
      burger.setAttribute("aria-expanded", String(ouvert));
      burger.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
      document.body.style.overflow = ouvert ? "hidden" : "";
    });
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", fermer));
    document.addEventListener("keydown", (e) => e.key === "Escape" && fermer());
  }

  // Film d'accueil : paysage ou portrait selon l'écran
  const accueil = document.querySelector("[data-accueil]");
  if (accueil) {
    if (mobile) accueil.poster = accueil.dataset.posterMobile;
    if (!calme) {
      accueil.src = mobile ? accueil.dataset.srcMobile : accueil.dataset.srcLarge;
      accueil.play().catch(() => {});
    }
  }

  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".apparition").forEach((el) => el.classList.add("est-visible"));
  } else {
    // Apparitions au défilement
    const vu = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("est-visible"); vu.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".apparition").forEach((el) => vu.observe(el));

  }

  // Rubrique en cours, soulignée dans le menu : la dernière section passée sous le tiers de l'écran
  const liens = [...document.querySelectorAll("[data-lien]")];
  const sections = [...document.querySelectorAll("main section[id]")];
  let attente = false;
  const majMenu = () => {
    attente = false;
    const repere = window.innerHeight * 0.35;
    let courante = null;
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= repere) courante = s.id; });
    liens.forEach((a) => a.classList.toggle("est-actif", a.getAttribute("href") === "#" + courante));
  };
  window.addEventListener("scroll", () => { if (!attente) { attente = true; setTimeout(majMenu, 60); } }, { passive: true });
  majMenu();

  // Extraits des portraits : au survol sur ordinateur, à l'écran sur téléphone
  const extraits = [...document.querySelectorAll("[data-carte]")];
  if (!calme && extraits.length) {
    if (survol) {
      extraits.forEach((v) => {
        const carte = v.closest(".carte");
        carte.addEventListener("mouseenter", () => { v.preload = "auto"; v.play().catch(() => {}); });
        carte.addEventListener("mouseleave", () => { v.pause(); });
      });
    } else if ("IntersectionObserver" in window) {
      const lecture = new IntersectionObserver((entrees) => {
        entrees.forEach((e) => {
          const v = e.target;
          if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else { v.pause(); }
        });
      }, { threshold: 0.6 });
      extraits.forEach((v) => lecture.observe(v));
    }
  }

  // Son de l'accueil : jamais automatique, il monte et descend en douceur
  const son = document.querySelector("[data-son]");
  const piste = document.querySelector("[data-son-piste]");
  if (son && piste) {
    const libelle = son.querySelector("[data-son-libelle]");
    const texteOff = libelle.textContent;
    let rampe = null;
    const glisser = (cible, duree, fin) => {
      clearInterval(rampe);
      const depart = piste.volume, t0 = Date.now();
      rampe = setInterval(() => {
        const k = Math.min(1, (Date.now() - t0) / duree);
        piste.volume = depart + (cible - depart) * (1 - Math.cos(k * Math.PI)) / 2;
        if (k >= 1) { clearInterval(rampe); if (fin) fin(); }
      }, 30);
    };
    const couper = () => {
      son.setAttribute("aria-pressed", "false");
      libelle.textContent = texteOff;
      glisser(0, 700, () => piste.pause());
    };
    son.addEventListener("click", () => {
      if (son.getAttribute("aria-pressed") === "true") return couper();
      piste.volume = 0;
      piste.play().then(() => {
        son.setAttribute("aria-pressed", "true");
        libelle.textContent = "Couper le son";
        glisser(0.7, 1400);
      }).catch(() => {});
    });
    document.addEventListener("visibilitychange", () => { if (document.hidden && !piste.paused) couper(); });
  }

  // Questions : une seule réponse ouverte à la fois
  const questions = [...document.querySelectorAll(".faq details")];
  questions.forEach((d) => d.addEventListener("toggle", () => {
    if (d.open) questions.forEach((autre) => autre !== d && (autre.open = false));
  }));

  // Jour / nuit : le choix du visiteur, sinon celui du système
  const boutonTheme = document.querySelector("[data-theme-bouton]");
  const systemeSombre = window.matchMedia("(prefers-color-scheme: dark)");
  const themeActuel = () => racine.dataset.theme || (systemeSombre.matches ? "dark" : "light");
  const majCouleurBarre = () => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = themeActuel() === "dark" ? "#0C1727" : "#F5F1E8";
    if (boutonTheme) boutonTheme.setAttribute("aria-label", themeActuel() === "dark" ? "Passer en mode jour" : "Passer en mode nuit");
  };
  majCouleurBarre();
  systemeSombre.addEventListener?.("change", majCouleurBarre);
  if (boutonTheme) boutonTheme.addEventListener("click", () => {
    const suivant = themeActuel() === "dark" ? "light" : "dark";
    racine.dataset.theme = suivant;
    try { localStorage.setItem("rt-theme", suivant); } catch (e) {}
    majCouleurBarre();
  });

  // Proposer un talent : le formulaire change selon « mon talent » ou « le talent de quelqu'un »
  document.querySelectorAll("form[data-mode]").forEach((form) => {
    const section = form.closest("section") || form;
    const choix = form.querySelector("[data-choix]");
    const curseur = choix && choix.querySelector(".choix__curseur");
    const placer = () => {
      const coche = choix && choix.querySelector("input:checked");
      if (!coche || !curseur) return;
      const etiquette = coche.nextElementSibling.getBoundingClientRect();
      const cadre = choix.getBoundingClientRect();
      const bord = choix.clientLeft || 0;
      curseur.style.width = etiquette.width + "px";
      curseur.style.transform = "translateX(" + (etiquette.left - cadre.left - bord - 4) + "px)";
    };
    const appliquer = (mode, anime) => {
      form.dataset.mode = mode;
      const cle = mode === "autre" ? "autre" : "moi";
      const changer = (el, faire) => {
        if (!anime || calme) return faire();
        el.classList.add("est-change");
        setTimeout(() => { faire(); el.classList.remove("est-change"); }, 200);
      };
      section.querySelectorAll("[data-moi]").forEach((el) => {
        const texte = el.dataset[cle];
        if (texte == null) return;
        if (el.hasAttribute("data-valeur")) { el.value = texte; return; }
        if (el.textContent !== texte) changer(el, () => (el.textContent = texte));
      });
      section.querySelectorAll("[data-moi-placeholder]").forEach((el) => {
        const texte = el.getAttribute("data-" + cle + "-placeholder");
        if (texte && el.placeholder !== texte) changer(el, () => (el.placeholder = texte));
      });
      form.querySelectorAll("[data-requis-autre]").forEach((el) => {
        el.required = mode === "autre";
        el.tabIndex = mode === "autre" ? 0 : -1;
        if (mode !== "autre") el.removeAttribute("aria-invalid");
      });
      placer();
    };
    form.querySelectorAll('input[name="qui"]').forEach((r) => r.addEventListener("change", () => appliquer(r.value === "moi" ? "moi" : "autre", true)));
    appliquer("moi", false);
    window.addEventListener("resize", placer);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(placer);
  });

  // Formulaires : envoi sans recharger la page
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

  // ===== v5 =====
  const sansAccent = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  // Mur vivant de l'accueil : les extraits jouent seulement quand le mur est à l'écran
  const murCadre = document.querySelector("[data-mur-cadre]");
  if (murCadre && !calme && "IntersectionObserver" in window) {
    const videosMur = () => [...murCadre.querySelectorAll(mobile ? ".mur__colonne:first-child video" : "video")];
    new IntersectionObserver((entrees) => {
      entrees.forEach((e) => videosMur().forEach((v) => {
        if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else { v.pause(); }
      }));
    }, { threshold: 0.15 }).observe(murCadre);
  }

  // Chiffres de l'accueil : ils montent une fois, quand on les voit
  document.querySelectorAll("[data-compte]").forEach((el) => {
    const fin = parseInt(el.dataset.compte, 10);
    if (calme || !fin || !("IntersectionObserver" in window)) return;
    el.textContent = "0";
    const obs = new IntersectionObserver((entrees) => {
      if (!entrees[0].isIntersecting) return;
      obs.disconnect();
      const t0 = performance.now(), duree = 1100;
      const pas = (t) => {
        const k = Math.min(1, (t - t0) / duree);
        el.textContent = String(Math.round(fin * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    }, { threshold: 0.6 });
    obs.observe(el);
  });

  // Filtres par discipline
  const cartes = [...document.querySelectorAll(".carte[data-talent]")];
  const filtres = [...document.querySelectorAll("[data-filtre]")];
  const vide = document.querySelector("[data-vide]");
  filtres.forEach((b) => b.addEventListener("click", () => {
    const f = b.dataset.filtre;
    filtres.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    let rang = 0;
    cartes.forEach((c) => {
      const garde = f === "tous" || c.dataset.categorie === f;
      c.classList.toggle("est-cachee", !garde);
      c.classList.remove("est-entree");
      if (garde) { c.style.setProperty("--rang", rang++); void c.offsetWidth; c.classList.add("est-entree", "est-visible"); }
    });
    if (vide) vide.hidden = rang > 0;
  }));

  // Fiche d'un talent
  const fiche = document.querySelector("[data-fiche]");
  let courant = null;
  const q = (sel) => fiche.querySelector(sel);
  const visibles = () => cartes.filter((c) => !c.classList.contains("est-cachee"));
  const remplir = (carte) => {
    courant = carte;
    const nom = carte.querySelector(".carte__nom").textContent;
    q("[data-fiche-nom]").textContent = nom;
    q("[data-fiche-discipline]").textContent = carte.querySelector(".carte__discipline").textContent;
    q("[data-fiche-citation]").textContent = carte.querySelector(".carte__citation").textContent;
    q("[data-fiche-resume]").textContent = carte.querySelector(".carte__resume").textContent;
    q("[data-fiche-films]").innerHTML = carte.querySelector(".carte__films").innerHTML;
    const v = q("[data-fiche-video]"), source = carte.querySelector("source").getAttribute("src");
    v.poster = carte.querySelector("video").getAttribute("poster");
    if (v.getAttribute("src") !== source) v.src = source;
    if (!calme) v.play().catch(() => {});
    const liste = visibles(), i = liste.indexOf(carte);
    q("[data-fiche-position]").textContent = (i + 1) + " / " + liste.length;
    try { history.replaceState(null, "", "#talent-" + carte.dataset.talent); } catch (e) {}
  };
  const ouvrir = (id) => {
    const carte = cartes.find((c) => c.dataset.talent === id);
    if (!carte || !fiche) return;
    remplir(carte);
    if (!fiche.open) fiche.showModal();
  };
  const voisin = (d) => {
    const liste = visibles(), i = liste.indexOf(courant);
    const suivant = liste[(i + d + liste.length) % liste.length];
    if (!suivant || calme) return suivant && remplir(suivant);
    fiche.classList.add("est-change");
    setTimeout(() => { remplir(suivant); fiche.classList.remove("est-change"); }, 180);
  };
  if (fiche) {
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ouvrir]");
      if (b) { e.preventDefault(); ouvrir(b.dataset.ouvrir); }
    });
    q("[data-fiche-fermer]").addEventListener("click", () => fiche.close());
    q("[data-fiche-precedent]").addEventListener("click", () => voisin(-1));
    q("[data-fiche-suivant]").addEventListener("click", () => voisin(1));
    fiche.addEventListener("click", (e) => { if (e.target === fiche) fiche.close(); });
    fiche.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") voisin(1);
      if (e.key === "ArrowLeft") voisin(-1);
    });
    fiche.addEventListener("close", () => {
      q("[data-fiche-video]").pause();
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    });
    const depart = location.hash.match(/^#talent-([a-z-]+)$/);
    if (depart) ouvrir(depart[1]);
  }

  // Recherche ⌘K
  const palette = document.querySelector("[data-palette]");
  if (palette) {
    const champ = palette.querySelector("[data-palette-champ]");
    const items = [...palette.querySelectorAll("[data-palette-liste] li")];
    const videP = palette.querySelector("[data-palette-vide]");
    const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    document.querySelectorAll("[data-touche]").forEach((k) => (k.textContent = mac ? "⌘K" : "Ctrl K"));
    let choisi = 0;
    const montres = () => items.filter((li) => !li.hidden);
    const marquer = (i) => {
      const m = montres();
      choisi = Math.max(0, Math.min(i, m.length - 1));
      items.forEach((li) => li.classList.remove("est-choisi"));
      if (m[choisi]) { m[choisi].classList.add("est-choisi"); m[choisi].scrollIntoView({ block: "nearest" }); champ.setAttribute("aria-activedescendant", m[choisi].id); }
    };
    const filtrer = () => {
      const mots = sansAccent(champ.value.trim()).split(/\s+/).filter(Boolean);
      items.forEach((li) => { const t = sansAccent(li.dataset.mots + " " + li.textContent); li.hidden = !mots.every((m) => t.includes(m)); });
      videP.hidden = montres().length > 0;
      marquer(0);
    };
    const aller = (li) => {
      if (!li) return;
      palette.close();
      const c = li.dataset.cible;
      if (c.startsWith("talent:")) ouvrir(c.slice(7));
      else document.querySelector(c)?.scrollIntoView({ behavior: calme ? "auto" : "smooth" });
    };
    const montrer = () => { if (fiche && fiche.open) fiche.close(); champ.value = ""; filtrer(); palette.showModal(); champ.focus(); };
    document.querySelectorAll("[data-palette-ouvrir]").forEach((b) => b.addEventListener("click", montrer));
    document.addEventListener("keydown", (e) => {
      const tape = /input|textarea|select/i.test(document.activeElement?.tagName || "");
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); palette.open ? palette.close() : montrer(); }
      else if (e.key === "/" && !tape && !palette.open) { e.preventDefault(); montrer(); }
    });
    champ.addEventListener("input", filtrer);
    champ.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); marquer(choisi + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); marquer(choisi - 1); }
      else if (e.key === "Enter") { e.preventDefault(); aller(montres()[choisi]); }
    });
    items.forEach((li) => {
      li.addEventListener("click", () => aller(li));
      li.addEventListener("mousemove", () => { const i = montres().indexOf(li); if (i !== choisi) marquer(i); });
    });
    palette.addEventListener("click", (e) => { if (e.target === palette) palette.close(); });
    palette.querySelector("[data-palette-lien]")?.addEventListener("click", () => palette.close());
  }
})();
