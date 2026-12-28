/* Six robots articulés en 3D : un six axes générique, un six axes, un quatre axes, un cobot UR et les
   deux ABB du laboratoire, IRB 140 et IRB 6620, chacun d'après une image,
   sauf le générique, qui ne copie aucune machine. La bride du quatre axes reste horizontale.
   Repère : X vers l'avant, Y à gauche du robot, Z vers le haut. Cotes en mm.
   Longueurs entre axes du six axes : KR 500 R2830 (500 / 1045 / 1300 / -55 / 1025 / 290).
   Formes volontairement simplifiées, aux proportions de l'image.

   var robot = creerSixAxes(THREE);
   scene.add(robot.racine);
   robot.regler([0, -90, 90, 0, 0, 0]);      // angles en degrés, convention KUKA
   creerQuatreAxes(THREE) s'emploie de même, avec quatre angles, et creerCobot(THREE)
   avec six angles en convention UR (bras tendu à l'horizontale : tout à zéro).
   Longueurs du cobot : celles de l'UR10e (612,7 et 571,6 mm).
   creerGenerique(THREE) : le six axes des diapositives de programmation ; épaule
   sur l'axe 1, bras et avant-bras égaux (600 mm), angles en convention ABB.
   creerIRB140(THREE), creerIRB6620(THREE) : angles en convention ABB, longueurs
   des fiches techniques. */
