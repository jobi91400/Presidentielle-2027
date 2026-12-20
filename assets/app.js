(function () {
  "use strict";

  const app = document.getElementById("app");
  const state = { view: "theme", theme: "travail", candidat: null, compare: [], q: "", tri: "alpha" };
  let DATA = null;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const fmtDate = (d) => {
    if (!d) return "";
    const parts = d.split("-").map(Number);
    const opts = parts.length === 3 ? { day: "numeric", month: "long", year: "numeric" } : { month: "long", year: "numeric" };
    return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1).toLocaleDateString("fr-FR", opts);
  };
  const STATUTS = { complet: "Programme publié", premieres: "Premières propositions", aucun: "Pas encore de programme" };

  function highlight(text) {
    const safe = esc(text);
    if (!state.q) return safe;
    const q = norm(state.q);
    const n = norm(text);
    const i = n.indexOf(q);
    if (i < 0) return safe;
    // positions match because NFD stripping keeps one char per base letter for French text
    return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + state.q.length)) + "</mark>" + esc(text.slice(i + state.q.length));
  }
  const matches = (text) => !state.q || norm(text).includes(norm(state.q));

  function sorted() {
    const list = DATA.candidats.slice();
    if (state.tri === "sondage") list.sort((a, b) => (b.sondage ?? -1) - (a.sondage ?? -1) || a.nom.localeCompare(b.nom, "fr"));
    else list.sort((a, b) => a.nom.split(" ").slice(-1)[0].localeCompare(b.nom.split(" ").slice(-1)[0], "fr"));
    return list;
  }

  function badges(c) {
    const b = [`<span class="badge ${c.statut}">${STATUTS[c.statut] || c.statut}</span>`, `<span class="badge">${esc(c.famille)}</span>`];
    if (c.sondage != null) b.push(`<span class="badge">${c.sondage} % (sondage)</span>`);
    return `<div class="badges">${b.join("")}</div>`;
  }

  function measureList(items, emptyText) {
    const shown = items.filter(matches);
    if (!items.length) return `<p class="none">${emptyText || "Pas de proposition trouvée sur ce thème."}</p>`;
    if (!shown.length) return `<p class="none">Aucune mesure ne correspond à la recherche.</p>`;
    return `<ul>${shown.map((m) => `<li>${highlight(m)}</li>`).join("")}</ul>`;
  }

  function themeTabs() {
    return `<div class="tabs" role="group" aria-label="Thèmes">${DATA.themes
      .map((t) => `<button class="chip" data-theme="${t.id}" aria-pressed="${t.id === state.theme}">${esc(t.nom)}</button>`)
      .join("")}</div>`;
  }

  function renderTheme() {
    const theme = DATA.themes.find((t) => t.id === state.theme);
    let list = sorted();
    if (state.q) list = list.filter((c) => (c.mesures[state.theme] || []).some(matches));
    const cards = list
      .map((c) => `<article class="card">
          <h3><button data-open="${c.id}">${esc(c.nom)}</button></h3>
          <div class="who">${esc(c.parti)}</div>
          ${badges(c)}
          ${measureList(c.mesures[state.theme] || [])}
        </article>`)
      .join("");
    app.innerHTML = themeTabs() +
      `<h2 class="visually-hidden">${esc(theme.nom)}</h2>` +
      (cards ? `<div class="grid">${cards}</div>` : `<p class="empty">Aucun candidat ne propose de mesure correspondant à « ${esc(state.q)} » sur ce thème.</p>`);
  }

  function renderCandidat() {
    const list = sorted();
    if (!state.candidat) state.candidat = list[0].id;
    const c = DATA.candidats.find((x) => x.id === state.candidat) || list[0];
    const picker = `<div class="tabs" role="group" aria-label="Candidats">${list
      .map((x) => `<button class="chip" data-candidat="${x.id}" aria-pressed="${x.id === c.id}">${esc(x.nom)}</button>`)
      .join("")}</div>`;
    const sections = DATA.themes
      .map((t) => `<section><h3>${esc(t.nom)}</h3>${measureList(c.mesures[t.id] || [])}</section>`)
      .join("");
    const sources = c.sources
      .map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.libelle)}</a>${s.date ? `, ${fmtDate(s.date)}` : ""}</li>`)
      .join("");
    app.innerHTML = picker + `<article class="fiche">
        <h2>${esc(c.nom)}</h2>
        <div class="who">${esc(c.parti)}${c.declaration ? ` · candidature annoncée en ${fmtDate(c.declaration)}` : ""}</div>
        <div style="margin-top:8px">${badges(c)}</div>
        <p class="statut">${esc(c.statutNote)}</p>
        ${sections}
        <section class="sources"><h3>Sources</h3><ul>${sources}
          <li><a href="${esc(c.siteOfficiel)}" target="_blank" rel="noopener">Site officiel</a></li>
          <li><a href="${esc(c.fiche)}" target="_blank" rel="noopener">Toutes les propositions recensées (trouvetoncandidat.fr)</a></li>
        </ul></section>
      </article>`;
  }

  function renderComparer() {
    const list = sorted();
    if (!state.compare.length) state.compare = list.slice(0, 3).map((c) => c.id);
    const picker = `<p class="hint">Choisissez jusqu'à 4 candidats à mettre côte à côte.</p><div class="tabs" role="group" aria-label="Candidats à comparer">${list
      .map((x) => `<button class="chip" data-compare="${x.id}" aria-pressed="${state.compare.includes(x.id)}">${esc(x.nom)}</button>`)
      .join("")}</div>`;
    const chosen = state.compare.map((id) => DATA.candidats.find((c) => c.id === id)).filter(Boolean);
    const head = `<tr><th scope="col">Thème</th>${chosen.map((c) => `<th scope="col">${esc(c.nom)}<div class="who">${esc(c.parti)}</div></th>`).join("")}</tr>`;
    const rows = DATA.themes
      .map((t) => `<tr><th scope="row">${esc(t.nom)}</th>${chosen.map((c) => `<td>${measureList(c.mesures[t.id] || [])}</td>`).join("")}</tr>`)
      .join("");
    app.innerHTML = picker + (chosen.length
      ? `<div class="compare-wrap"><table class="compare"><thead>${head}</thead><tbody>${rows}</tbody></table></div>`
      : `<p class="empty">Sélectionnez au moins un candidat.</p>`);
  }

  const fmtMd = (n) => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n).toLocaleString("fr-FR", { maximumFractionDigits: 1 });
  const ECO_COLS = [
    ["depenses", "Dépenses nouvelles"],
    ["baissesImpots", "Baisses d'impôts"],
    ["recettes", "Recettes nouvelles"],
    ["economies", "Économies"],
  ];

  function ecoChart(list) {
    const rows = list.filter((c) => c.economie && c.economie.evaluation);
    const max = Math.max(...rows.flatMap((c) => [c.economie.evaluation.cout, c.economie.evaluation.financement]));
    const pct = (v) => (v / max) * 100;
    const ev = DATA.economie.evaluation;
    const body = rows.map((c) => {
      const e = c.economie.evaluation;
      return `<div class="eco-row">
        <div class="eco-name">${esc(c.nom)}</div>
        <div class="eco-bars">
          <div class="eco-half left"><div class="bar cout" style="width:${pct(e.cout)}%" title="${esc(c.nom)} : ${fmtMd(e.cout).replace("+", "")} Md€/an de dépenses nouvelles et baisses d'impôts"></div><span class="val">${e.cout.toLocaleString("fr-FR")}</span></div>
          <div class="eco-half right"><div class="bar fin" style="width:${pct(e.financement)}%" title="${esc(c.nom)} : ${e.financement.toLocaleString("fr-FR")} Md€/an d'économies et de recettes nouvelles"></div><span class="val">${e.financement.toLocaleString("fr-FR")}</span></div>
        </div>
        <div class="eco-net"><strong>${fmtMd(e.solde)}</strong><span>déficit 2032 : ${e.deficit2032.toLocaleString("fr-FR")} %</span></div>
      </div>`;
    }).join("");
    return `<figure class="eco-chart">
      <figcaption>
        <strong>Effet sur le budget de l'État, en milliards d'euros par an</strong>
        <div class="legend"><span><i class="sw cout"></i>Dépenses nouvelles + baisses d'impôts</span><span><i class="sw fin"></i>Économies + recettes nouvelles</span><span>Solde : positif = déficit réduit</span></div>
      </figcaption>
      <div class="eco-head"><span></span><span class="l">coûte</span><span class="r">rapporte</span><span>solde</span></div>
      ${body}
      <p class="hint">Sans nouvelle mesure, le déficit serait de ${ev.reference.deficit2032.toLocaleString("fr-FR")} % du PIB en 2032 et la dette de ${ev.reference.dette2032.toLocaleString("fr-FR")} % (scénario de référence). Évaluation <a href="${esc(ev.url)}" target="_blank" rel="noopener">${esc(ev.nom)}</a>, ${fmtDate(ev.date)}. ${esc(ev.note)}</p>
    </figure>`;
  }

  function renderEconomie() {
    const list = sorted();
    const cards = list.map((c) => {
      const e = c.economie;
      if (!e) return "";
      const cols = ECO_COLS.map(([k, label]) => `<div><h4>${label}</h4>${measureList(e[k] || [], "Rien d'annoncé")}</div>`).join("");
      const ev = e.evaluation
        ? `<p class="eco-eval">Évaluation indépendante : coûte ${e.evaluation.cout.toLocaleString("fr-FR")} Md€/an, rapporte ${e.evaluation.financement.toLocaleString("fr-FR")} Md€/an, solde <strong>${fmtMd(e.evaluation.solde)} Md€/an</strong>, déficit ${e.evaluation.deficit2032.toLocaleString("fr-FR")} % et dette ${e.evaluation.dette2032.toLocaleString("fr-FR")} % du PIB en 2032. ${e.evaluation.note ? esc(e.evaluation.note) + " " : ""}<a href="${esc(e.evaluation.url)}" target="_blank" rel="noopener">Détail</a></p>`
        : `<p class="eco-eval">Pas d'évaluation indépendante disponible : seuls les montants annoncés par le candidat sont présentés.</p>`;
      return `<article class="card eco-card">
        <h3><button data-open="${c.id}">${esc(c.nom)}</button></h3>
        <div class="who">${esc(c.parti)}</div>
        <p class="eco-annonce">${highlight(e.annonce)}${e.annonceSource ? ` <a href="${esc(e.annonceSource)}" target="_blank" rel="noopener">Source</a>` : ""}</p>
        <div class="eco-cols">${cols}</div>
        ${ev}
      </article>`;
    }).join("");
    app.innerHTML = `<p class="lede eco-intro">Ce que chaque programme coûte et comment il serait financé. Les montants annoncés par les candidats sont souvent incomplets : l'évaluation indépendante applique les mêmes règles à tous, mais elle ne couvre que 8 candidats.</p>` +
      ecoChart(list) + `<div class="eco-list">${cards}</div>`;
  }

  function renderEquipes() {
    const list = sorted();
    const annonces = list.filter((c) => c.equipe && c.equipe.pmStatut === "annonce").length;
    const cards = list.map((c) => {
      const e = c.equipe;
      if (!e) return "";
      const pm = e.pmStatut === "annonce"
        ? `<p class="pm"><span class="badge complet">Premier ministre annoncé</span> <strong>${esc(e.pm)}</strong></p>`
        : `<p class="pm"><span class="badge">Premier ministre</span> <span class="none">non annoncé</span></p>`;
      const equipe = e.equipe.length ? `<h4>Équipe de campagne</h4>${measureList(e.equipe)}` : "";
      const sources = e.sources.length
        ? `<ul class="sources">${e.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.libelle)}</a>${s.date ? `, ${fmtDate(s.date)}` : ""}</li>`).join("")}</ul>`
        : "";
      return `<article class="card">
        <h3><button data-open="${c.id}">${esc(c.nom)}</button></h3>
        <div class="who">${esc(c.parti)}</div>
        ${pm}
        <p>${highlight(e.pmDetail)}</p>
        <h4>Gouvernement</h4><p>${highlight(e.gouvernement)}</p>
        ${equipe}
        ${sources}
      </article>`;
    }).join("");
    app.innerHTML = `<p class="lede eco-intro">Aucun candidat n'a encore dévoilé de gouvernement. À ce jour, ${annonces === 1 ? "un seul a annoncé" : annonces + " ont annoncé"} son Premier ministre. Cette page rassemble ce qui a été dit sur Matignon et sur la forme du futur gouvernement, ainsi que les principaux membres des équipes de campagne. Les noms avancés par la presse sans annonce du candidat sont signalés comme tels.</p><div class="grid">${cards}</div>`;
  }

  function render() {
    document.querySelectorAll(".segmented button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.view === state.view)));
    ({ theme: renderTheme, candidat: renderCandidat, comparer: renderComparer, economie: renderEconomie, equipes: renderEquipes })[state.view]();
    writeHash();
  }

  function writeHash() {
    const p = new URLSearchParams();
    p.set("vue", state.view);
    if (state.view === "theme") p.set("theme", state.theme);
    if (state.view === "candidat" && state.candidat) p.set("c", state.candidat);
    if (state.view === "comparer") p.set("c", state.compare.join(","));
    history.replaceState(null, "", "#" + p.toString());
  }
  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    if (["theme", "candidat", "comparer", "economie", "equipes"].includes(p.get("vue"))) state.view = p.get("vue");
    if (p.get("theme") && DATA.themes.some((t) => t.id === p.get("theme"))) state.theme = p.get("theme");
    const c = p.get("c");
    if (c && state.view === "candidat") state.candidat = c;
    if (c && state.view === "comparer") state.compare = c.split(",").filter((id) => DATA.candidats.some((x) => x.id === id)).slice(0, 4);
  }

  document.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.view) { state.view = t.dataset.view; render(); }
    else if (t.dataset.theme) { state.theme = t.dataset.theme; render(); }
    else if (t.dataset.candidat) { state.candidat = t.dataset.candidat; render(); }
    else if (t.dataset.open) { state.view = "candidat"; state.candidat = t.dataset.open; render(); window.scrollTo({ top: 0 }); }
    else if (t.dataset.compare) {
      const id = t.dataset.compare;
      if (state.compare.includes(id)) state.compare = state.compare.filter((x) => x !== id);
      else if (state.compare.length < 4) state.compare.push(id);
      else { state.compare.shift(); state.compare.push(id); }
      render();
    }
  });
  document.getElementById("recherche").addEventListener("input", (e) => { state.q = e.target.value.trim(); render(); });
  document.getElementById("tri").addEventListener("change", (e) => { state.tri = e.target.value; render(); });

  fetch("version.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : null))
    .then((v) => {
      if (!v || !v.version) return;
      const extra = [v.commit, v.date ? fmtDate(v.date) : ""].filter(Boolean).join(", ");
      document.getElementById("version").textContent = `Version ${v.version}${extra ? ` (${extra})` : ""}`;
    })
    .catch(() => {});

  fetch("data/candidats.json", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      DATA = data;
      document.getElementById("meta").innerHTML =
        `Mis à jour le ${fmtDate(data.miseAJour)} · Repère sondage : <a href="${esc(data.sondage.url)}" target="_blank" rel="noopener">${esc(data.sondage.libelle)}</a>`;
      readHash();
      render();
    })
    .catch(() => {
      app.innerHTML = `<p class="empty">Impossible de charger les données. Si vous ouvrez le fichier directement depuis votre ordinateur, lancez plutôt un petit serveur local (voir le README).</p>`;
    });
})();
