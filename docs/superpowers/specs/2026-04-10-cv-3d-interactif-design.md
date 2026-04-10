# CV 3D Interactif — Spec de Design
**Auteur :** Noakim Grelier  
**Date :** 2026-04-10  
**Objectif :** CV interactif sous forme de scène 3D représentant le bureau de Noakim, déployé sur Vercel, pour candidater à un stage en agence de développement.

---

## 1. Vue d'ensemble

Site web single-page (index.html) présentant une scène Three.js interactive d'un bureau de lycéen développeur. L'utilisateur explore la scène à la souris, clique sur des objets pour découvrir les projets, et peut "entrer" dans l'écran du PC pour voir un faux navigateur affichant les vrais sites des projets.

**Stack :** HTML + CSS + JS vanilla, Three.js (npm), GSAP (animations), Vite (build)  
**Hébergement :** Vercel (site statique)  
**Cible :** Desktop uniquement — sur mobile, message "Ouvre sur PC"

---

## 2. Scène 3D

### 2.1 Disposition générale

- **Fond / Murs / Sol :** générés en Three.js procédural (pas de modèle Blender)
- **Éclairage jour :** DirectionalLight (fenêtre hors-champ, teinte chaude) + AmbientLight douce
- **Éclairage nuit :** AmbientLight faible bleutée + PointLight LED sur le bureau (teinte violette/bleu)
- **Ombres :** activées sur tous les objets cliquables

### 2.2 Objets de la scène

**Disposition :** le bureau (120×60cm) est à gauche. Le meuble à cases est positionné à droite du bureau, collé contre lui. Ensemble ils forment un L : le bureau est la barre horizontale, le meuble est la barre verticale. La partie qui dépasse de 40cm est l'extrémité basse du L (le bout du meuble à cases qui avance par rapport au bureau).

| Objet | Source | Remarques |
|---|---|---|
| Bureau assis-debout blanc (120×60cm) | Three.js procédural | Plateau blanc, pieds métalliques |
| Meuble à cases (à droite du bureau, forme le L) | Three.js procédural | Même hauteur que le bureau, dépasse de 40cm en profondeur |
| Sol + murs | Three.js procédural | Couleur neutre réaliste |
| Écran 27" (posé, appuyé au mur) | Three.js procédural | Sans pied, légèrement incliné, **déjà allumé** dès le chargement |
| Tour PC gaming noire (sur le meuble à cases) | GLTF (Meshy.ai) | Vitre légèrement teintée, lueur logo AORUS / RTX 5060 Ti |
| Alexa Echo Dot (sur le bureau, entre écran et tour) | GLTF (Meshy.ai) | Posée sur le plateau du bureau |
| Bras robotique noir (sur le bureau) | GLTF (Meshy.ai) | Pièces séparées nommées : base, bras1, bras2, pince |
| DJI Mini 4 Pro (sur le bureau/meuble) | GLTF (Meshy.ai) | Corps + 4 hélices séparées |
| DJI Avata 360 (sur le bureau/meuble) | GLTF (Meshy.ai) | Corps + hélices séparées |
| Feuille CV A4 (sur le bureau) | Three.js procédural | Rectangle blanc, légère texture papier |
| Clavier (sur le bureau) | Three.js procédural | Non-interactif, décoratif |
| Souris (sur le bureau) | Three.js procédural | Non-interactif, décoratif |
| Tapis de souris (sur le bureau) | Three.js procédural | Non-interactif, rectangle sombre |

### 2.3 Caméra

- **OrbitControls** : rotation souris, zoom molette, pas de pan libre
- **Damping** activé (smoothing factor 0.05)
- **Position initiale** : légèrement en hauteur, angle 3/4 face au bureau
- **Limites** : zoom min/max, angle vertical limité (pas de vue sous le bureau)

---

## 3. Interactions

### 3.1 Hover (survol)

- Curseur passe en `pointer`
- L'objet reçoit un **highlight** : émissive color légère (blanc ou couleur propre à l'objet)
- Transition douce (GSAP, 0.2s)

### 3.2 Clic — comportement commun

1. OrbitControls désactivé temporairement
2. GSAP kill de toutes les animations en cours (`gsap.killTweensOf(camera.position)`) avant de lancer la nouvelle
3. Caméra anime vers la **position de focus** calculée via `computeFocusPosition(object)` :
   - `new THREE.Box3().setFromObject(object)` pour obtenir les bounds
   - Position caméra = `center + offset` (offset = 1.5× la diagonale de la bbox, direction légèrement haute)
   - Target = center de la bbox
