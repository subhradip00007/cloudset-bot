// ============================================================
//  APPLICATION POSTER
//  Posts the completed application to the staff log channel
// ============================================================

const { EmbedBuilder } = require("discord.js");
const { QUESTIONS } = require("./questions");

function formatDuration(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}m ${seconds}s`;
}

async function postApplication(userId, answers, timeTakenMs, guildMember, client) {
  const logChannelId = process.env.LOG_CHANNEL_ID;
  const staffRoleId = process.env.STAFF_ROLE_ID;

  const logChannel = await client.channels.fetch(logChannelId).catch(() => null);
  if (!logChannel) {
    console.error("❌ Could not find log channel. Check LOG_CHANNEL_ID in .env");
    return;
  }

  const user = await client.users.fetch(userId).catch(() => null);
  const appliedAt = new Date();

  // ── Section grouping ─────────────────────────────────
  const sections = {};
  QUESTIONS.forEach((q) => {
    if (!sections[q.section]) sections[q.section] = [];
    sections[q.section].push(q);
  });

  // ── Build embeds (one per section, Discord has field limits) ──
  const embeds = [];

  // Header embed
  const headerEmbed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setAuthor({
      name: `New Mod Application — ${user?.tag || userId}`,
      iconURL: user?.displayAvatarURL({ dynamic: true }) || undefined,
    })
    .setThumbnail(user?.displayAvatarURL({ dynamic: true, size: 256 }) || null)
    .addFields(
      { name: "👤 Applicant", value: `<@${userId}>`, inline: true },
      { name: "🆔 User ID", value: `\`${userId}\``, inline: true },
      { name: "⏱️ Time Taken", value: `\`${formatDuration(timeTakenMs)}\``, inline: true },
      {
        name: "📅 Applied At",
        value: `<t:${Math.floor(appliedAt.getTime() / 1000)}:F>`,
        inline: true,
      },
      {
        name: "🌐 Account Created",
        value: user ? `<t:${Math.floor(user.createdTimestamp / 1000)}:R>` : "Unknown",
        inline: true,
      },
      {
        name: "📆 Joined Server",
        value: guildMember?.joinedTimestamp
          ? `<t:${Math.floor(guildMember.joinedTimestamp / 1000)}:R>`
          : "Unknown",
        inline: true,
      }
    )
    .setTimestamp();

  embeds.push(headerEmbed);

  // Section embeds
  for (const [sectionName, questions] of Object.entries(sections)) {
    const fields = questions.map((q) => ({
      name: `❓ ${q.question.replace(/\*\*/g, "").replace(/\n.*/s, "")}`, // Clean markdown, first line only as title
      value: answers[q.id]
        ? `\`\`\`${answers[q.id].slice(0, 1000)}\`\`\``
        : "`No answer`",
    }));

    // Discord allows max 25 fields per embed, split if needed
    const chunkSize = 5;
    for (let i = 0; i < fields.length; i += chunkSize) {
      const embed = new EmbedBuilder()
        .setColor(sectionColor(sectionName))
        .setTitle(i === 0 ? sectionName : `${sectionName} (cont.)`)
        .addFields(fields.slice(i, i + chunkSize));
      embeds.push(embed);
    }
  }

  // Footer embed
  const footerEmbed = new EmbedBuilder()
    .setColor(0x57f287)
    .setDescription(
      `✅ **Application complete.** React with ✅ to **Accept** or ❌ to **Deny**.\n\n` +
        `_Submitted by <@${userId}> • Took \`${formatDuration(timeTakenMs)}\` to complete_`
    );
  embeds.push(footerEmbed);

  // Post to channel (Discord max 10 embeds per message, split if needed)
  const embedChunks = chunkArray(embeds, 10);
  let firstMessage = null;

  for (let i = 0; i < embedChunks.length; i++) {
    const msg = await logChannel.send({ embeds: embedChunks[i] });
    if (i === 0) firstMessage = msg;
  }

  // Add reaction buttons for staff to act on
  if (firstMessage) {
    await firstMessage.react("✅");
    await firstMessage.react("❌");
  }

  // Ping staff role
  if (staffRoleId) {
    await logChannel.send({
      content: `<@&${staffRoleId}> — New application from <@${userId}>!`,
      allowedMentions: { roles: [staffRoleId] },
    });
  }
}

function sectionColor(section) {
  const map = {
    "📍 Basic Information": 0x3498db,
    "📚 Experience": 0x9b59b6,
    "🎭 Scenarios": 0xe67e22,
    "✅ Acknowledgements": 0x2ecc71,
  };
  return map[section] || 0x5865f2;
}

function chunkArray(arr, size) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size));
  return chunks;
}

module.exports = { postApplication };
