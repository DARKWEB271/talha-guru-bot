const  { Telegraf } = require('telegraf');
const axios = require('axios');
const express = require('express');
const archiver = require('archiver');

// Tokens aur Config
const BOT_TOKEN = '8853893357:AAGxp9mEj1pNuzxjgB6rlA1SgAK-BSkUl1E';
const NETLIFY_TOKEN = 'nfp_cMyqhwqLCENpLAQAd1uzi1oeBgECrwu6fb2e';

let bot;
try {
    bot = new Telegraf(BOT_TOKEN);
} catch (e) {
    console.error("Bot initialization error:", e.message);
}

const userStates = {};
const app = express();
const PORT = process.env.PORT || 3000;

// Welcome Message
bot.start((ctx) => {
    try {
        const chatId = ctx.chat.id;
        userStates[chatId] = {}; 

        ctx.replyWithHTML(
            `⚡ <b>TALHA x GURU NETLIFY BUILDER</b> ⚡\n\n` +
            `Welcome! Main aap ki website ko instantly <b>Netlify</b> par deploy kar sakta hoon.\n\n` +
            `Shuru karne ke liye niche click karen! 👇`,
            {
                reply_markup: {
                    inline_keyboard: [
                        [{ text: "🚀 Create Netlify Site", callback_data: "start_build" }],
                        [
                            { text: "👑 Admin GURU", url: "https://t.me/itx_GuRu410" },
                            { text: "👑 Admin TALHA", url: "https://t.me/Itxtalha750" }
                        ]
                    ]
                }
            }
        ).catch(err => console.log("Telegram send error:", err.message));
    } catch (err) {
        console.log("Global start error:", err.message);
    }
});

bot.action('start_build', (ctx) => {
    try {
        const chatId = ctx.chat.id;
        if (!userStates[chatId]) userStates[chatId] = {};
        userStates[chatId].step = 'get_name';
        ctx.reply("Great! Sab se pehle apna Name send karen:").catch(e => console.log(e.message));
    } catch (err) {
        console.log(err.message);
    }
});

bot.on('text', async (ctx) => {
    try {
        const chatId = ctx.chat.id;
        const state = userStates[chatId];

        if (!state || !state.step) return;

        if (state.step === 'get_name') {
            state.name = ctx.message.text;
            state.step = 'get_bio';
            ctx.reply(`Hi ${state.name}! Ab apna attractive Bio (Description) send karen:`).catch(e => console.log(e.message));
        } 
        else if (state.step === 'get_bio') {
            state.bio = ctx.message.text;
            
            ctx.reply("⚡ TALHA x GURU power se aap ki site Netlify par deploy ho rahi hai... Please wait!").catch(e => console.log(e.message));

            const htmlContent = generateHTML(state.name, state.bio);
            
            // Yahan hum result check karenge
            const result = await deployToNetlifyZip(state.name, htmlContent);

            if (result.success) {
                ctx.replyWithHTML(
                    `🔥 <b>BOOM! Your Netlify Site is Live!</b> 🔥\n\n` +
                    `🔗 <b>Link:</b> ${result.url}`,
                    {
                        reply_markup: {
                            inline_keyboard: [
                                [{ text: "🌐 Open Website", url: result.url }],
                                [{ text: "💬 Contact Support", url: "https://t.me/itx_GuRu410" }]
                            ]
                        }
                    }
                ).catch(e => console.log(e.message));
            } else {
                // Agar fail hua to chat mein exact error dikhayega
                ctx.reply(`❌ Deployment Failed!\nℹ️ Reason: ${result.error}`).catch(e => console.log(e.message));
            }

            delete userStates[chatId];
        }
    } catch (globalTextErr) {
        console.log("Text handling error:", globalTextErr.message);
    }
});