4. `interactions.js` émet un CustomEvent `object:selected` avec payload `{ objectId, panelType }`

   **Mapping objectId → panelType :**
   | objectId | panelType |
   |---|---|
   | `screen` | `browser` (ouvre le faux navigateur, pas de panneau latéral) |
   | `robot-arm` | `panel-robotarm` |
   | `drone-mini4pro` | `panel-drones` (même panneau pour les deux drones) |
   | `drone-avata` | `panel-drones` (même panneau pour les deux drones) |
   | `cv-sheet` | `panel-cv` |

   **Calcul position focus (pseudocode) :**
   ```js
   const box = new THREE.Box3().setFromObject(obj);
   const center = box.getCenter(new THREE.Vector3());
   const size = box.getSize(new THREE.Vector3());
   const dist = Math.max(size.x, size.y, size.z) * 2.5;
   const focusPos = center.clone().add(new THREE.Vector3(0, dist * 0.3, dist));
   ```

5. `ui.js` écoute `object:selected` et affiche le bon panneau selon `panelType`
6. Bouton "✕ Fermer" ou clic hors panneau → GSAP kill → caméra revient à la position initiale, OrbitControls réactivé

### 3.3 Comportements spécifiques

**Écran du PC :**
- L'écran est **déjà allumé** dès le chargement (texture/émissive active, affiche une lueur bleutée suggérant une interface)
- Au clic : caméra zoome vers l'écran (GSAP 1.2s ease-in-out), pas de fade noir — transition directe ou fade très léger (opacity 0→0.3→0, 0.3s max)
- Le faux navigateur apparaît en overlay full-screen à la fin du zoom
- Voir section 4 pour le détail du navigateur

**Bras robotique :**
- Panneau latéral : "Projet Bras Robotique" — description, photos
- Animation Three.js : séquence de rotations des joints (base 15°, bras1 -20°, bras2 30°, pince ferme) sur 1.5s

**Drones (Mini 4 Pro + Avata 360 = un seul objet cliquable "projet drones") :**
- Cliquer sur l'un ou l'autre déclenche le même comportement
- Panneau latéral : présentation du projet drones (les deux modèles, usage FPV vs stabilisé)
- Animation sur les DEUX drones simultanément : hélices tournent (rotation Y rapide), drones flottent légèrement (sin wave Y)

**Feuille CV :**
- Panneau latéral large (50% écran) : CV complet texte
  - Sections : Profil, Compétences, Projets, Contact
  - Style papier/document

---

## 4. Faux Navigateur (PC Screen Interface)

### 4.1 Structure HTML

```
[overlay full-screen semi-transparent]
  └── [fenêtre navigateur centrée, 85vw × 80vh]
        ├── [barre titre : points rouge/orange/vert + "Noakim's Portfolio Browser"]
        ├── [barre onglets : un onglet par projet]
        ├── [barre d'adresse : affiche l'URL du projet actif]
        ├── [boutons nav : ← → ↺]
        └── [zone contenu : iframe du site projet]
```

