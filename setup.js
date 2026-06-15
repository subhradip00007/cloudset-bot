// ============================================================
//  SETUP SCRIPT — Run once to post the Apply button
//  node setup.js
// ============================================================

require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once("ready", async () => {
  console.log(`✅ Logged in as ${client.user.tag}`);

  const channelId = process.env.APPLY_CHANNEL_ID;
  const channel = await client.channels.fetch(channelId).catch(() => null);

  if (!channel) {
    console.error("❌ Could not find APPLY_CHANNEL_ID — check your .env");
    process.exit(1);
  }

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle("🛡️ Cloudrest Moderator Applications")
    .setDescription(
      "Interested in joining the **Cloudrest Moderation Team**?\n\n" +
      "Click the button below to start your application. You'll be asked a series of questions via DM.\n\n" +
      "**Requirements:**\n" +
      "• Must have DMs open from server members\n" +
      "• Must have been in the server for at least a few days\n" +
      "• Must be willing to be active and helpful\n\n" +
      "Applications are reviewed within **5 days**. Good luck! 🍀"
    )
    .setFooter({ text: "Cloudrest Staff Team" })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("open_application")
      .setLabel("📋 Apply Now")
      .setStyle(ButtonStyle.Primary)
  );

  await channel.send({ embeds: [embed], components: [row] });
  console.log(`✅ Apply panel posted in #${channel.name}`);
  process.exit(0);
});

client.login(process.env.BOT_TOKEN);