function generateHTML(name, bio) {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${name} | Powered by TALHA x GURU</title>
        <style>
            body { background: #050508; color: #fff; font-family: Arial, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; position: relative; }
            .card { background: #0b0c10; border: 3px solid #00f0ff; box-shadow: 0 0 25px #00f0ff, inset 0 0 15px #ff007f; border-radius: 20px; padding: 40px; text-align: center; max-width: 350px; z-index: 2; }
            h1 { color: #ff007f; text-shadow: 0 0 10px #ff007f, 0 0 20px #ff007f; font-size: 2.5rem; margin-bottom: 5px; }
            p { color: #00f0ff; font-size: 1.2rem; text-shadow: 0 0 5px #00f0ff; }
            .brand { margin-top: 25px; font-weight: bold; background: linear-gradient(45deg, #ff007f, #00f0ff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
            .music-btn { margin-top: 15px; background: transparent; border: 2px solid #ff007f; color: #ff007f; padding: 8px 15px; border-radius: 5px; cursor: pointer; font-weight: bold; box-shadow: 0 0 10px #ff007f; transition: 0.3s; }
            .music-btn:hover { background: #ff007f; color: #fff; box-shadow: 0 0 20px #ff007f; }
        </style>
    </head>
    <body>
        <audio id="bg-music" loop>
            <source src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" type="audio/mp3">
        </audio>
        <div class="card">
            <h1>${name}</h1>
            <p>${bio}</p>
            <button class="music-btn" id="audio-toggle" onclick="toggleMusic()">🔊 Play Audio</button>
            <div class="brand">TALHA x GURU BUILDER</div>
        </div>
        <script>
            window.addEventListener('click', () => {
                const audio = document.getElementById('bg-music');
                if (audio.paused) {
                    audio.play().catch(e => console.log("Audio initialized."));
                    document.getElementById('audio-toggle').innerText = "⏸️ Pause Audio";
                }
            }, { once: true });
            function toggleMusic() {
                const audio = document.getElementById('bg-music');
                const btn = document.getElementById('audio-toggle');
                if (audio.paused) { audio.play(); btn.innerText = "⏸️ Pause Audio"; } 
                else { audio.pause(); btn.innerText = "🔊 Play Audio"; }
            }
        </script>
    </body>
    </html>`;
}

async function deployToNetlifyZip(username, htmlContent) {
    return new Promise(async (resolve) => {
        try {
            const cleanName = username.toLowerCase().replace(/[^a-z0-9]/g, '');
            const siteName = `tg-guru-${cleanName}-${Math.floor(Math.random() * 10000)}`;

            // 1. Site Creation Request
            const createSiteRes = await axios.post('https://api.netlify.com/api/v1/sites', {
                name: siteName
            }, {
                headers: { 'Authorization': `Bearer ${NETLIFY_TOKEN}` },
                timeout: 10000 // 10 seconds timeout
            });

            const siteId = createSiteRes.data.id;
            const deployUrl = createSiteRes.data.ssl_url || createSiteRes.data.url;

            // 2. Zip Creation
            const archive = archiver('zip', { zlib: { level: 9 } });
            const buffers = [];

            archive.on('data', (data) => buffers.push(data));
            archive.on('end', async () => {
                try {
                    const zipBuffer = Buffer.concat(buffers);
                    
                    // 3. Deploy Zip File Request
                    await axios.post(`https://api.netlify.com/api/v1/sites/${siteId}/deploys`, zipBuffer, {
                        headers: {
                            'Authorization': `Bearer ${NETLIFY_TOKEN}`,
                            'Content-Type': 'application/zip'
                        },
                        timeout: 15000 // 15 seconds timeout
                    });

                    resolve({ success: true, url: deployUrl });
                } catch (err) {
                    const errMsg = err.response ? `Deploy HTTP ${err.response.status}: ${JSON.stringify(err.response.data)}` : err.message;
                    resolve({ success: false, error: errMsg });
                }
            });

            archive.on('error', (err) => {
                resolve({ success: false, error: `Archiver Error: ${err.message}` });
            });

            archive.append(htmlContent, { name: 'index.html' });
            archive.finalize();

        } catch (error) {
            const errMsg = error.response ? `Site Creation HTTP ${error.response.status}: ${JSON.stringify(error.response.data)}` : error.message;
            resolve({ success: false, error: errMsg });
        }
    });
}

app.get('/', (req, res) => {
    res.send('<h1>System Active!</h1>');
});

app.listen(PORT, () => {
    console.log(`Express active on port ${PORT}`);
    bot.launch()
        .then(() => console.log("Bot Online! 🚀"))
        .catch(err => console.error("Telegram connection error:", err.message));
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