**Thème du navigateur :** suit le mode jour/nuit de la scène.
- Mode jour → navigateur en thème clair (fond blanc/gris clair, texte sombre)
- Mode nuit → navigateur en thème sombre (fond #1e1e2e, texte clair)
- La classe CSS `dark` est toggleée sur l'élément `.fake-browser` en même temps que le toggle global

### 4.2 Onglets / Projets

| Onglet | URL dans l'iframe | Fallback si iframe bloquée |
|---|---|---|
| Neoflow BOS | bos.neoflow-agency.cloud | Bouton "Ouvrir dans un nouvel onglet" — iframe masquée |
| My Own Jarvis | /pages/jarvis.html (local) | — (page locale, toujours disponible) |
| NEO Robot | /pages/neo-robot.html (local) | — |
| N8N Automations | /pages/n8n.html (local) | — |

**Détection iframe bloquée :** après `iframe.onload`, tenter `iframe.contentDocument`. Si `null` ou exception SecurityError (CORS), afficher un overlay dans la zone contenu avec bouton "Ouvrir dans un onglet →" (`window.open(url, '_blank')`). Le faux navigateur reste ouvert, l'overlay remplace l'iframe.

**Note :** Pour Neoflow BOS, ajouter dans `vercel.json` du projet BOS :
```json
{ "headers": [{ "source": "/(.*)", "headers": [{ "key": "X-Frame-Options", "value": "ALLOWALL" }] }] }
```

### 4.3 Comportement des liens dans l'iframe

- Liens internes au projet → navigation dans l'iframe (comportement par défaut)
- Liens avec `target="_blank"` → ouvrent dans un vrai onglet du navigateur de l'utilisateur

### 4.4 Fermeture

- Bouton ✕ dans la barre titre
- Touche Échap
- Fondu noir → zoom-out caméra → retour à la scène 3D

---

## 5. Toggle Jour / Nuit

- **Bouton** : coin supérieur droit, icône ☀️/🌙
- **Transition** : GSAP 0.8s sur toutes les valeurs de lumière
- **Principe :** le mode nuit simule une vraie nuit — tout est plus sombre mais les couleurs restent réalistes. Les murs blancs restent blancs mais peu éclairés, pas noirs. Pas de changement de teinte des matériaux, uniquement l'intensité lumineuse change.
- **Jour → Nuit :**
  - DirectionalLight intensity 1.2 → 0.05 (quasi éteinte, simule absence de soleil)
  - AmbientLight intensity 0.6 → 0.15 (nuit, très sombre)
  - PointLight LED bureau s'allume (teinte bleu-violet douce, intensity 0 → 0.8) — éclairage d'ambiance réaliste
  - Background color passe de #c8d8e8 (ciel de jour) → #05050f (nuit)
  - Lueur de l'écran PC et logos RGB légèrement accentuée (émissive +20%)
  - **Couleurs des objets/murs : inchangées** — seul l'éclairage change

---

## 6. UI globale

- **Bouton Toggle Jour/Nuit** : fixe en haut à droite
- **Intro overlay** : au chargement, bref message "Explore mon bureau — clique sur les objets" qui disparaît après 3s
- **Message mobile** : si largeur < 768px → overlay "Ce site est conçu pour desktop 🖥️"
- **Loader** : barre de progression pendant le chargement des modèles GLTF
- **Panneaux latéraux** : HTML/CSS positionnés par-dessus le canvas, z-index élevé

---

## 7. Structure des fichiers

```
cv-interactif/
├── index.html
├── style.css
├── src/
│   ├── main.js           ← init, loop, resize
│   ├── scene.js          ← scène, lumières, sol, murs, mode nuit
│   ├── objects.js        ← tous les objets 3D + chargement GLTF
│   ├── camera.js         ← OrbitControls, animations GSAP caméra
│   ├── interactions.js   ← Raycaster, hover, clic, dispatch events
│   ├── ui.js             ← panneaux latéraux, toggle, intro, loader
│   └── browser.js        ← faux navigateur (overlay, onglets, iframe)
├── models/               ← fichiers .glb (Meshy.ai)
│   ├── pc-tower.glb
│   ├── alexa-dot.glb
│   ├── robot-arm.glb
│   ├── dji-mini4pro.glb
│   └── dji-avata360.glb
├── textures/             ← textures optionnelles (sol, murs)
├── pages/                ← pages locales pour projets sans URL externe
│   ├── jarvis.html
│   ├── neo-robot.html
│   └── n8n.html
├── assets/
│   └── cv-noakim.pdf     ← CV PDF téléchargeable
└── package.json          ← Vite + Three.js + GSAP
```

---

## 8. Contenu CV (feuille A4 cliquable)

Panneau latéral large avec :

**Noakim Grelier**  
Lycéen de Seconde — Développeur Full Stack & Maker  

**Compétences :** Next.js, React, TypeScript, Python, Flask, Three.js, Supabase, ESP32, Arduino, Blender, N8N, Ollama  
**Projets :** Neoflow BOS, My Own Jarvis, NEO Robot, N8N Automations  
**Contact :** [à compléter]  
**Lien CV PDF :** bouton de téléchargement

---

## 9. Phases de développement

| Phase | Contenu | Session |
|---|---|---|
| **V1** | Scène 3D complète (géométries procédurales), lumières, OrbitControls, hover/clic basique, panneaux latéraux statiques, toggle nuit/jour | Session 1 |
| **V2** | Remplacement placeholders par modèles GLTF, animations bras/drones, effet zoom écran + faux navigateur + iframes | Session 2 |
| **V3** | Contenu CV complet, pages projets locales, optimisation perf, déploiement Vercel | Session 3 |

---

## 10. Décisions techniques clés

- **Pas de React** : Three.js + GSAP + HTML vanilla dans Vite. Zéro overhead framework.
- **CSS3DRenderer non utilisé** : le faux navigateur est un overlay HTML standard, pas un plan 3D. Plus simple et sans bugs cross-origin.
- **Modèles GLTF** : chargés avec `GLTFLoader` de Three.js, compressés avec `draco` si nécessaire.
- **Raycaster** : un seul raycaster global, liste d'objets interactifs maintenue dans `interactions.js`.
- **GSAP** : toutes les animations (caméra, UI, lumières). Pas de `requestAnimationFrame` manuel pour les transitions. Avant chaque animation, `gsap.killTweensOf(target)` pour éviter les conflits.
- **GLTF erreurs** : si `GLTFLoader` échoue (réseau, fichier manquant), l'objet est ignoré silencieusement (console.warn) et retiré de la liste `interactiveObjects` du raycaster. Le loader progresse quand même.
- **Event system** : `interactions.js` → `ui.js` via `CustomEvent('object:selected', { detail: { objectId, panelType } })` sur `window`. Pas de couplage direct entre modules.
