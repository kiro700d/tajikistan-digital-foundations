// Анимация идёт всегда. Чтобы выключить её на всём сайте, поставьте false.
{
  const ANIMATION = true;
  document.documentElement.classList.toggle('still', !ANIMATION);
  window.calm = { matches: !ANIMATION };
}