(function () {
  "use strict";

  var SIX = [
    {nom: "A1", role: "rotation de la base",       min: -185, max: 185, repos: 0,   couleur: 0x1F5FA8},
    {nom: "A2", role: "inclinaison du bras",       min: -130, max: 20,  repos: -90, couleur: 0xC2570C},
    {nom: "A3", role: "flexion du coude",          min: -94,  max: 150, repos: 90,  couleur: 0x1F7A44},
    {nom: "A4", role: "rotation de l'avant-bras",  min: -350, max: 350, repos: 0,   couleur: 0x7040B8},
    {nom: "A5", role: "flexion du poignet",        min: -118, max: 118, repos: 0,   couleur: 0xC02A24},
    {nom: "A6", role: "rotation de la bride",      min: -350, max: 350, repos: 0,   couleur: 0x0D7F88}
  ];

  // zero : l'angle pour lequel les formes sont dessinées, s'il n'est pas celui de repos
  var QUATRE = [
    {nom: "A1", role: "rotation de la base",  min: -185, max: 185, repos: 0,   couleur: 0x1F5FA8},
    {nom: "A2", role: "inclinaison du bras",  min: -130, max: 20,  repos: -83, couleur: 0xC2570C, zero: -90},
    {nom: "A3", role: "flexion du coude",     min: 0,    max: 150, repos: 100, couleur: 0x1F7A44, zero: 90},
    {nom: "A4", role: "rotation de la bride", min: -350, max: 350, repos: 0,   couleur: 0x7040B8}
  ];

  var COBOT = [
    {nom: "A1", role: "rotation de la base",  min: -360, max: 360, repos: 0,      couleur: 0x1F5FA8},
    {nom: "A2", role: "épaule",               min: -360, max: 360, repos: -84.3,  couleur: 0xC2570C, zero: -90},
    {nom: "A3", role: "coude",                min: -160, max: 160, repos: -125.7, couleur: 0x1F7A44, zero: -90},
    {nom: "A4", role: "poignet 1",            min: -360, max: 360, repos: -60,    couleur: 0x7040B8, zero: -90},
    {nom: "A5", role: "poignet 2",            min: -360, max: 360, repos: 90,     couleur: 0xC02A24},
    {nom: "A6", role: "poignet 3, la bride",  min: -360, max: 360, repos: 0,      couleur: 0x0D7F88}
  ];

  function abbAxes(b, repos) {
    return [["rotation de la base", 0x1F5FA8], ["inclinaison du bras", 0xC2570C], ["flexion du coude", 0x1F7A44],
            ["rotation de l'avant-bras", 0x7040B8], ["flexion du poignet", 0xC02A24], ["rotation de la bride", 0x0D7F88]]
      .map(function (a, i) {
        return {nom: "A" + (i + 1), role: a[0], min: b[i][0], max: b[i][1], repos: repos[i], couleur: a[1], zero: 0};
      });
  }
  var IRB140 = abbAxes([[-180, 180], [-90, 110], [-230, 50], [-200, 200], [-115, 115], [-400, 400]], [0, 0, 0, 0, 90, 0]);
  var IRB6620 = abbAxes([[-170, 170], [-65, 140], [-180, 70], [-300, 300], [-130, 130], [-300, 300]], [0, 0, 0, 0, 45, 0]);

  // le six axes générique : aucune machine en particulier, bras et avant-bras égaux
  var GENERIQUE = abbAxes([[-180, 180], [-110, 130], [-200, 70], [-180, 180], [-120, 120], [-360, 360]], [0, 0, 0, 0, 60, 0]);

  function creerSixAxes(THREE) { return creer(THREE, SIX); }
  function creerQuatreAxes(THREE) { return creer(THREE, QUATRE); }
  function creerCobot(THREE) { return creer(THREE, COBOT); }
  function creerGenerique(THREE) { return creer(THREE, GENERIQUE); }
  function creerIRB140(THREE) { return creer(THREE, IRB140); }
  function creerIRB6620(THREE) { return creer(THREE, IRB6620); }

  function creer(THREE, AXES) {
    var six = AXES === SIX, cobot = AXES === COBOT, quatre = AXES === QUATRE,
        irb140 = AXES === IRB140, irb6620 = AXES === IRB6620, gen = AXES === GENERIQUE, abb = irb140 || irb6620 || gen;
    // teintes communes
    function teinte(c) {
      return new THREE.MeshPhongMaterial({color: c, specular: 0x222222, shininess: 20, side: THREE.DoubleSide});
    }
    var clair = teinte(0xd6dade), acier = teinte(0xa3b0b7), sombre = teinte(0x39414d),
        bleu = teinte(0x274a75), cape = teinte(0xC2570C);

    /* ---------- outils de géométrie ---------- */

    // Normales lissées, sauf aux arêtes plus vives que l'angle donné.
    function lisser(geo, degres) {
      var g = geo.index ? geo.toNonIndexed() : geo;
      var p = g.attributes.position, n = p.count, seuil = Math.cos((degres || 32) * Math.PI / 180);
      var a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
      var faces = [], table = {}, cles = [];
      for (var i = 0; i < n; i += 3) {
        a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
        faces.push(b.clone().sub(a).cross(c.clone().sub(a)));
        for (var k = 0; k < 3; k++) {
          var cle = [p.getX(i + k), p.getY(i + k), p.getZ(i + k)].map(function (v) { return Math.round(v * 5); }).join();
          cles.push(cle);
          (table[cle] = table[cle] || []).push(i / 3);
        }
      }
      var unit = faces.map(function (f) { return f.clone().normalize(); });
      var out = new Float32Array(n * 3), s = new THREE.Vector3();
      for (var j = 0; j < n; j++) {
        var f = Math.floor(j / 3);
        s.set(0, 0, 0);
        table[cles[j]].forEach(function (q) { if (unit[q].dot(unit[f]) > seuil) s.add(faces[q]); });
        s.normalize().toArray(out, j * 3);
      }
      g.setAttribute("normal", new THREE.BufferAttribute(out, 3));
      return g;
    }

    function piece(parent, geo, mat, angle) {
      var m = new THREE.Mesh(lisser(geo, angle), mat);
      parent.add(m);
      return m;
    }

    // Révolution d'un profil [[rayon, cote], ...] autour de X, Y ou Z.
    function revolution(axe, profil, seg) {
      var g = new THREE.LatheGeometry(profil.map(function (q) { return new THREE.Vector2(Math.max(q[0], 0.01), q[1]); }), seg || 64);
      if (axe === "z") g.rotateX(Math.PI / 2);
      if (axe === "x") g.rotateZ(-Math.PI / 2);
      return g;
    }

    // Contour [[x, z], ...] ou Shape, extrudé entre deux plans y, arêtes adoucies.
    function plaque(forme, y0, y1, ch) {
      if (Array.isArray(forme)) forme = new THREE.Shape(forme.map(function (q) { return new THREE.Vector2(q[0], q[1]); }));
      ch = ch || 0;
      var g = new THREE.ExtrudeGeometry(forme, {depth: y1 - y0 - 2 * ch, bevelEnabled: ch > 0, bevelSize: ch,
        bevelThickness: ch, bevelOffset: -ch, bevelSegments: 3, curveSegments: 40});
      g.rotateX(Math.PI / 2);
      g.translate(0, y1 - ch, 0);
      return g;
    }

    function boite(x0, x1, y0, y1, z0, z1, ch) {
      return plaque([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, ch === undefined ? 10 : ch);
    }

    // Peau tendue entre des sections : {x, l, h, n, y, z}, demi-largeur, demi-hauteur,
    // n = 2 pour une ellipse et plus pour un rectangle arrondi.
    function peau(sections, seg) {
      seg = seg || 72;
      var pos = [], idx = [];
      sections.forEach(function (s) {
        for (var i = 0; i < seg; i++) {
          var t = i / seg * 2 * Math.PI, e = 2 / (s.n || 2), c = Math.cos(t), d = Math.sin(t);
          pos.push(s.x, (s.y || 0) + s.l * Math.sign(c) * Math.pow(Math.abs(c), e),
                        (s.z || 0) + s.h * Math.sign(d) * Math.pow(Math.abs(d), e));
        }
      });
      for (var k = 0; k < sections.length - 1; k++) for (var i = 0; i < seg; i++) {
        var a = k * seg + i, b = k * seg + (i + 1) % seg;
        idx.push(a, b, a + seg, b, b + seg, a + seg);
      }
      [0, sections.length - 1].forEach(function (k) {
        var s = sections[k], centre = pos.length / 3;
        pos.push(s.x, s.y || 0, s.z || 0);
        for (var i = 0; i < seg; i++) {
          var a = k * seg + i, b = k * seg + (i + 1) % seg;
          if (k) idx.push(centre, a, b); else idx.push(centre, b, a);
        }
      });
      var g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      return g;
    }

    // contour tendu autour de cercles [x, z, rayon] ; un rayon nul fait un coin
    function tendu(cercles) {
      var pts = [], bas = [], haut = [];
      cercles.forEach(function (c) {
        for (var i = 0; i < (c[2] ? 72 : 1); i++) {
          var a = i * Math.PI / 36;
          pts.push([c[0] + c[2] * Math.cos(a), c[1] + c[2] * Math.sin(a)]);
        }
      });
      pts.sort(function (p, r) { return p[0] - r[0] || p[1] - r[1]; });
      function ajouter(l, p) {
        while (l.length > 1) {
          var o = l[l.length - 2], m = l[l.length - 1];
          if ((m[0] - o[0]) * (p[1] - o[1]) - (m[1] - o[1]) * (p[0] - o[0]) > 1e-6) break;
          l.pop();
        }
        l.push(p);
      }
      pts.forEach(function (p) { ajouter(bas, p); });
      pts.reverse().forEach(function (p) { ajouter(haut, p); });
      return bas.slice(0, -1).concat(haut.slice(0, -1));
    }
    function corpsPlat(parent, cercles, y0, y1, mat, ch) { return piece(parent, plaque(tendu(cercles), y0, y1, ch), mat, 40); }
    function disque(parent, x, z, r, y0, y1, mat) {
      return piece(parent, revolution("y", [[0, y0], [r - 6, y0], [r, y0 + 6], [r, y1], [0, y1]], 48).translate(x, 0, z), mat);
    }

    // cylindre d'axe donné entre deux cotes, arêtes arrondies de b0 et b1
    function cyl(parent, axe, r, a, b, mat, b0, b1, x, y, z) {
      var p = [[0, a]], i, t;
      for (i = 0; i <= 6; i++) { t = i * Math.PI / 12; p.push([r - b0 + b0 * Math.sin(t), a + b0 - b0 * Math.cos(t)]); }
      for (i = 0; i <= 6; i++) { t = i * Math.PI / 12; p.push([r - b1 + b1 * Math.cos(t), b - b1 + b1 * Math.sin(t)]); }
      p.push([0, b]);
      return piece(parent, revolution(axe, p, 64).translate(x || 0, y || 0, z || 0), mat);
    }

    // dalle : contour de cercles [x, y, rayon] vu de dessus, entre deux hauteurs
    function dalle(parent, cercles, z0, z1, mat, ch) {
      return piece(parent, plaque(tendu(cercles), -z1, -z0, ch).rotateX(-Math.PI / 2), mat, 40);
    }

    /* ---------- chaîne articulée ---------- */

    var X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
    var sens = abb ? [Z, Y, Y, X, Y, X] : cobot ? [Z, Y.clone().negate(), Y.clone().negate(), Y.clone().negate(), X, Z.clone().negate()] : [Z.clone().negate(), Y, Y].concat(six ? [X.clone().negate(), Y, X.clone().negate()] : [Z.clone().negate()]);
    var origines = gen ? [[0, 0, 0], [0, 0, 450], [0, 0, 600], [0, 0, 0], [600, 0, 0], [0, 0, 0]]
                 : irb140 ? [[0, 0, 0], [70, 0, 352], [0, 0, 360], [0, 0, 0], [380, 0, 0], [0, 0, 0]]
                 : irb6620 ? [[0, 0, 0], [320, 0, 680], [0, 0, 975], [0, 0, 200], [887, 0, 0], [0, 0, 0]]
                 : cobot ? [[0, 0, 0], [0, 0, 128], [0, 0, 612.7], [571.6, 0, 0], [0, -164, 0], [115.7, 0, 0]] : six ? [[0, 0, 0], [500, 0, 1045], [0, 0, 1300], [0, 0, -55], [1025, 0, 0], [0, 0, 0]]
                       : [[0, 0, 0], [330, 0, 930], [0, 0, 1300], [1180, 0, 0]];
    var racine = new THREE.Group(), corps = [], supports = [], parent = racine;
    for (var i = 0; i < AXES.length; i++) {
      var fixe = new THREE.Group();            // l'axe lui-même, porté par le corps précédent
      fixe.position.fromArray(origines[i]);
      parent.add(fixe);
      var mobile = new THREE.Group();          // ce qui tourne autour
      fixe.add(mobile);
      supports.push(fixe); corps.push(mobile);
      parent = mobile;
    }
    var bride = new THREE.Object3D();
    if (six) bride.position.set(290, 0, 0); else if (abb) bride.position.set(gen ? 135 : irb140 ? 65 : 200, 0, 0); else if (cobot) bride.position.set(0, 0, -92.2); else bride.position.set(0, 0, -320);
    corps[AXES.length - 1].add(bride);

    /* ---------- le six axes ---------- */

    function habillerSix() {
      // socle fixe
      piece(racine, revolution("z", [[0, 0], [650, 0], [650, 120], [570, 398], [0, 398]], 96), sombre);

      // A1 : bâti tournant
      var c1 = corps[0];
      piece(c1, revolution("z", [[0, 402], [585, 402], [585, 455], [0, 455]], 96), clair);
      // flanc plein, tangent au tambour de l'axe 2
      piece(c1, plaque([[-480, 450], [-480, 775], [-420, 830], [372, 1274], [500, 1045], [735, 930], [470, 450]], -112, 300, 20), clair);
      piece(c1, revolution("y", [[0, -112], [262, -112], [262, 300], [180, 382], [0, 382]], 96).translate(500, 0, 1045), clair);

      // A2 : bras
      // deux arrondis reliés par leurs tangentes
      var c2 = corps[1], biais = Math.asin(90 / 1300), contour = new THREE.Shape();
      contour.absarc(0, 0, 250, Math.PI - biais, 2 * Math.PI + biais, false);
      contour.absarc(0, 1300, 160, biais, Math.PI - biais, false);
      piece(c2, plaque(contour, -385, -150, 20), clair);
      piece(c2, revolution("y", [[0, -152], [235, -152], [235, -112], [0, -112]], 96), clair);

      var c3 = corps[2];

      // A3 : avant-bras
      var zb = -55;
      piece(c3, revolution("y", [[0, -150], [150, -150], [150, 0], [0, 0]], 72), clair);
      piece(c3, peau([{x: -290, l: 125, h: 240, n: 7, z: zb}, {x: -60, l: 130, h: 235, n: 6, z: zb},
        {x: 330, l: 140, h: 145, z: zb}, {x: 665, l: 140, h: 140, z: zb}]), clair, 40);

      // A4 : fourche du poignet
      var c4 = corps[3];
      piece(c4, revolution("x", [[0, 660], [112, 660], [112, 830], [0, 830]], 72), clair);
      piece(c4, boite(810, 902, -160, 160, -125, 125, 12), clair);
      [[84, 160], [-160, -84]].forEach(function (y) {
        var f = new THREE.Shape();
        f.moveTo(810, -125); f.lineTo(1025, -125);
        f.absarc(1025, 0, 125, -Math.PI / 2, Math.PI / 2, false);
        f.lineTo(810, 125);
        piece(c4, plaque(f, y[0], y[1], 12), clair);
      });

      // A5 : poignet
      var c5 = corps[4];
      piece(c5, revolution("y", [[0, -82], [115, -82], [115, 82], [0, 82]], 64), clair);
      piece(c5, boite(20, 160, -80, 80, -100, 100, 8), clair);
      piece(c5, revolution("x", [[0, 155], [112, 155], [112, 240], [0, 240]], 72), clair);

      // A6 : bride
      var c6 = corps[5];
      piece(c6, revolution("x", [[0, 240], [125, 240], [125, 288], [0, 288]], 72), sombre);
      // repère orange, pour voir tourner la bride
      piece(c6, revolution("x", [[0, 288], [16, 288], [16, 292], [0, 292]], 24).translate(0, 0, 90), cape);
    }

    /* ---------- le quatre axes, sans effecteur ---------- */

    // Deux parallélogrammes gardent la bride horizontale. Le premier longe le
    // bras : une bielle du bâti au renvoi, monté libre sur l'axe du coude, qui
    // garde ainsi l'orientation du bâti. Le second longe l'avant-bras, du renvoi
    // au poignet. U1, U2 : leur petit côté, [x, z], constant dans le bâti.
    var U1 = [-300, 140], U2 = [-90, 300], bielle1, bielle2, renvoi;
    function habillerQuatre() {
      var c1 = corps[0], c2 = corps[1], c3 = corps[2], c4 = corps[3], poignet = supports[3];
      var X0 = 330, Z0 = 930, L2 = 1300, L3 = 1180;

      // socle : semelle sombre boulonnée, tronc de cône, liseré
      piece(racine, revolution("z", [[0, 0], [545, 0], [545, 34], [0, 34]], 72), sombre);
      for (var b = 0; b < 12; b++) {
        piece(racine, revolution("z", [[0, 34], [20, 34], [20, 50], [0, 50]], 6)
          .translate(500 * Math.cos(b * Math.PI / 6), 500 * Math.sin(b * Math.PI / 6), 0), sombre);
      }
      piece(racine, revolution("z", [[0, 34], [450, 34], [425, 300], [0, 300]], 72), clair);
      piece(racine, revolution("z", [[0, 298], [440, 298], [440, 326], [0, 326]], 72), bleu);

      // A1 : plateau, capot arrière, deux joues qui portent le bras
      piece(c1, revolution("z", [[0, 326], [470, 326], [484, 340], [484, 436], [468, 452], [0, 452]], 72), clair);
      piece(c1, boite(-400, 60, -215, 215, 440, 660, 40), clair);
      corpsPlat(c1, [[-90, 440, 0], [430, 440, 0], [X0, Z0, 185]], -290, -206, clair, 16);
      corpsPlat(c1, [[-90, 440, 0], [430, 440, 0], [X0, Z0, 170], [X0 + U1[0], Z0 + U1[1], 62]], -70, 75, clair, 16);
      disque(c1, X0, Z0, 132, -330, -285, sombre);
      disque(c1, X0, Z0, 92, -346, -325, cape);
      disque(c1, X0 + U1[0], Z0 + U1[1], 24, 70, 150, sombre);

      // A2 : bras, entre les deux joues
      corpsPlat(c2, [[0, 0, 165], [0, L2, 132]], -204, -72, clair, 26);
      disque(c2, 0, L2, 76, -222, -198, sombre);

      // A3 : avant-bras
      corpsPlat(c3, [[0, 0, 128], [L3, 0, 74]], -70, 75, clair, 24);

      // renvoi triangulaire et bielles
      function bielle(parent, x, z, dx, dz) {
        var g = new THREE.Group();
        g.position.set(x, 0, z);
        parent.add(g);
        corpsPlat(g, [[0, 0, 34], [dx, dz, 34]], 114, 142, acier, 6);
        return g;
      }
      bielle1 = bielle(c1, X0 + U1[0], Z0 + U1[1], 0, L2);
      renvoi = new THREE.Group();
      supports[2].add(renvoi);
      corpsPlat(renvoi, [[0, 0, 95], [U1[0], U1[1], 58], [U2[0], U2[1], 58]], 80, 110, clair, 8);
      disque(renvoi, U1[0], U1[1], 24, 100, 150, sombre);
      disque(renvoi, U2[0], U2[1], 24, 100, 150, sombre);
      bielle2 = bielle(renvoi, U2[0], U2[1], L3, 0);

      // poignet : deux oreilles de part et d'autre de l'avant-bras, un fût
      corpsPlat(poignet, [[15, 235, 52], [-105, -150, 0], [115, -150, 0]], -128, -76, clair, 14);
      corpsPlat(poignet, [[U2[0], U2[1], 48], [-105, -150, 0], [115, -150, 0]], 80, 110, clair, 8);
      piece(poignet, boite(-105, 115, -128, 110, -165, -92, 10), clair);
      piece(poignet, revolution("z", [[0, -262], [122, -262], [130, -254], [130, -160], [0, -160]], 64), clair);
      disque(poignet, U2[0], U2[1], 24, 100, 150, sombre);

      // A4 : bride nue ; repère orange pour la voir tourner
      piece(c4, revolution("z", [[0, -320], [138, -320], [138, -262], [0, -262]], 64), sombre);
      piece(c4, revolution("x", [[0, 132], [17, 132], [17, 144], [0, 144]], 24)
        .rotateZ(-Math.PI / 2).translate(0, 0, -291), cape);
    }

    /* ---------- le cobot, avec sa pince à deux doigts ---------- */

    /* ---------- les deux ABB du laboratoire ---------- */

    var outil = null;
    function habiller140() {
      var gris = teinte(0xdde2de), metal = teinte(0x8f979c);
      var c1 = corps[0], c2 = corps[1], c3 = corps[2], c4 = corps[3], c5 = corps[4], c6 = corps[5];
      // embase allongée vers l'arrière, ses pattes et sa trappe de câbles
      dalle(racine, [[0, 0, 165], [-225, -95, 32], [-225, 95, 32]], 0, 112, gris, 22);
      [[70, -165], [70, 165], [-175, -130], [-175, 130]].forEach(function (p) {
        cyl(racine, "z", 27, 0, 26, gris, 1, 6, p[0], p[1]);
        cyl(racine, "z", 11, 26, 34, metal, 1, 2, p[0], p[1]);
      });
      piece(racine, boite(-215, -150, -38, 38, 108, 124, 5), sombre);
      cyl(racine, "z", 120, 110, 123, sombre, 1, 1);
      // A1 : tourelle, épaule et moteur de l'axe 2
      cyl(c1, "z", 134, 122, 178, gris, 4, 14);
      corpsPlat(c1, [[70, 352, 106], [-80, 172, 0], [140, 172, 0]], -36, 128, gris, 26);
      piece(c1, boite(80, 178, -60, 60, 165, 262, 10), gris);
      cyl(c1, "y", 44, -152, -50, gris, 8, 2, 132, 0, 216);
      cyl(c1, "y", 80, -50, -34, sombre, 1, 1, 70, 0, 352);
      // A2 : bras en carter plat
      corpsPlat(c2, [[0, 0, 68], [-16, 170, 64], [0, 360, 75]], -148, -48, gris, 16);
      corpsPlat(c2, [[0, 0, 54], [-14, 170, 50], [0, 360, 60]], -157, -146, gris, 4);
      // A3 : coude, puis départ de l'avant-bras
      cyl(c3, "y", 72, -50, -36, sombre, 1, 1);
      corpsPlat(c3, [[0, 0, 70], [128, 62, 0], [138, -88, 0], [40, -100, 0]], -38, 76, gris, 20);
      cyl(c3, "x", 62, 125, 172, gris, 2, 6);
      // A4 : avant-bras et fourche du poignet
      cyl(c4, "x", 55, 170, 322, gris, 2, 8);
      [[-68, -36], [36, 68]].forEach(function (y) {
        corpsPlat(c4, [[270, -46, 0], [270, 46, 0], [380, 0, 58]], y[0], y[1], gris, 8);
      });
      cyl(c4, "y", 47, -74, -64, gris, 5, 1, 380);
      cyl(c4, "y", 47, 64, 74, gris, 1, 5, 380);
      // A5, A6 : poignet et bride
      cyl(c5, "y", 46, -35, 35, metal, 2, 2);
      cyl(c5, "x", 34, 0, 49, metal, 1, 2);
      cyl(c6, "x", 38, 49, 65, sombre, 1, 2);
      cyl(c6, "x", 5, 64, 67, cape, 1, 1, 0, 0, 27);
      // la pince
      outil = new THREE.Group(); c6.add(outil);
      cyl(outil, "x", 33, 65, 104, acier, 2, 2);
      piece(outil, boite(104, 146, -40, 40, -24, 24, 4), sombre);
      [-22, 22].forEach(function (y) { piece(outil, boite(144, 196, y - 7, y + 7, -9, 9, 2), acier); });
    }

    function habillerGenerique() {
      var accent = teinte(0x2e5f82), metal = teinte(0x8f979c);
      var c1 = corps[0], c2 = corps[1], c3 = corps[2], c4 = corps[3], c5 = corps[4], c6 = corps[5];
      // socle
      cyl(racine, "z", 215, 0, 30, sombre, 1, 5);
      piece(racine, revolution("z", [[0, 30], [178, 30], [146, 196], [0, 196]], 72), clair);
      cyl(racine, "z", 152, 196, 212, accent, 2, 2);
      // A1 : tourelle et épaule
      cyl(c1, "z", 158, 212, 290, clair, 3, 14);
      corpsPlat(c1, [[0, 450, 122], [-138, 280, 0], [138, 280, 0]], -70, 95, clair, 22);
      cyl(c1, "y", 112, -86, -68, sombre, 1, 1, 0, 0, 450);
      // A2 : bras
      corpsPlat(c2, [[0, 0, 108], [0, 600, 88]], -172, -84, clair, 16);
      cyl(c2, "y", 70, -184, -170, accent, 5, 1);
      cyl(c2, "y", 56, -184, -170, accent, 5, 1, 0, 0, 600);
      // A3 : coude, et le moteur de l'axe 4 à l'arrière
      cyl(c3, "y", 92, -86, -68, sombre, 1, 1);
      corpsPlat(c3, [[0, 0, 96], [-150, 62, 0], [-150, -62, 0], [190, 70, 0], [190, -70, 0]], -72, 82, clair, 20);
      cyl(c3, "x", 52, -196, -148, sombre, 6, 1);
      cyl(c3, "x", 72, 188, 204, accent, 2, 2);
      // A4 : avant-bras et fourche
      piece(c4, revolution("x", [[0, 204], [68, 204], [56, 470], [0, 470]], 64), clair);
      [[-66, -38], [38, 66]].forEach(function (y) {
        corpsPlat(c4, [[440, 48, 0], [440, -48, 0], [600, 0, 54]], y[0], y[1], clair, 7);
      });
      cyl(c4, "y", 32, -74, -64, accent, 4, 1, 600);
      cyl(c4, "y", 32, 64, 74, accent, 1, 4, 600);
      // A5, A6 : poignet et bride
      cyl(c5, "y", 46, -37, 37, metal, 2, 2);
      cyl(c5, "x", 36, 0, 100, clair, 1, 3);
      cyl(c6, "x", 46, 100, 135, sombre, 2, 2);
      cyl(c6, "x", 6, 134, 138, cape, 1, 1, 0, 0, 32);
      // un outil simple, dont la pointe se lit bien
      outil = new THREE.Group(); c6.add(outil);
      cyl(outil, "x", 26, 135, 215, acier, 2, 3);
      piece(outil, revolution("x", [[0, 214], [17, 214], [4, 270], [0, 270]], 32), accent);
    }

    function habiller6620() {
      var rouge = teinte(0xe4502c), metal = teinte(0x8f979c);
      var c1 = corps[0], c2 = corps[1], c3 = corps[2], c4 = corps[3], c5 = corps[4], c6 = corps[5];
      // embase, coffret de raccordement, pieds
      piece(racine, plaque([[-380, 22], [380, 22], [338, 195], [-342, 195]], -345, 345, 22), rouge);
      [[-300, -300], [-300, 300], [300, -300], [300, 300]].forEach(function (p) {
        piece(racine, boite(p[0] - 80, p[0] + 80, p[1] - 60, p[1] + 60, 0, 34, 4), sombre);
      });
      piece(racine, boite(-627, -375, -280, 280, 18, 200, 12), sombre);
      cyl(racine, "z", 206, 190, 250, sombre, 2, 2);
      cyl(racine, "z", 230, 248, 290, metal, 2, 2);
      // A1 : tourelle, flasque d'épaule, moteurs des axes 1 et 2
      cyl(c1, "z", 242, 290, 362, rouge, 6, 12);
      piece(c1, boite(-280, 60, -112, 112, 350, 432, 12), rouge);
      cyl(c1, "z", 88, 430, 668, sombre, 2, 10, -180);
      corpsPlat(c1, [[320, 680, 216], [195, 350, 0], [-70, 350, 0], [-70, 440, 0]], -100, 90, rouge, 22);
      cyl(c1, "y", 104, 85, 400, sombre, 2, 12, 320, 0, 680);
      cyl(c1, "y", 196, -118, -98, metal, 2, 2, 320, 0, 680);
      // A2 : bras cintré, qui s'écarte vers le haut
      piece(c2, peau([
        {x: -158, l: 48, h: 62, n: 4, y: -192}, {x: -128, l: 72, h: 122, n: 4, y: -192},
        {x: -40, l: 77, h: 160, n: 5, y: -192}, {x: 90, l: 77, h: 160, n: 6, y: -194},
        {x: 330, l: 66, h: 140, n: 7, y: -218}, {x: 600, l: 56, h: 118, n: 7, y: -258},
        {x: 840, l: 68, h: 102, n: 6, y: -266}, {x: 1000, l: 72, h: 94, n: 5, y: -264},
        {x: 1052, l: 66, h: 66, n: 4, y: -262}, {x: 1070, l: 52, h: 34, n: 3, y: -262}]).rotateY(-Math.PI / 2), rouge, 38);
      cyl(c2, "y", 82, -274, -262, metal, 4, 1);
      cyl(c2, "y", 58, -344, -330, metal, 4, 1, 0, 0, 975);
      // A3 : coude, carter arrière, moteur de l'axe 3
      cyl(c3, "y", 163, -192, -96, rouge, 6, 4);
      corpsPlat(c3, [[0, 0, 140], [-170, 70, 0], [-190, 335, 0], [120, 322, 0], [150, 85, 0]], -140, 130, rouge, 26);
      piece(c3, plaque([[-165, 95], [-165, 290], [-85, 362], [170, 362], [292, 290], [292, 130], [185, 40], [-95, 40]],
        165, 263, 16).rotateZ(Math.PI / 2), rouge, 40);
      cyl(c3, "y", 84, 120, 215, sombre, 2, 10);
      cyl(c3, "x", 120, 110, 190, rouge, 2, 8, 0, 0, 200);
      // A4 : col et avant-bras, terminé en fourche
      cyl(c4, "x", 86, 185, 335, metal, 1, 1);
      piece(c4, peau([{x: 322, l: 92, h: 92, n: 2.6}, {x: 352, l: 122, h: 104, n: 3.5, y: -5}, {x: 430, l: 168, h: 116, n: 5, y: -12},
        {x: 560, l: 174, h: 124, n: 6, y: -12}, {x: 735, l: 174, h: 124, n: 6, y: -12}]), rouge, 38);
      [[-186, -102], [94, 162]].forEach(function (y) {
        corpsPlat(c4, [[700, -121, 0], [700, 121, 0], [887, 0, 122]], y[0], y[1], rouge, 16);
      });
      cyl(c4, "y", 62, -196, -184, metal, 4, 1, 887);
      // A5, A6 : poignet et bride
      cyl(c5, "y", 90, -100, 92, metal, 3, 3);
      cyl(c5, "x", 78, 0, 152, rouge, 1, 6);
      cyl(c6, "x", 84, 150, 182, metal, 2, 2);
      cyl(c6, "x", 100, 180, 200, sombre, 2, 2);
      cyl(c6, "x", 12, 198, 204, cape, 1, 1, 0, 0, 72);
      // la broche
      outil = new THREE.Group(); c6.add(outil);
      piece(outil, boite(200, 262, -72, 72, -72, 72, 8), teinte(0x2f5f94));
      cyl(outil, "x", 58, 260, 452, acier, 3, 6);
      cyl(outil, "x", 34, 450, 492, metal, 2, 6);
      cyl(outil, "x", 9, 490, 552, sombre, 1, 4);
    }

    function habillerCobot() {
      var carter = teinte(0xd9dde2), alu = teinte(0xb4bfcb);
      var c1 = corps[0], c2 = corps[1], c3 = corps[2], c4 = corps[3], c5 = corps[4], c6 = corps[5];
      function couvercle(axe) { return teinte(AXES[axe - 1].couleur); }

      // embase boulonnée
      cyl(racine, "z", 95, 0, 22, sombre, 1, 4);
      for (var b = 0; b < 4; b++) {
        var t = Math.PI / 4 + b * Math.PI / 2;
        cyl(racine, "z", 8, 20, 27, acier, 1, 1, 82 * Math.cos(t), 82 * Math.sin(t));
      }
      cyl(racine, "z", 75, 20, 46, carter, 1, 1);
      cyl(racine, "z", 72, 45, 50, sombre, 1, 1);

      // A1 : le carter d'épaule, vertical, et sa sortie vers le bras
      cyl(c1, "z", 75, 49, 208, carter, 2, 30);
      cyl(c1, "y", 70, -92, 0, carter, 2, 2, 0, 0, 128);
      cyl(c1, "y", 66, -97, -90, sombre, 1, 1, 0, 0, 128);

      // A2 : carter, couvercle orange, tube du bras, carter du coude
      cyl(c2, "y", 71, -246, -95, carter, 20, 3);
      cyl(c2, "y", 60, -249, -240, couvercle(2), 3, 1);
      cyl(c2, "z", 54, 45, 570, alu, 1, 1, 0, -172);
      cyl(c2, "y", 68, -243, -108, carter, 20, 3, 0, 0, 612.7);

      // A3 : l'avant-bras, décalé derrière le bras
      cyl(c3, "y", 64, -109, -102, sombre, 1, 1);
      cyl(c3, "y", 68, -103, 12, carter, 3, 20);
      cyl(c3, "x", 45, 45, 540, alu, 1, 1, 0, -47);
      cyl(c3, "y", 48, -100, 4, carter, 3, 16, 571.6);

      // A4 : poignet 1, son couvercle violet et la sortie vers le poignet 2
      cyl(c4, "y", 45, -106, -99, sombre, 1, 1);
      cyl(c4, "y", 49, -212, -104, carter, 12, 3);
      cyl(c4, "y", 41, -215, -208, couvercle(4), 2, 1);
      cyl(c4, "x", 41, 20, 62, carter, 1, 2, 0, -164);

      // A5 : poignet 2, couvercle rouge en bout, départ du poignet 3
      cyl(c5, "x", 45, 60, 67, sombre, 1, 1);
      cyl(c5, "x", 45, 66, 160, carter, 2, 6);
      cyl(c5, "x", 41, 157, 167, couvercle(5), 1, 3);
      cyl(c5, "z", 43, -52, 0, carter, 1, 1, 115.7);

      // A6 : bague sarcelle, bride et pince à deux doigts
      cyl(c6, "z", 44, -85, -51, couvercle(6), 2, 2);
      cyl(c6, "z", 36, -96, -84, acier, 2, 1);
      outil = new THREE.Group(); c6.add(outil);
      piece(outil, boite(-43, 43, -30, 30, -136, -95, 6), sombre);
      [-24, 24].forEach(function (x) {
        piece(outil, boite(x - 7, x + 7, -9, 9, -182, -134, 2), acier);
      });
    }

    if (six) habillerSix(); else if (gen) habillerGenerique(); else if (irb140) habiller140(); else if (irb6620) habiller6620(); else if (cobot) habillerCobot(); else habillerQuatre();

    /* ---------- flèches de rotation, comme dans le reste du cours ---------- */

    // Un arc aux trois quarts et sa pointe, de même taille sur tous les axes,
    // translucide au repos et plein quand l'axe joue. Il tourne dans le sens
    // positif de l'axe. Un liseré blanc la détache
    // du corps. Place : distance de la flèche le long de l'axe.
    var OUV = 1.45 * Math.PI, places = gen ? [252, -205, -205, 300, -100, 190] : irb140 ? [150, -185, -185, 215, -100, 125] : irb6620 ? [245, -310, -370, 262, -225, 290] : cobot ? [75, 290, 285, 245, 200, 160] : six ? [-1290, 480, 310, -480, 270, -400] : [-385, -440, -330, 420];
    var blanc = new THREE.MeshBasicMaterial({color: 0xffffff, side: THREE.BackSide});
    var fleches = places.map(function (d, i) {
      // l'axe 1 du quatre axes : la flèche fait le tour du plateau
      var R = i ? 230 : quatre ? 590 : gen ? 480 : irb140 ? 480 : irb6620 ? 345 : 230;
      var g = new THREE.Group();
      var m = new THREE.MeshBasicMaterial({color: AXES[i].couleur, transparent: true, opacity: 0.52});
      g.add(new THREE.Mesh(new THREE.TorusGeometry(R, 26, 10, 64, OUV), m));
      var pointe = new THREE.Mesh(new THREE.ConeGeometry(71, 153, 24), m);
      pointe.position.set(R * Math.cos(OUV), R * Math.sin(OUV), 0);
      pointe.rotation.z = OUV;
      g.add(pointe);
      g.add(new THREE.Mesh(new THREE.TorusGeometry(R, 40, 10, 64, OUV), blanc));
      var bord = new THREE.Mesh(new THREE.ConeGeometry(98, 202, 24), blanc);
      bord.position.copy(pointe.position); bord.rotation.z = OUV;
      g.add(bord);
      if (sens[i].z < 0) g.quaternion.setFromAxisAngle(X, Math.PI);
      else g.quaternion.setFromUnitVectors(Z, sens[i]);
      // quatre axes : arc tourné pour que la pointe soit du côté où l'on regarde
      if (quatre) g.rotateZ([-2.55, 1.38, 1.38, -2.55][i]);
      if (abb) {
        g.rotateZ([.68, 1.38, 1.38, .5, 1.38, .5][i]);
        g.scale.setScalar((irb140 ? .4 : gen ? .55 : 1) * (irb140 || gen ? [1, 1, 1, .95, .85, .7] : [1, 1, .85, .72, .72, .68])[i]);
      }
      if (cobot) { g.rotateZ([.68, -1.76, -1.76, -1.76, 0, -2.55][i]); g.scale.setScalar(i ? .42 : .55); }
      g.position.copy(sens[i]).multiplyScalar(d);
      g.visible = false;
      supports[i].add(g);
      return {groupe: g, matiere: m};
    });

    /* ---------- commande ---------- */

    var q = AXES.map(function (a) { return a.repos; });

    function zero(i) { return AXES[i].zero === undefined ? AXES[i].repos : AXES[i].zero; }

    function regler(angles) {
      for (var i = 0; i < AXES.length; i++) {
        q[i] = Math.min(AXES[i].max, Math.max(AXES[i].min, angles[i]));
        corps[i].quaternion.setFromAxisAngle(sens[i], (q[i] - zero(i)) * Math.PI / 180);
      }
      // quatre axes : bielles, renvoi et poignet suivent les axes 2 et 3
      if (quatre) {
        bielle1.quaternion.copy(corps[1].quaternion);
        renvoi.quaternion.copy(corps[1].quaternion).invert();
        bielle2.quaternion.copy(corps[1].quaternion).multiply(corps[2].quaternion);
        supports[3].quaternion.copy(bielle2.quaternion).invert();
      }
      racine.updateMatrixWorld(true);
    }
    regler(q);

    return {
      racine: racine, axes: AXES, regler: regler, corps: corps,
      angles: function () { return q.slice(); },
      fleches: fleches,
      // pince ou broche (cobot et ABB) : outil.visible = false laisse la bride nue
      outil: outil,
      // flèche de l'axe i : visible ou non, pleine si l'axe joue
      montrerAxe: function (i, oui, joue) {
        fleches[i].groupe.visible = oui;
        fleches[i].matiere.opacity = joue ? 1 : 0.52;
      },
      // quatre axes : écart, en mm, entre le bout de chaque bielle et son pivot
      ecarts: !quatre ? null : function () {
        function ecart(g, bout, h, pivot) {
          return g.localToWorld(new THREE.Vector3(bout[0], 0, bout[1]))
                  .distanceTo(h.localToWorld(new THREE.Vector3(pivot[0], 0, pivot[1])));
        }
        return [ecart(bielle1, [0, 1300], renvoi, U1), ecart(bielle2, [1180, 0], supports[3], U2)];
      },
      // centre de la bride dans le repère du robot, en mm
      positionBride: function () { return racine.worldToLocal(bride.getWorldPosition(new THREE.Vector3())); }
    };
  }

  window.creerSixAxes = creerSixAxes;
  window.creerQuatreAxes = creerQuatreAxes;
  window.creerCobot = creerCobot;
  window.creerGenerique = creerGenerique;
  window.creerIRB140 = creerIRB140;
  window.creerIRB6620 = creerIRB6620;
})();
