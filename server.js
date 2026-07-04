const { Telegraf } = require('telegraf');
const axios = require('axios');
const express = require('express'); // Port fix karne ke liye express import kiya

// Tokens aur Config
const BOT_TOKEN = '8853893357:AAGxp9mEj1pNuzxjgB6rlA1SgAK-BSkUl1E';
const NETLIFY_TOKEN = 'nfp_cMyqhwqLCENpLAQAd1uzi1oeBgECrwu6fb2e';

const bot = new Telegraf(BOT_TOKEN);
const userStates = {};

const app = express();
const PORT = process.env.PORT || 3000;

// Stylish Neon Welcome Message with Admin Credits
bot.start((ctx) => {
    const chatId = ctx.chat.id;
    userStates[chatId] = {}; 

    ctx.replyWithMarkdownV2(
        `⚡ *TALHA x GURU NETLIFY BUILDER* ⚡\n\n` +
        `Welcome\! Main aap ki website ko instantly *Netlify* par deploy kar sakta hoon\.\n\n` +
        `Shuru karne ke liye niche click karen\!\👇`,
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
    );
});

bot.action('start_build', (ctx) => {
    const chatId = ctx.chat.id;
    userStates[chatId].step = 'get_name';
    ctx.reply("Great! Sab se pehle apna Name send karen:");
});

bot.on('text', async (ctx) => {
    const chatId = ctx.chat.id;
    const state = userStates[chatId];

    if (!state || !state.step) return;

    if (state.step === 'get_name') {
        state.name = ctx.message.text;
        state.step = 'get_bio';
        ctx.reply(`Hi ${state.name}! Ab apna attractive Bio (Description) send karen:`);
    } 
    else if (state.step === 'get_bio') {
        state.bio = ctx.message.text;
        
        ctx.reply("⚡ TALHA x GURU power se aap ki site Netlify par deploy ho rahi hai... Please wait!");

        // HTML code generation with beautiful neon look & background music
        const htmlContent = generateHTML(state.name, state.bio);

        // Netlify standard API deployment
        const liveUrl = await deployToNetlify(state.name, htmlContent);

        if (liveUrl) {
            ctx.replyWithMarkdownV2(
                `🔥 *BOOM\! Your Netlify Site is Live\!* 🔥\n\n` +
                `🔗 *Link:* ${liveUrl.replace(/\./g, '\\.')}`,
                {
                    reply_markup: {
                        inline_keyboard: [
                            [{ text: "🌐 Open Website", url: liveUrl }],
                            [{ text: "💬 Contact Support", url: "https://t.me/itx_GuRu410" }]
                        ]
                    }
                }
            );
        } else {
            ctx.reply("❌ Deployment failed! Kuch technical error aaya hai, please baad mein try karen.");
        }

        delete userStates[chatId];
    }
});

// Beautiful Rainbow/Neon UI Custom Style with Autoplay-Bypass Background Music
function generateHTML(name, bio) {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${name} | Powered by TALHA x GURU</title>
        <style>
            body {
                background: #050508;
                color: #fff;
                font-family: Arial, sans-serif;
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
                margin: 0;
                position: relative;
            }
            .card {
                background: #0b0c10;
                border: 3px solid #00f0ff;
                box-shadow: 0 0 25px #00f0ff, inset 0 0 15px #ff007f;
                border-radius: 20px;
                padding: 40px;
                text-align: center;
                max-width: 350px;
                z-index: 2;
            }
            h1 {
                color: #ff007f;
                text-shadow: 0 0 10px #ff007f, 0 0 20px #ff007f;
                font-size: 2.5rem;
                margin-bottom: 5px;
            }
            p {
                color: #00f0ff;
                font-size: 1.2rem;
                text-shadow: 0 0 5px #00f0ff;
            }
            .brand {
                margin-top: 25px;
                font-weight: bold;
                background: linear-gradient(45deg, #ff007f, #00f0ff);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
            }
            /* Glowing Audio Controls */
            .music-btn {
                margin-top: 15px;
                background: transparent;
                border: 2px solid #ff007f;
                color: #ff007f;
                padding: 8px 15px;
                border-radius: 5px;
                cursor: pointer;
                font-weight: bold;
                box-shadow: 0 0 10px #ff007f;
                transition: 0.3s;
            }
            .music-btn:hover {
                background: #ff007f;
                color: #fff;
                box-shadow: 0 0 20px #ff007f;
            }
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
            // Screen par pehli baar kahin bhi click hotay hi music baj uthega
            window.addEventListener('click', () => {
                const audio = document.getElementById('bg-music');
                if (audio.paused) {
                    audio.play().catch(e => console.log("Audio presentation initialized."));
                    document.getElementById('audio-toggle').innerText = "⏸️ Pause Audio";
                }
            }, { once: true });

            function toggleMusic() {
                const audio = document.getElementById('bg-music');
                const btn = document.getElementById('audio-toggle');
                if (audio.paused) {
                    audio.play();
                    btn.innerText = "⏸️ Pause Audio";
                } else {
                    audio.pause();
                    btn.innerText = "🔊 Play Audio";
                }
            }
        </script>
    </body>
    </html>`;
}

// Netlify Direct Deployment Logic
async function deployToNetlify(username, htmlContent) {
    try {
        const cleanName = username.toLowerCase().replace(/[^a-z0-9]/g, '');
        const siteName = `tg-guru-${cleanName}-${Math.floor(Math.random() * 10000)}`;

        // 1. Create a new site on Netlify
        const createSiteRes = await axios.post('https://api.netlify.com/api/v1/sites', {
            name: siteName
        }, {
            headers: { 'Authorization': `Bearer ${NETLIFY_TOKEN}` }
        });

        const siteId = createSiteRes.data.id;
        const deployUrl = createSiteRes.data.ssl_url || createSiteRes.data.url;

        // 2. Deploy index.html to the created site
        await axios.post(`https://api.netlify.com/api/v1/sites/${siteId}/deploys`,  
            {
                files: {
                    "index.html": Buffer.from(htmlContent).toString('base64') 
                }
            }, 
            {
                headers: { 
                    'Authorization': `Bearer ${NETLIFY_TOKEN}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return deployUrl;
    } catch (error) {
        console.error("Netlify Deploy Error:", error.response ? error.response.data : error.message);
        return null;
    }
}

// Dummy server endpoint Render ke status checks ko satisfy karne ke liye
app.get('/', (req, res) => {
    res.send('<h1>TALHA x GURU Web Builder Platform is active and binding successfully!</h1>');
});

// Server binding logic aur bot execution initialization
app.listen(PORT, () => {
    console.log(`Express engine successfully bound to port ${PORT}`);
    bot.launch().then(() => console.log("TALHA x GURU Netlify Bot is Online! 🚀"));
});
