import puppeteer from "puppeteer";
import { connect } from "../db/mongo.js";

let browser = null;
let page = null;
let loggedIn = false;

const sleep = (ms) => new Promise(res => setTimeout(res, ms));

// export async function loginToSite(bets) {
//   if (!bets || bets.length === 0) return;

//   try {
//     if (!browser) {
//       browser = await puppeteer.launch({ headless: false, args: ["--no-sandbox"], defaultViewport: null });
//       page = await browser.newPage();
//       page.setDefaultTimeout(60000);
//       page.setDefaultNavigationTimeout(60000);
//       await page.goto("https://www.lotus7book.com/d/index.html#/home", { waitUntil: "domcontentloaded" });
//       console.log("✅ Browser opened for Lotus automation");
//     }

//     if (!loggedIn) {
//       // Login
//       await page.type('input[placeholder="User Name"]', 'ssy2', { delay: 100 });
//       await page.type('input[placeholder="Password"]', 'Pave@1877', { delay: 100 });
//       await page.click('button.btn-login');
//       await page.waitForNavigation({ waitUntil: "networkidle2" });
//       loggedIn = true;
//       console.log("✅ Logged in successfully to Lotus");
//     }

//     for (const bet of bets) {
//       const stakeAmount = bet.sizeMatched.toString();

//       await page.type('input[name^="stakeRef_"]', stakeAmount, { delay: 100 });
//       await page.click('button[type="submit"].apl-btn-primary');
//       await sleep(1000);

//       console.log(`💰 Bet attempted: ${bet.selectionName}`);
//     }
//   } catch (err) {
//     console.error("❌ Puppeteer automation error:", err.message);
//   }
// }



async function startBrowserAndLogin() {
  if (!browser) {
    browser = await puppeteer.launch({
      headless: false,
      defaultViewport: null,
      args: ['--start-maximized']
    });
    page = await browser.newPage();
  }

  if (!loggedIn) {
    await page.goto('https://www.lotus7book.com/d/index.html#/home', { waitUntil: 'networkidle2' });

    // Handle New Version modal
    await sleep(500);
    const newVersionModal = await page.$('.new-version');
    if (newVersionModal) {
      console.log('🟡 Clicking "Later" on New Version modal...');
      await page.click('.new-version .later');
      await sleep(300);
    }

    // Login steps
    await page.waitForSelector('.login', { visible: true });
    await page.click('.login');

    await page.waitForSelector('#modal-component-wrap', { visible: true });
    await page.type('input[placeholder="User Name"]', 'ssy2', { delay: 100 });
    await page.type('input[placeholder="Password"]', 'Pave@1877', { delay: 100 });
    await page.click('button.btn-login');

    await page.waitForNavigation({ waitUntil: 'networkidle2' });

    loggedIn = true;
    console.log('✅ Logged in successfully');
  }
}

async function navigateToCricket() {
  await page.waitForSelector('nav.sport-menu', { visible: true });
  await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('nav.sport-menu a'));
    const cricketLink = links.find(link => link.textContent.trim() === 'Cricket');
    if (cricketLink) cricketLink.click();
  });
  await page.waitForSelector('tr.ng-scope', { visible: true });
}

