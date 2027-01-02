# Orol

Vol arcade (mode Voltige) au-dessus des Tatras, décor en Three.js. Gaz réglables ; inclinaison du téléphone en option (HTTPS obligatoire). Servir le dossier en HTTP (`python3 -m http.server`) : les modules ne marchent pas en `file://`.

`tatry.js` contient le vrai relief des Hautes Tatras (Sonny, CC BY 4.0) ; sans lui, les montagnes sont inventées. Pour le refaire :

    python3 tools/tatry.py N49E020.hgt.zip      # tuile de https://sonny.4lima.de (CC BY 4.0), numpy requis

Le crédit s'affiche dans le menu. Slovenský raj (niveau 2) : il faudra la tuile N48E020.

Idées suivantes : mode Combat (drones venus de l'est), niveau 2 au Slovenský raj.

## Mode Pompier

Six feux dans la forêt. On remplit le seau en rasant un lac (repéré par une goutte bleue), puis on largue sur un feu avec 💧 ou Espace : le viseur au sol passe au vert quand l'eau l'atteindra. Un seau = un largage. Score au chrono, +3 s par choc.

## Dessins

Les images de `img/` viennent de prompts ChatGPT (fonds magenta ou noir détourés). Les textures `roche` et `prairie` sont répétées en miroir.

## Pilotage

Par défaut « voltige » : roulis et tangage libres, l'attitude reste quand on lâche le manche (tonneaux et loopings comptés). L'option « facile » redresse l'aigle toute seule.
