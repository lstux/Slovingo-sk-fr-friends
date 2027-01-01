# Orol

Vol arcade (mode Voltige) au-dessus des Tatras, décor en Three.js. Servir le dossier en HTTP (`python3 -m http.server`) : les modules ne marchent pas en `file://`.

Sans `tatry.js`, les montagnes sont inventées. Pour le vrai relief des Hautes Tatras :

    python3 tools/tatry.py N49E020.hgt.zip      # tuile de https://sonny.4lima.de (CC BY 4.0), numpy requis

puis commiter `tatry.js` (il est chargé automatiquement) et citer la source à l'écran.

Idées suivantes : mode Combat (drones venus de l'est), niveau 2 au Slovenský raj.
