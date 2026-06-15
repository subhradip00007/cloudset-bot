// ============================================================
//  CLOUDREST MOD APPLICATION BOT
//  discord.js v14
// ============================================================

require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
} = require("discord.js");

const { hasSession, createSession, deleteSession } = require("./src/sessionManager");
const { sendQuestion } = require("./src/questionSender");

// ── Client setup ──────────────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.DirectMessageReactions,
    GatewayIntentBits.GuildMessageTyping,
  ],
  partials: [Partials.Channel, Partials.Message, Partials.Reaction],
});

// ── Bot Ready ─────────────────────────────────────────────
client.once("ready", async () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  client.user.setActivity("Cloudrest Applications", { type: 3 }); // "Watching"
});

// ── Handle interactions ───────────────────────────────────
client.on("interactionCreate", async (interaction) => {

  // ── Apply button clicked ──────────────────────────────
  if (interaction.isButton() && interaction.customId === "open_application") {
    const userId = interaction.user.id;

    // Already in an active session?
    if (hasSession(userId)) {
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xfee75c)
            .setDescription("⚠️ You already have an **active application** in your DMs! Please finish it before starting a new one."),
        ],
        ephemeral: true,
      });
    }

    // Try opening DM
    let dmChannel;
    try {
      dmChannel = await interaction.user.createDM();
      await dmChannel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(0x5865f2)
            .setTitle("👋 Welcome to the Cloudrest Mod Application!")
            .setDescription(
              "Thank you for your interest in becoming a **Cloudrest Moderator**!\n\n" +
              "Here's what to expect:\n" +
              "• **19 questions** across 4 sections\n" +
              "• You have **5 minutes** per question\n" +
              "• Some questions are multiple choice, others require written answers\n" +
              "• Your application will be reviewed within **5 days**\n\n" +
              "**Take your time and be thorough. Good luck! 🍀**\n\n" +
              "_Starting in 3 seconds..._"
            )
            .setTimestamp(),
        ],
      });
    } catch (err) {
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xed4245)
            .setDescription(
              "❌ I couldn't send you a DM! Please **enable DMs from server members**:\n" +
              "> User Settings → Privacy & Safety → Allow direct messages from server members"
            ),
        ],
        ephemeral: true,
      });
    }

    // Acknowledge the button click
    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x57f287)
          .setDescription("✅ Application started! **Check your DMs** to begin."),
      ],
      ephemeral: true,
    });

    // Fetch guild member for metadata
    const guild = interaction.guild;
    const guildMember = await guild.members.fetch(userId).catch(() => null);

    // Create session
    createSession(userId, { guildMember });

    // Small delay then start questions
    setTimeout(async () => {
      await sendQuestion(dmChannel, userId, client);
    }, 3000);
  }
});

// ── Handle DM messages (for text answers) ────────────────
client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  if (message.guild) return; // Only handle DMs here

  // If user sends a DM but has no session, guide them
  if (!hasSession(message.author.id)) {
    await message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xfee75c)
          .setDescription("You don't have an active application. Head to the server and click the **Apply** button to start!"),
      ],
    });
  }
});

// ── Member joins server → DM welcome ─────────────────────
client.on("guildMemberAdd", async (member) => {
  // Channel IDs — fill these in your .env or replace directly
  const rulesChannelId    = process.env.RULES_CHANNEL_ID    || "RULES_CHANNEL_ID_HERE";
  const introChannelId    = process.env.INTRO_CHANNEL_ID    || "INTRO_CHANNEL_ID_HERE";
  const chatChannelId     = process.env.CHAT_CHANNEL_ID     || "CHAT_CHANNEL_ID_HERE";

  const rulesLink = rulesChannelId   !== "RULES_CHANNEL_ID_HERE"   ? `<#${rulesChannelId}>`   : "`#rules`";
  const introLink = introChannelId   !== "INTRO_CHANNEL_ID_HERE"   ? `<#${introChannelId}>`   : "`#introductions`";
  const chatLink  = chatChannelId    !== "CHAT_CHANNEL_ID_HERE"    ? `<#${chatChannelId}>`    : "`#chat`";

  let dmChannel;
  try {
    dmChannel = await member.user.createDM();
  } catch {
    return; // DMs closed, skip silently
  }

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setAuthor({
      name: "Welcome to Cloudrest!",
      iconURL: member.guild.iconURL({ dynamic: true }) || undefined,
    })
    .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
    .setTitle("🎉 Hey there, welcome aboard!")
    .setDescription(
      `Hey <@${member.id}> — welcome to **Cloudrest**!\n\n` +
      `We're so happy to have you here! Cloudrest is a wonderful community full of amazing people. ` +
      `Make yourself at home and don't be shy! 😊\n\n` +
      `We have **wonderful people** here — don't be shy! Talk and chat with them, we'd love to get to know you.`
    )
    .addFields(
      {
        name: "📌 Important Channels",
        value:
          `📜 ${rulesLink} — Please read before chatting\n` +
          `👋 ${introLink} — Tell us about yourself!\n` +
          `💬 ${chatLink} — Hang out and talk with everyone`,
      }
    )
    .setFooter({ text: "Wishing you a great day! ☀️ — The Cloudrest Team" })
    .setTimestamp();

  await dmChannel.send({ embeds: [embed] }).catch(() => null);
});

// ── New thread in introductions → greet in thread ────────
client.on("threadCreate", async (thread) => {
  const introChannelId = process.env.INTRO_CHANNEL_ID || "INTRO_CHANNEL_ID_HERE";

  // Only trigger in the introductions channel
  if (thread.parentId !== introChannelId) return;

  // Wait a moment for the thread to be ready
  await new Promise((r) => setTimeout(r, 1500));

  // Fetch the thread starter
  const starterId = thread.ownerId;

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle("👋 Welcome to Cloudrest!")
    .setDescription(
      `Hey <@${starterId}> — welcome to **Cloudrest**! 🎉\n\n` +
      `We have **wonderful people** here — don't be shy! Talk and message with them.\n\n` +
      `Wishing you a great day! ☀️`
    )
    .setFooter({ text: "— The Cloudrest Team" })
    .setTimestamp();

  await thread.send({ embeds: [embed] }).catch(() => null);
});

// ── Error handling ────────────────────────────────────────
client.on("error", (err) => console.error("Client error:", err));
process.on("unhandledRejection", (err) => console.error("Unhandled rejection:", err));

// ── Login ─────────────────────────────────────────────────
client.login(process.env.BOT_TOKEN);
