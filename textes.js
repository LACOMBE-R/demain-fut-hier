/* Descriptions : [titre, phrase]. Elles disent ce qui s'est passé, jamais quoi conseiller. */
window.TEXTES = {
  lieu: ['La forêt', 'La rivière', 'La plaine', 'La côte', 'La colline'],
  sol: { tempéré: 'Terre rouge et ferme.', aride: 'Sable ocre et vent sec.', polaire: 'Sol gelé une partie de l’année.', marécage: 'Terre humide et sombre.' },
  mer: ['La mer', 'De l’eau salée jusqu’à l’horizon.'],
  relief: { terrasse: ['Colline', 'Une pente douce, tenue par ses racines.'], mesa: ['Plateau', 'La roche affleure, usée par le vent.'], pic: ['Montagne', 'Trop raide et trop froide pour y vivre.'], butte: ['Butte', 'Un renflement de terre au-dessus des eaux.'] },
  // zone de la catastrophe
  zone: {
    inondation: f => ['Terres noyées', f > 1 ? 'L’eau est montée plus haut que les murs. Elle recouvre tout.' : 'L’eau est montée d’un mètre à peine. Elle n’est jamais repartie.'],
    incendie: () => ['Cendres', 'Le feu est passé partout en quelques heures.'],
    froid: f => ['Neige épaisse', f > 1 ? 'Le vent glacé n’a rien épargné, même à l’abri des arbres.' : 'Le vent glacé a soufflé plusieurs hivers de suite. Le sol n’a jamais dégelé.'],
    glissement: () => ['Coulée de boue', 'Les arbres ne retenaient plus la terre. Elle a glissé d’un coup sur le village.'],
    secheresse: () => ['Terre craquelée', 'La rivière ne coule plus. Ils ont puisé plus vite qu’elle ne se remplissait.'],
    famine: l => ['Terre épuisée', ['Ils ont tout pris dans la forêt. Il ne restait rien à manger.', 'La rivière ne donnait plus rien.', 'Récolte après récolte, le sol n’a plus rien donné.', 'Ils ont pêché jusqu’au dernier poisson.', 'Ils ont cueilli jusqu’à la dernière baie.'][l]] },
  maison: {
    inondation: ['Maison noyée', 'Des meubles ont été hissés sur le toit. L’eau a continué de monter.'],
    incendie: ['Maison brûlée', 'Le toit s’est effondré. Seuls les murs noircis tiennent debout.'],
    froid: ['Maison ensevelie', 'Le foyer est froid. Ils ont brûlé jusqu’aux chaises.'],
    glissement: ['Maison emportée', 'La boue est entrée par derrière et a poussé les murs.'],
    secheresse: ['Maison intacte', 'Des jarres vides sont alignées devant la porte.'],
    famine: ['Maison intacte', 'Rien n’est cassé. La table est mise, les assiettes sont vides.'],
    vivant: ['Maison habitée', 'Une lampe est allumée.'] },
  ruine: (n, d, c, l) => ['Ruine ancienne', `Génération ${n}, ${d} ans. ${{ inondation: 'Une ligne de sel marque les murs : l’eau.', incendie: 'Les pierres sont noires de suie : le feu.', froid: 'Le sol est encore gelé dessous : le froid.', glissement: 'Les fondations sont pleines de boue séchée.', secheresse: 'Le puits est vide : la soif.', famine: 'Le grenier est vide : la faim.' }[c]}`],
  grenier: ['Grenier vide', 'Balayé jusqu’au dernier grain.'], jarres: ['Puits à sec', 'La corde est rallongée quatre fois. Le seau est sec.'],
  barque: ['Barque échouée', 'Attachée à une cheminée. Ils ont attendu dessus.'], barqueSeche: ['Barque au fond du lit', 'Elle flottait ici. L’eau est partie sous elle.'],
  souches: ['Souches', 'Coupées à la hache, l’une après l’autre.'], coupe: ['Colline éventrée', 'La pente s’est ouverte. Plus aucune racine dans la terre.'], chauffage: ['Tas de bois brûlé', 'Tout ce qui pouvait brûler l’a été pour se chauffer.'],
  tronc: ['Tronc calciné', 'Encore debout, mort sur pied.'],
  sentier: l => ['Sentier usé', `Ils marchaient chaque jour jusqu’à ${['la forêt', 'la rivière', 'la plaine', 'la côte', 'la colline'][l]} pour se nourrir.`],
  // ressource selon la repousse : 0 fragile, 1 repart si on l'aide, 2 inépuisable
  res: [
    [['Arbres clairsemés', 'De vieux troncs. Presque aucune jeune pousse.'], ['Arbres et jeunes pousses', 'La forêt repousse, mais lentement.'], ['Forêt dense', 'Pour un arbre tombé, trois repoussent.']],
    [['Roseaux rares', 'Un filet d’eau, bas en toute saison.'], ['Roseaux', 'La rivière se remplit, mais lentement.'], ['Roseaux serrés', 'Une source vive. Le niveau ne baisse jamais.']],
    [['Blé maigre', 'La terre est pâle, les épis sont vides.'], ['Blé clairsemé', 'La terre est bonne, mais elle met du temps à se refaire.'], ['Blé dense', 'Terre noire et profonde. Il se ressème tout seul.']],
    [['Séchoirs à poisson', 'Quelques petits poissons. Pas un seul adulte.'], ['Séchoirs à poisson', 'Des poissons de taille moyenne. Les bancs se refont, mais lentement.'], ['Séchoirs pleins', 'Les bancs sont si denses que l’eau en est sombre.']],
    [['Buissons rares', 'Peu de baies, sur du bois sec.'], ['Buissons', 'Les baies reviennent, mais lentement.'], ['Buissons chargés', 'Les baies tombent au sol sans être cueillies.']]],
  vide: [['Souches', 'La forêt a été rasée. Plus rien ne tient la terre.'], ['Roseaux secs', 'L’eau n’est pas revenue.'], ['Sillons vides', 'Semés, resemés, puis abandonnés.'], ['Séchoirs vides', 'Les filets pendent. Plus rien à y mettre.'], ['Buissons nus', 'Cueillis jusqu’à la dernière branche.']],
  // signes naturels des lieux où ils ne vivaient pas
  signe: {
    inondation: f => ['Marque de crue', f > 1 ? 'La ligne de sel est plus haute qu’un toit.' : 'La ligne de sel arrive au genou.'],
    incendie: () => ['Tronc foudroyé', 'La foudre frappe souvent ici. L’herbe autour a déjà brûlé.'],
    froid: f => ['Congère', f > 1 ? 'La neige ne fond jamais. Le vent couche même les grands arbres.' : 'Une neige tardive, revenue chaque année.'],
    sur: ['Très vieil arbre', 'Des siècles de croissance, aucune cicatrice.'] },
  borne: l => ['Bornes', 'Posées comme conseillé. Ils n’ont pris ici que ce qui repousse.']
};
