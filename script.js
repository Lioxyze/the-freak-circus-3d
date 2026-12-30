const troupe = [
  ["pierrot", "Pierrot", "Le clown en rouge et noir. Très poli, très tendre, et bien trop attaché à vous."],
  ["arlequin", "Arlequin", "Le farceur en vert. Il raconte l’histoire des monstres et adore provoquer Pierrot."],
  ["jester", "Jester", "Maître de la scène violette. Sous les rideaux, ses contes font froid dans le dos."],
  ["docteur", "Le Docteur", "Une cape, deux yeux clairs et un atelier rempli de poupées."],
  ["poinconneur", "Le Poinçonneur", "Il contrôle les billets et garde la tente des miroirs."],
];
document.querySelector("#liste").innerHTML = troupe.map(([image, nom, texte]) =>
  `<li><img src="img/${image}.jpg" alt="${nom} en 3D" loading="lazy"><div><h3>${nom}</h3><p>${texte}</p></div></li>`).join("");

const rideau = document.querySelector("#rideau");
const curseur = document.querySelector("#curseur");
curseur.addEventListener("input", () => rideau.style.setProperty("--x", `${curseur.value}%`));

const lieux = { circo: "Le cirque", cafe: "Le café" };
for (const bouton of document.querySelectorAll("[data-lieu]")) {
  bouton.addEventListener("click", () => {
    const lieu = bouton.dataset.lieu;
    for (const autre of document.querySelectorAll("[data-lieu]")) autre.setAttribute("aria-pressed", String(autre === bouton));
    const avant = document.querySelector("#avant");
    const apres = document.querySelector("#apres");
    avant.src = `img/${lieu}-2d.jpg`;
    avant.alt = `${lieux[lieu]} dessiné du jeu original`;
    apres.src = `img/${lieu}-3d.jpg`;
    apres.alt = `${lieux[lieu]} en 3D`;
  });
}
