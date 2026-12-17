import { chromium } from "playwright";

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
page.on("console", (msg) => {
  if (msg.type() === "error") console.log("CONSOLE", msg.text());
});

async function shot(name) {
  await page.screenshot({ path: `/tmp/${name}.png` });
}

async function advanceUntil(pred, max = 80) {
  for (let i = 0; i < max; i++) {
    if (await pred()) return true;
    const cont = page.getByText("Click to continue", { exact: true });
    if (await cont.count()) {
      await cont.click();
      await page.waitForTimeout(20);
      continue;
    }
    await page.waitForTimeout(40);
  }
  return false;
}

const btn = (re) => page.getByRole("button", { name: re });

await page.goto("http://127.0.0.1:8080/", { waitUntil: "networkidle" });
await shot("m-title");
await btn(/Clock in/).click();
await page.waitForTimeout(400);
await shot("m-ch1");

await advanceUntil(() => btn(/Who are you/).count());
await btn(/Who are you/).click();
await advanceUntil(() => btn(/take the shift/i).count());
await btn(/take the shift/i).click();
await advanceUntil(() => btn(/^Continue$/).count());
await shot("m-card");
await btn(/^Continue$/).click();
await page.waitForTimeout(200);
await shot("m-ch2");

await advanceUntil(() => btn(/Try the door/).count());
await btn(/Try the door/).click();
await page.waitForTimeout(200);
console.log("AFTER DOOR", (await page.locator("body").innerText()).slice(0, 700));
await shot("m-door");

const reachedLobby = await advanceUntil(() => btn(/Use the computer|Let Pugalisiose negotiate/).count(), 30);
console.log("reached", reachedLobby, (await page.locator(".choices").innerText().catch(() => "no choices")).slice(0, 300));
await shot("m-lobby");

if (await btn(/negotiate/).count()) {
  await btn(/negotiate/).click();
  await advanceUntil(() => btn(/Use the computer/).count(), 30);
}

if (await btn(/Use the computer/).count()) {
  await btn(/Use the computer/).click();
  await advanceUntil(() => page.locator("input").count());
  await page.locator("input").fill("pugalisiose");
  await btn(/^Enter$/).click();
  await advanceUntil(() => btn(/Take the reel/).count());
  await shot("m-reel");
  await btn(/Take the reel/).click();
  await advanceUntil(() => btn(/^Continue$/).count());
  await btn(/^Continue$/).click();
  await page.waitForTimeout(400);
  const audios = await page.evaluate(() => [...document.querySelectorAll("audio")].map((a) => ({ src: a.src, paused: a.paused })));
  console.log("audios", audios);
  await shot("m-ch3");
  await advanceUntil(() => btn(/That's a cut/).count());
  await btn(/That's a cut/).click();
  await advanceUntil(() => btn(/^Continue$/).count());
  await btn(/^Continue$/).click();
  await page.waitForTimeout(300);
  await shot("m-ch4");
  const gates = [/Duck the cables/, /Tip the vending|Throw the historic/, /Kill the light/, /Follow Pugalisiose/, /The metal pipe/, /negotiate with the lock/];
  for (const gate of gates) {
    const ok = await advanceUntil(() => btn(gate).count(), 25);
    if (!ok) {
      console.log("FAIL", gate, (await page.locator("body").innerText()).slice(0, 400));
      await shot("m-fail");
      break;
    }
    await btn(gate).first().click();
  }
  if (await advanceUntil(() => btn(/^Continue$/).count(), 20)) {
    await shot("m-card4");
    await btn(/^Continue$/).click();
    await advanceUntil(() => btn(/allowed to end/).count());
    await shot("m-ch5");
    await btn(/allowed to end/).click();
    if (await advanceUntil(() => btn(/Back to the poster/).count(), 25)) {
      await shot("m-end");
      console.log("ENDING OK");
      const overflow = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth,
        sh: document.documentElement.scrollHeight,
        ih: window.innerHeight,
      }));
      console.log("overflow", overflow);
    } else console.log("FAIL end");
  }
}

await page.setViewportSize({ width: 1280, height: 800 });
await page.goto("http://127.0.0.1:8080/", { waitUntil: "networkidle" });
await shot("d-title");
await browser.close();
