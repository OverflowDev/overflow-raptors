const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, MessageFlags } = require("discord.js");
const crypto = require("crypto");
const { formatDiscordTimestamp } = require("./duration");
const { readGiveaways, updateGiveaways } = require("./storage");

function buildGiveawayEmbed(giveaway) {
  const status = giveaway.ended ? "DRAW CLOSED" : `OPEN UNTIL ${formatDiscordTimestamp(giveaway.endsAt)}`;
  const entryWord = giveaway.entries.length === 1 ? "entry" : "entries";

  return new EmbedBuilder()
    .setTitle("RAPTORS GIVEAWAY")
    .setDescription(`**PRIZE**\n${giveaway.prize}`)
    .setColor(giveaway.ended ? 0x8a2bff : 0xff2bd6)
    .addFields(
      { name: "STATUS", value: status, inline: false },
      { name: "ENTRIES", value: `${giveaway.entries.length} ${entryWord}`, inline: true },
      { name: "WINNERS", value: String(giveaway.winnerCount), inline: true },
    )
    .setFooter({ text: `Export with main giveaway message ID: ${giveaway.messageId}` });
}

function buildEnterRow(giveaway) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`giveaway_enter:${giveaway.messageId}`)
      .setLabel(giveaway.ended ? "DRAW CLOSED" : "ENTER DRAW")
      .setStyle(ButtonStyle.Primary)
      .setDisabled(giveaway.ended),
    new ButtonBuilder()
      .setCustomId("wallet_modal")
      .setLabel("SET WALLET")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(giveaway.ended),
    new ButtonBuilder()
      .setCustomId("wallet_status")
      .setLabel("CHECK WALLET")
      .setStyle(ButtonStyle.Secondary),
  );
}

function createDraw(entries, winnerCount) {
  const pool = [...new Set(entries)];
  const seed = crypto.randomBytes(32).toString("hex");
  const hash = crypto.createHash("sha256").update(seed).digest("hex");
  const ranked = pool
    .map((userId) => ({
      userId,
      score: crypto.createHmac("sha256", seed).update(userId).digest("hex"),
    }))
    .sort((left, right) => left.score.localeCompare(right.score))
    .map((entry) => entry.userId);
  const winners = ranked.slice(0, winnerCount);
  const backups = ranked.slice(winnerCount, winnerCount + Math.max(3, winnerCount));

  return {
    backups,
    hash,
    ranked,
    seed,
    winners,
  };
}

async function fetchGiveawayMessage(client, giveaway) {
  const channel = await client.channels.fetch(giveaway.channelId);
  return channel.messages.fetch(giveaway.messageId);
}

async function refreshGiveawayMessage(client, giveaway) {
  const message = await fetchGiveawayMessage(client, giveaway);

  await message.edit({
    embeds: [buildGiveawayEmbed(giveaway)],
    components: [buildEnterRow(giveaway)],
  });
}

async function enterGiveaway(interaction) {
  const messageId = interaction.customId.split(":")[1];
  let response = "You are entered in the giveaway.";
  let updatedGiveaway = null;

  await updateGiveaways((giveaways) => {
    const giveaway = giveaways.find((item) => item.messageId === messageId);

    if (!giveaway) {
      response = "That giveaway no longer exists.";
      return giveaways;
    }

    if (giveaway.ended) {
      response = "That giveaway has already ended.";
      return giveaways;
    }

    if (giveaway.entries.includes(interaction.user.id)) {
      response = "You are already entered in this giveaway.";
      return giveaways;
    }

    giveaway.entries.push(interaction.user.id);
    updatedGiveaway = giveaway;
    return giveaways;
  });

  if (updatedGiveaway) {
    await refreshGiveawayMessage(interaction.client, updatedGiveaway);
  }

  await interaction.reply({ content: response, flags: MessageFlags.Ephemeral });
}

async function endGiveaway(client, messageId, endedBy = "timer") {
  let endedGiveaway = null;

  await updateGiveaways((giveaways) => {
    const giveaway = giveaways.find((item) => item.messageId === messageId);

    if (!giveaway || giveaway.ended) {
      return giveaways;
    }

    giveaway.ended = true;
    giveaway.endedAt = Date.now();
    giveaway.endedBy = endedBy;
    giveaway.draw = createDraw(giveaway.entries, giveaway.winnerCount);
    giveaway.winners = giveaway.draw.winners;
    giveaway.backups = giveaway.draw.backups;
    endedGiveaway = giveaway;
    return giveaways;
  });

  if (!endedGiveaway) {
    return null;
  }

  await refreshGiveawayMessage(client, endedGiveaway);

  const message = await fetchGiveawayMessage(client, endedGiveaway);
  const winnerText = endedGiveaway.winners.length > 0
    ? endedGiveaway.winners.map((id) => `<@${id}>`).join(", ")
    : "No valid entries.";
  const backupText = endedGiveaway.backups?.length
    ? `\nBackup(s): ${endedGiveaway.backups.map((id) => `<@${id}>`).join(", ")}`
    : "";

  await message.reply(`**RAPTORS GIVEAWAY CLOSED**\nPrize: **${endedGiveaway.prize}**\nWinner(s): ${winnerText}${backupText}`);
  return endedGiveaway;
}

async function rerollGiveaway(client, messageId) {
  let rerolledGiveaway = null;

  await updateGiveaways((giveaways) => {
    const giveaway = giveaways.find((item) => item.messageId === messageId);

    if (!giveaway || !giveaway.ended) {
      return giveaways;
    }

    const draw = createDraw(giveaway.entries, giveaway.winnerCount);
    giveaway.draw = draw;
    giveaway.winners = draw.winners;
    giveaway.backups = draw.backups;
    giveaway.rerolledAt = Date.now();
    rerolledGiveaway = giveaway;
    return giveaways;
  });

  if (!rerolledGiveaway) {
    return null;
  }

  const message = await fetchGiveawayMessage(client, rerolledGiveaway);
  const winnerText = rerolledGiveaway.winners.length > 0
    ? rerolledGiveaway.winners.map((id) => `<@${id}>`).join(", ")
    : "No valid entries.";

  await message.reply(`Reroll for **${rerolledGiveaway.prize}**. New winner(s): ${winnerText}`);
  return rerolledGiveaway;
}

async function sweepEndedGiveaways(client) {
  const giveaways = await readGiveaways();
  const due = giveaways.filter((giveaway) => !giveaway.ended && giveaway.endsAt <= Date.now());

  for (const giveaway of due) {
    try {
      await endGiveaway(client, giveaway.messageId);
    } catch (error) {
      console.error(`Failed to end giveaway ${giveaway.messageId}:`, error);
    }
  }
}

module.exports = {
  buildEnterRow,
  buildGiveawayEmbed,
  endGiveaway,
  enterGiveaway,
  rerollGiveaway,
  sweepEndedGiveaways,
};
