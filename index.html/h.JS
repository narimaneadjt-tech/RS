<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Calculateur Rs</title>
  <link rel="stylesheet" href="h.css">
</head>
<body>
  <header class="site-header">
    <a class="logo" href="#">MonSite</a>
    <nav class="nav">
      <a href="#calc">Calculateur</a>
    </nav>
  </header>

  <main class="container">
    <h1>Calculateur de Rs (solution gas-oil ratio)</h1>

    <form id="rs-form">
      <div class="row">
        <label>Pression P (psia)</label>
        <input type="number" id="P" value="1000" step="any" required>
      </div>

      <div class="row">
        <label>Température T (°F)</label>
        <input type="number" id="T" value="200" step="any" required>
      </div>

      <div class="row">
        <label>API (°API)</label>
        <input type="number" id="API" value="35" step="any" required>
      </div>

      <div class="row">
        <label>γg (densité spécifique du gaz, air=1)</label>
        <input type="number" id="g" value="0.65" step="any" required>
      </div>

      <div class="row">
        <label>Choix du modèle</label>
        <select id="model">
          <option value="standing">Standing (1947)</option>
          <option value="glaso">Glasø (1980)</option>
          <option value="almarhoun">Al-Marhoun (1988)</option>
          <option value="petrosky">Petrosky-Farshad (1993)</option>
        </select>
      </div>

      <div class="row">
        <button type="button" id="calc-btn">Calculer Rs</button>
      </div>
    </form>

    <div id="result" class="result"></div>
    <p class="note">Unité Rs : scf/STB. Les corrélations ont des plages d'applicabilité ; vérifier la pertinence pour ton huile. Sources : Standing, Glasø, Al-Marhoun, Petrosky-Farshad.  [oai_citation:1‡Bureau du Pétrole](https://petroleumoffice.com/doc/bubble-point-pressure-correlations)</p>
  </main>

  <script src="h.js" defer></script>
</body>
</html>