export const loginToSite = async (bets) => {
  try {
    await startBrowserAndLogin();
    await navigateToCricket();

    for (const bet of bets) {
      const eventName = bet.eventName.trim();
      const selection = bet.selectionName.trim();
      const stakeAmount = bet.sizeMatched.toString();
      const side = bet.side === 0 ? 'back' : 'lay';
      // const side = bet.side === 0 ? 'lay' : 'back';


      console.log(`🟢 Attempting bet for: ${eventName} - ${selection} [${side}]`);

      // const matchClicked = await page.evaluate((eventName, side) => {
      //   const rows = Array.from(document.querySelectorAll('tr.ng-scope'));
      //   for (const row of rows) {
      //     const matchLink = row.querySelector('a.event-name');
      //     if (!matchLink) continue;
      //     const text = matchLink.textContent.trim();
      //     console.log(matchLink,"matchLink");
      //     if (text.toLowerCase().includes(eventName.toLowerCase())) {
      //       const buttons = row.querySelectorAll(`td.${side}`);
      //       if (buttons.length > 0) {
      //         buttons[0].click();
      //         return true;
      //       }
      //     }
      //   }
      //   return false;
      // }, eventName, side);

      // const eventName = "Trinbago Knight Riders v Guyana Amazon Warriors";
      // const selectionName = "Guyana Amazon Warriors W";

      function normalize(str) {
        return str.toLowerCase().replace(/\b(women|w)\b/gi, '').trim();
      }

      const parts = eventName.split('v').map(p => normalize(p));
      const selNameNorm = normalize(selection);

      console.log(parts);         // ['trinbago knight riders', 'guayana amazon warriors']
      console.log(selNameNorm);   // 'guayana amazon warriors'
      let partIndex = -1;  // -1 means not found

      if (parts[0].includes(selNameNorm)) {
        partIndex = 0;
      } else if (parts[1].includes(selNameNorm)) {
        partIndex = 1;
      }

      console.log('Selection appears in part:', partIndex);


      const matchClicked = await page.evaluate((parts, side, partIndex) => {
        const rows = Array.from(document.querySelectorAll('tr.ng-scope'));
        for (const row of rows) {
          const matchLink = row.querySelector('a.event-name');
          if (!matchLink) continue;

          const text = matchLink.textContent.trim().toLowerCase();

          if (!(text.includes(parts[0]) && text.includes(parts[1]))) continue;

          // Get all back and lay buttons in order
          const buttons = row.querySelectorAll('td.back, td.lay');

          console.log(`🟠 Found ${buttons.length} buttons for match "${text}"`);

          // Calculate which button index to click based on side and partIndex
          // buttons layout: [back1, lay1, back2, lay2]
          // side=0 (back), side=1 (lay)
          // partIndex=0 or 1

          let buttonIndex;
          if (partIndex === 0) {
            buttonIndex = side === 0 ? 1 : 0;
          } else if (partIndex === 1) {
            buttonIndex = side === 0 ? 3 : 2;
          } else {
            console.log('⚠️ Invalid partIndex:', partIndex);
            return false;
          }

          if (buttons[buttonIndex]) {
            buttons[buttonIndex].click();
            console.log(`🟢 Clicked button[${buttonIndex}] for "${text}"`);
            return true;
          } else {
            console.log(`⚠️ Button[${buttonIndex}] not found for "${text}"`);
          }
        }
        console.log(`🔴 No match found for parts: ${parts.join(' v ')}`);
        return false;
      }, parts, side, partIndex);



      if (!matchClicked) {
        console.log(`❌ Could not find match for: ${eventName}`);
        continue;
      }

      console.log(`✅ Clicked ${side} for ${eventName}`);

      await page.waitForSelector('.betslip.ng-isolate-scope.has-bets', { visible: true });

      // Clear stake input
      await page.evaluate(() => {
        const input = document.querySelector('input[name^="stakeRef_"]');
        if (input) input.value = '';
      });

      await page.type('input[name^="stakeRef_"]', stakeAmount, { delay: 100 });
      await sleep(2000);

      // Click "Place Bet"
      await page.click('button[type="submit"].apl-btn-primary');

      // Try to detect confirmation modal
      let confirmationVisible = false;
      try {
        await page.waitForSelector('.confirmation-content', { visible: true, timeout: 4000 });
        confirmationVisible = true;
      } catch (e) {
        console.log(`⚠️ Bet failed for: ${selection} @ ${bet.price}. Attempting to clean up...`);

        // Look for error or fail messages
        const errorVisible = await page.$('.fail-messages, .error');
        if (errorVisible) {
          const removeBtn = await page.$('button.apl-btn-remove');
          if (removeBtn) {
            await removeBtn.click();
            console.log(`🧹 Removed failed bet from slip: ${selection}`);
            await sleep(2000);
          }
        }

        continue; // Move to next bet
      }

      if (confirmationVisible) {
        await page.click('.confirmation-content button.apl-btn-update');
        await sleep(2000);
        console.log(`💰 Bet placed: ${selection} @ ${bet.price} for ${stakeAmount}`);
      }

      // Wait before moving to next bet
      await sleep(2000);
    }
    await browser.close();
    console.log('✅ All bets attempted.');

  } catch (err) {
    console.error('❌ Puppeteer error:', err.message);
  }
};

const closeBrowser = async () => {
  if (browser) {
    await browser.close();
    browser = null;
    page = null;
    loggedIn = false;
    console.log('🛑 Browser closed');
  }
};

export async function saveOrUpdateBets(bets) {
  const db = await connect();
  const betsCol = db.collection("bets");

  for (const bet of bets) {
    await betsCol.updateOne({ apolloBetId: bet.apolloBetId }, { $set: bet }, { upsert: true });
  }
}
