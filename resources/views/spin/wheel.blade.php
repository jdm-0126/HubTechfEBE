<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Spin the Wheel</title>
    @viteReactRefresh
    @vite('resources/js/app.jsx')
</head>
<body>
  <div id="spin-wheel-root"
       data-prizes='@json($prizes)'
       data-has-spun='@json(optional($spin ?? null)->spun_at !== null)'
  ></div>
</body>
</html>
