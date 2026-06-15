// ============================================================
//  QUESTION SENDER
//  Sends each question via DM with correct input style
// ============================================================

const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
} = require("discord.js");

const { QUESTIONS } = require("./questions");
const { getSession, updateSession, deleteSession } = require("./sessionManager");
const { postApplication } = require("./applicationPoster");

const TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes per question

// ── Chunk array into groups (for buttons row limit of 5) ───
function chunkArray(arr, size) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

// ── Format elapsed time nicely ────────────────────────────
function formatDuration(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds} second${seconds !== 1 ? "s" : ""}`;
  return `${minutes} minute${minutes !== 1 ? "s" : ""} and ${seconds} second${seconds !== 1 ? "s" : ""}`;
}

// ── Main: send question to user DM ────────────────────────
async function sendQuestion(dmChannel, userId, client) {
  const session = getSession(userId);
  if (!session) return;

  const questionIndex = session.currentQuestion;
  const question = QUESTIONS[questionIndex];
  const total = QUESTIONS.length;
  const progressBar = buildProgressBar(questionIndex, total);

  // ── Build embed ───────────────────────────────────────
  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setAuthor({ name: "Cloudrest Mod Application", iconURL: client.user.displayAvatarURL() })
    .setTitle(`Question ${questionIndex + 1} of ${total}`)
    .setDescription(`**${question.section}**\n\n${question.question}`)
    .setFooter({ text: `${progressBar}  •  You have 5 minutes to answer` });

  // ── TEXT question ─────────────────────────────────────
  if (question.type === "text") {
    const msg = await dmChannel.send({ embeds: [embed] });
    updateSession(userId, { lastMessageId: msg.id });

    const collector = dmChannel.createMessageCollector({
      filter: (m) => m.author.id === userId,
      max: 1,
      time: TIMEOUT_MS,
    });

    collector.on("collect", async (response) => {
      const answer = response.content.trim();
      if (!answer) return collector.resetTimer();

      await handleAnswer(userId, question.id, answer, dmChannel, client);
    });

    collector.on("end", (collected, reason) => {
      if (reason === "time") handleTimeout(userId, dmChannel);
    });
  }

  // ── BUTTONS question ──────────────────────────────────
  else if (question.type === "buttons") {
    const rows = buildButtonRows(question.options, questionIndex);
    const msg = await dmChannel.send({ embeds: [embed], components: rows });
    updateSession(userId, { lastMessageId: msg.id });

    const collector = msg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      filter: (i) => i.user.id === userId,
      max: 1,
      time: TIMEOUT_MS,
    });

    collector.on("collect", async (interaction) => {
      await interaction.deferUpdate();
      const answer = interaction.customId.replace(`q${questionIndex}_`, "");

      // Disable buttons after answer
      const disabledRows = buildButtonRows(question.options, questionIndex, answer);
      await msg.edit({ components: disabledRows });

      await handleAnswer(userId, question.id, answer, dmChannel, client);
    });

    collector.on("end", (collected, reason) => {
      if (reason === "time") handleTimeout(userId, dmChannel);
    });
  }

  // ── NUMBERED list question ────────────────────────────
  else if (question.type === "numbered") {
    const list = question.options
      .map((opt, i) => `\`${i + 1}.\` ${opt}`)
      .join("\n");

    embed.addFields({ name: "Options", value: list });
    embed.setFooter({ text: `${progressBar}  •  Type the number of your choice` });

    const msg = await dmChannel.send({ embeds: [embed] });
    updateSession(userId, { lastMessageId: msg.id });

    const collector = dmChannel.createMessageCollector({
      filter: (m) => m.author.id === userId,
      max: 1,
      time: TIMEOUT_MS,
    });

    collector.on("collect", async (response) => {
      const num = parseInt(response.content.trim());
      if (isNaN(num) || num < 1 || num > question.options.length) {
        await dmChannel.send({
          embeds: [
            new EmbedBuilder()
              .setColor(0xed4245)
              .setDescription(`❌ Please type a number between **1** and **${question.options.length}**.`),
          ],
        });
        collector.resetTimer();
        return;
      }

      const answer = question.options[num - 1];
      await handleAnswer(userId, question.id, answer, dmChannel, client);
    });

    collector.on("end", (collected, reason) => {
      if (reason === "time") handleTimeout(userId, dmChannel);
    });
  }
}

// ── Handle an answered question ───────────────────────────
async function handleAnswer(userId, questionId, answer, dmChannel, client) {
  const session = getSession(userId);
  if (!session) return;

  const updatedAnswers = { ...session.answers, [questionId]: answer };
  const nextIndex = session.currentQuestion + 1;

  updateSession(userId, {
    answers: updatedAnswers,
    currentQuestion: nextIndex,
  });

  // ── All questions done ─────────────────────────────
  if (nextIndex >= QUESTIONS.length) {
    const timeTaken = Date.now() - session.startTime;

    await dmChannel.send({
      embeds: [
        new EmbedBuilder()
          .setColor(0x57f287)
          .setTitle("✅ Application Submitted!")
          .setDescription(
            `Thank you for applying to **Cloudrest**!\n\nYour application has been submitted and will be reviewed within **5 days**.\n\n⏱️ You completed it in **${formatDuration(timeTaken)}**.`
          )
          .setTimestamp(),
      ],
    });

    await postApplication(userId, updatedAnswers, timeTaken, session.guildMember, client);
    deleteSession(userId);
    return;
  }

  // ── Next question ──────────────────────────────────
  await sendQuestion(dmChannel, userId, client);
}

// ── Handle timeout ─────────────────────────────────────
async function handleTimeout(userId, dmChannel) {
  const session = getSession(userId);
  if (!session) return;

  deleteSession(userId);

  await dmChannel.send({
    embeds: [
      new EmbedBuilder()
        .setColor(0xed4245)
        .setTitle("⏰ Application Timed Out")
        .setDescription(
          "You took too long to respond. Your application has been **cancelled**.\n\nYou can apply again by clicking the **Apply** button in the server."
        ),
    ],
  });
}

// ── Build progress bar ─────────────────────────────────
function buildProgressBar(current, total) {
  const filled = Math.round((current / total) * 10);
  const empty = 10 - filled;
  return `[${"█".repeat(filled)}${"░".repeat(empty)}] ${current}/${total}`;
}

// ── Build button rows (max 5 per row, max 5 rows) ──────
function buildButtonRows(options, questionIndex, selectedAnswer = null) {
  const chunks = chunkArray(options, 5);
  return chunks.map((chunk) => {
    const row = new ActionRowBuilder();
    chunk.forEach((opt) => {
      const isSelected = opt === selectedAnswer;
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`q${questionIndex}_${opt}`)
          .setLabel(opt)
          .setStyle(isSelected ? ButtonStyle.Success : ButtonStyle.Secondary)
          .setDisabled(selectedAnswer !== null)
      );
    });
    return row;
  });
}

module.exports = { sendQuestion, formatDuration };
