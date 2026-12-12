const http = require('http');
const {
    Client,
    GatewayIntentBits,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelType,
    PermissionsBitField
} = require('discord.js');
const { joinVoiceChannel, getVoiceConnection } = require('@discordjs/voice');

// Render'ın portunu dinlemek için ufak web sunucusu
const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Flawless bot aktif!');
}).listen(PORT, () => {
    console.log(`🌐 Web sunucusu aktif (${PORT}).`);
});

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates
    ]
});

// ================= AYARLAR =================
const CONFIG = {
    PREFIX: '!',
    KLAN_ISMI: 'Flawless',
    TICKET_KATEGORI_ID: '1525904683095294045',
    TICKET_SORUMLUSU_ROL_ID: '1580286286118396004',
    BANNER_URL: 'https://i.imgur.com/ORNEK_FLAWLESS_BANNER.png',
    SES_KANALI_ID: '1566865491614634012',
    YEDEK_KAYNAK_ROL_ID: '1580281968363442387',
    YEDEK_VERILECEK_ROL_ID: '1580292507378389064',
    YEDEK_YEDEK_KAYNAK_ROL_ID: '1580292507378389064',
    YEDEK_YEDEK_VERILECEK_ROL_ID: '1580659480796987533'
};

// Her bilette kimin üstlendiğini tutmak için kayıt
const ustlenilenBiletler = new Map();
// ===========================================

function seseBaglan(guild) {
    try {
        const channel = guild.channels.cache.get(CONFIG.SES_KANALI_ID);
        if (!channel || channel.type !== ChannelType.GuildVoice) {
            console.log('⚠️ 7/24 ses kanalı bulunamadı veya ses kanalı değil.');
            return;
        }

        joinVoiceChannel({
            channelId: channel.id,
            guildId: guild.id,
            adapterCreator: guild.voiceAdapterCreator,
            selfMute: true,
            selfDeaf: false
        });
        console.log(`🔊 7/24 ses kanalına bağlanıldı: ${channel.name}`);
    } catch (err) {
        console.error('❌ Ses kanalına bağlanırken hata:', err.message);
    }
}

client.once('ready', async () => {
    console.log(`✅ ${client.user.tag} aktif! ${CONFIG.KLAN_ISMI} sistemleri hazır!`);

    for (const [, guild] of client.guilds.cache) {
        seseBaglan(guild);
    }
});

client.on('error', (err) => {
    console.error('❌ Discord Client Hatası:', err);
});

client.on('voiceStateUpdate', (oldState, newState) => {
    if (newState.member && newState.member.id === client.user.id) {
        const connection = getVoiceConnection(newState.guild.id);
        if (!newState.channelId || (newState.channelId !== CONFIG.SES_KANALI_ID && !connection)) {
            setTimeout(() => seseBaglan(newState.guild), 2000);
        }
    }
});

