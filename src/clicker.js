// Runs inside the game page (injected by run.js). Every click prints "[click] ..." to the console.
let lastFillClick = 0;
let tricksPending = false;
let tricksTimer = null;

let cleanNextClick = 0;
let nextFillCheck = 0;
let nextActionAt = 0;
let resumeAt = 0;

let nextRefreshClick = Date.now() + 5000 + Math.random() * 55000;

const randomDelay = () => 5000 + Math.random() * 10000;
const randomRefreshDelay = () => 5000 + Math.random() * 55000;

const press = (b, name) => {
  b.click();
  console.log(`[click] ${name}`);
};

const find = n =>
  [...document.querySelectorAll('button')]
    .find(b => b.textContent.toLowerCase().includes(n));

const isReady = b =>
  b?.querySelector('small')?.textContent.trim() === 'READY';

const canClick = () =>
  !document.hidden && Date.now() >= nextActionAt;

// Pause automation when switching tabs or minimizing
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (tricksTimer) clearTimeout(tricksTimer);

    tricksTimer = null;
    tricksPending = false;
    cleanNextClick = 0;
    nextFillCheck = 0;
  } else {
    resumeAt = Date.now() + 3000;
    nextActionAt = resumeAt;
  }
});

setInterval(() => {
  const now = Date.now();

  if (document.hidden || now < resumeAt) return;

  // Renew Set - random 5 seconds to 1 minute
  const refresh = document.querySelector('#refresh-btn');

  if (
    refresh &&
    !refresh.disabled &&
    now >= nextRefreshClick &&
    canClick()
  ) {
    press(refresh, 'Renew Set');

    nextRefreshClick = now + randomRefreshDelay();
    nextActionAt = now + 1500;
  }

  const bass = find('drop the bass');
  const tricks = find('bar tricks');

  // Drop the Bass + delayed Bar Tricks
  if (!tricksPending && isReady(bass) && canClick()) {
    const tricksReady = isReady(tricks);

    press(bass, 'Drop the Bass');
    nextActionAt = now + 2000;

    if (tricksReady) {
      tricksPending = true;

      tricksTimer = setTimeout(() => {
        if (!document.hidden) {
          const currentTricks = find('bar tricks');

          if (isReady(currentTricks)) {
            press(currentTricks, 'Bar Tricks');
            nextActionAt = Date.now() + 1000;
          }
        }

        tricksPending = false;
        tricksTimer = null;
      }, 2000);
    }
  }

  // Clean Club - random 5 to 15 seconds
  const clean = find('clean club');

  if (clean && !clean.disabled) {
    if (!cleanNextClick) {
      cleanNextClick = now + randomDelay();
    }

    if (now >= cleanNextClick && canClick()) {
      press(clean, 'Clean Club');
      nextActionAt = now + 1500;
      cleanNextClick = 0;
    }
  } else {
    cleanNextClick = 0;
  }

  // Fill All
  const fill = find('fill all');
  const stockFill = document.querySelector('#stock-fill');
  const percentage = parseFloat(stockFill?.style.width);

  if (
    fill &&
    !fill.disabled &&
    !isNaN(percentage) &&
    now - lastFillClick >= 30000 &&
    canClick()
  ) {
    // 94% or below: Always fill
    if (percentage <= 94) {
      press(fill, `Fill All (stock ${percentage}%)`);
      lastFillClick = now;
      nextActionAt = now + 1500;
      nextFillCheck = 0;
    }

    // 95-100%: Random 20% chance
    else if (percentage <= 100) {
      if (!nextFillCheck) {
        nextFillCheck = now + randomDelay();
      }

      if (now >= nextFillCheck) {
        if (Math.random() < 0.20) {
          press(fill, `Fill All (stock ${percentage}%)`);
          lastFillClick = now;
          nextActionAt = now + 1500;
        }

        nextFillCheck = now + randomDelay();
      }
    }
  } else if (isNaN(percentage) || percentage < 0 || percentage > 100) {
    nextFillCheck = 0;
  }

}, 500);