client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.guild) return;
    if (!message.content.startsWith(CONFIG.PREFIX)) return;

    const args = message.content.slice(CONFIG.PREFIX.length).trim().split(/ +/);
    const command = args.shift()?.toLowerCase();

    // 1. TICKET PANELİ (!ticketkur)
    if (command === 'ticketkur') {
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return message.reply('❌ Bu komutu kullanmak için **Yönetici** yetkisine sahip olmalısın.');
        }

        const panelEmbed = new EmbedBuilder()
            .setColor('#8B0000')
            .setTitle(`🏆 ${CONFIG.KLAN_ISMI} | Destek Merkezi`)
            .setDescription(
                `Merhaba! **${CONFIG.KLAN_ISMI}** destek sistemine hoş geldin.\n` +
                `Destek talebi oluşturmak için aşağıdaki menüden sana uygun kategoriyi seçebilirsin.\n\n` +
                `> ⚠️ *Gereksiz yere talep açmak yaptırım sebebidir.*`
            )
            .setImage(CONFIG.BANNER_URL)
            .setFooter({ text: `${CONFIG.KLAN_ISMI} Destek Sistemi`, iconURL: message.guild.iconURL() })
            .setTimestamp();

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('flawless_ticket_menu')
            .setPlaceholder('Seçim yapın...')
            .addOptions([
                {
                    label: 'Klan Alım',
                    description: 'Klan alım işlemleri için başvuru desteği',
                    value: 'klan-alim',
                    emoji: '⚔️'
                },
                {
                    label: 'Gear Destek',
                    description: 'Gear ve ekipman desteği',
                    value: 'gear-destek',
                    emoji: '🛡️'
                },
                {
                    label: 'Merge',
                    description: 'Merge işlemleri hakkında destek',
                    value: 'merge',
                    emoji: '🔗'
                },
                {
                    label: 'Reklam ve İşbirliği',
                    description: 'Reklam ve işbirliği teklifleri için',
                    value: 'reklam-isbirligi',
                    emoji: '🤝'
                },
                {
                    label: 'Partnerlik',
                    description: 'Partnerlik teklifleri ve görüşmeleri',
                    value: 'partnerlik',
                    emoji: '🤝'
                },
                {
                    label: 'Çekiliş',
                    description: 'Çekiliş ödülleri ve teslimat işlemleri',
                    value: 'cekilis',
                    emoji: '🎁'
                },
                {
                    label: 'Diğer',
                    description: 'Diğer tüm soru ve talepleriniz için',
                    value: 'diger',
                    emoji: '📌'
                }
            ]);

        const row = new ActionRowBuilder().addComponents(selectMenu);

        await message.delete().catch(() => {});
        await message.channel.send({ embeds: [panelEmbed], components: [row] });
    }

    // 2. YEDEK ROL VERME (!yedekrol) - Etiketsiz çıktı
    if (command === 'yedekrol') {
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return message.reply('❌ Bu komutu sadece **Yöneticiler** kullanabilir.');
        }

        const kaynakRol = message.guild.roles.cache.get(CONFIG.YEDEK_KAYNAK_ROL_ID);
        const verilecekRol = message.guild.roles.cache.get(CONFIG.YEDEK_VERILECEK_ROL_ID);

        if (!kaynakRol || !verilecekRol) {
            return message.reply(
                `❌ Rollerden biri veya ikisi sunucuda bulunamadı.\n` +
                `Kaynak Rol (\`${CONFIG.YEDEK_KAYNAK_ROL_ID}\`): ${kaynakRol ? 'Var' : 'Yok'}\n` +
                `Verilecek Rol (\`${CONFIG.YEDEK_VERILECEK_ROL_ID}\`): ${verilecekRol ? 'Var' : 'Yok'}`
            );
        }

        if (verilecekRol.position >= message.guild.members.me.roles.highest.position) {
            return message.reply('❌ Vereceğim rol benim en yüksek rolümden yukarıda veya aynı seviyede. Bot rolünü üste taşıman gerekiyor.');
        }

        const durumMesaji = await message.reply('⏳ Roldeki üyeler taranıyor ve yedek rol veriliyor...');
        await message.guild.members.fetch();

        const hedefUyeler = message.guild.members.cache.filter(member =>
            !member.user.bot && member.roles.cache.has(CONFIG.YEDEK_KAYNAK_ROL_ID)
        );

        if (hedefUyeler.size === 0) {
            return durumMesaji.edit(`⚠️ **${kaynakRol.name}** rolünde hiçbir üye bulunamadı.`);
        }

        let verilenSayisi = 0;
        let zatenVarSayisi = 0;
        let hataSayisi = 0;

        for (const [, member] of hedefUyeler) {
            if (member.roles.cache.has(CONFIG.YEDEK_VERILECEK_ROL_ID)) {
                zatenVarSayisi++;
                continue;
            }

            try {
                await member.roles.add(CONFIG.YEDEK_VERILECEK_ROL_ID, `${CONFIG.KLAN_ISMI} !yedekrol komutu`);
                verilenSayisi++;
                await new Promise(resolve => setTimeout(resolve, 250));
            } catch (err) {
                console.error(`Rol verilemedi (${member.user.tag}):`, err.message);
                hataSayisi++;
            }
        }

        await durumMesaji.edit(
            `✅ **${CONFIG.KLAN_ISMI} Yedek Rol İşlemi Tamamlandı!**\n` +
            `📌 Kaynak Rol: **${kaynakRol.name}**\n` +
            `🎖️ Verilen Rol: **${verilecekRol.name}**\n` +
            `➕ Yeni Verilen: **${verilenSayisi}** üye\n` +
            `✔️ Zaten Sahip Olan: **${zatenVarSayisi}** üye\n` +
            `❌ Hata Oluşan: **${hataSayisi}** üye`
        );
    }

    // 3. YEDEK YEDEK ROL VERME (!yedekyedek) - Etiketsiz çıktı
    if (command === 'yedekyedek') {
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return message.reply('❌ Bu komutu sadece **Yöneticiler** kullanabilir.');
        }

        const kaynakRol = message.guild.roles.cache.get(CONFIG.YEDEK_YEDEK_KAYNAK_ROL_ID);
        const verilecekRol = message.guild.roles.cache.get(CONFIG.YEDEK_YEDEK_VERILECEK_ROL_ID);

        if (!kaynakRol || !verilecekRol) {
            return message.reply(
                `❌ Rollerden biri veya ikisi sunucuda bulunamadı.\n` +
                `Kaynak Rol (\`${CONFIG.YEDEK_YEDEK_KAYNAK_ROL_ID}\`): ${kaynakRol ? 'Var' : 'Yok'}\n` +
                `Verilecek Rol (\`${CONFIG.YEDEK_YEDEK_VERILECEK_ROL_ID}\`): ${verilecekRol ? 'Var' : 'Yok'}`
            );
        }

        if (verilecekRol.position >= message.guild.members.me.roles.highest.position) {
            return message.reply('❌ Vereceğim rol benim en yüksek rolümden yukarıda veya aynı seviyede. Bot rolünü üste taşıman gerekiyor.');
        }

        const durumMesaji = await message.reply('⏳ Roldeki üyeler taranıyor ve rol veriliyor...');
        await message.guild.members.fetch();

        const hedefUyeler = message.guild.members.cache.filter(member =>
            !member.user.bot && member.roles.cache.has(CONFIG.YEDEK_YEDEK_KAYNAK_ROL_ID)
        );

        if (hedefUyeler.size === 0) {
            return durumMesaji.edit(`⚠️ **${kaynakRol.name}** rolünde hiçbir üye bulunamadı.`);
        }

        let verilenSayisi = 0;
        let zatenVarSayisi = 0;
