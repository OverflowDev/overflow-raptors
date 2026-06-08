const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, MessageFlags } = require("discord.js");
const crypto = require("crypto");
const { formatDiscordTimestamp } = require("./duration");
const { appendAuditLog, readGiveaways, readWallets, updateGiveaways } = require("./storage");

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
      {
        name: "RULES",
        value: buildRulesText(giveaway),
        inline: false,
      },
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

function buildRulesText(giveaway) {
  const rules = [];

  if (giveaway.requirements?.requiredRoleId) {
    rules.push(`Role: <@&${giveaway.requirements.requiredRoleId}>`);
  }

  if (giveaway.requirements?.minAccountAgeDays) {
    rules.push(`Account age: ${giveaway.requirements.minAccountAgeDays}+ days`);
  }

  if (giveaway.requirements?.winnerMustHaveWallet) {
    rules.push("Winner must have saved wallet");
  }

  return rules.length ? rules.join("\n") : "Open to server members";
}

function createDraw(entries, winnerCount, wallets = {}, winnerMustHaveWallet = false) {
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
  const eligibleRanked = winnerMustHaveWallet
    ? ranked.filter((userId) => wallets[userId]?.address)
    : ranked;
  const winners = eligibleRanked.slice(0, winnerCount);
  const backups = eligibleRanked.slice(winnerCount, winnerCount + Math.max(3, winnerCount));
  const skippedNoWallet = winnerMustHaveWallet
    ? ranked.filter((userId) => !wallets[userId]?.address)
    : [];

  return {
    backups,
    hash,
    ranked,
    seed,
    skippedNoWallet,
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

    if (giveaway.requirements?.requiredRoleId && !interaction.member?.roles?.cache?.has(giveaway.requirements.requiredRoleId)) {
      response = "You do not have the required role for this giveaway.";
      return giveaways;
    }

    if (giveaway.requirements?.minAccountAgeDays) {
      const minimumAgeMs = giveaway.requirements.minAccountAgeDays * 24 * 60 * 60 * 1000;
      const accountAgeMs = Date.now() - interaction.user.createdTimestamp;

      if (accountAgeMs < minimumAgeMs) {
        response = `Your Discord account must be at least ${giveaway.requirements.minAccountAgeDays} day(s) old to enter.`;
        return giveaways;
      }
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
  const wallets = await readWallets();

  await updateGiveaways((giveaways) => {
    const giveaway = giveaways.find((item) => item.messageId === messageId);

    if (!giveaway || giveaway.ended) {
      return giveaways;
    }

    giveaway.ended = true;
    giveaway.endedAt = Date.now();
    giveaway.endedBy = endedBy;
    giveaway.draw = createDraw(
      giveaway.entries,
      giveaway.winnerCount,
      wallets,
      Boolean(giveaway.requirements?.winnerMustHaveWallet),
    );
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
  await appendAuditLog({
    guildId: endedGiveaway.guildId,
    action: "giveaway.end",
    actorId: endedBy,
    messageId,
    data: {
      prize: endedGiveaway.prize,
      winners: endedGiveaway.winners,
      backups: endedGiveaway.backups,
      skippedNoWallet: endedGiveaway.draw?.skippedNoWallet ?? [],
    },
  });
  return endedGiveaway;
}

async function rerollGiveaway(client, messageId, rerolledBy = "system") {
  let rerolledGiveaway = null;
  const wallets = await readWallets();

  await updateGiveaways((giveaways) => {
    const giveaway = giveaways.find((item) => item.messageId === messageId);

    if (!giveaway || !giveaway.ended) {
      return giveaways;
    }

    const draw = createDraw(
      giveaway.entries,
      giveaway.winnerCount,
      wallets,
      Boolean(giveaway.requirements?.winnerMustHaveWallet),
    );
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
  await appendAuditLog({
    guildId: rerolledGiveaway.guildId,
    action: "giveaway.reroll",
    actorId: rerolledBy,
    messageId,
    data: {
      prize: rerolledGiveaway.prize,
      winners: rerolledGiveaway.winners,
      backups: rerolledGiveaway.backups,
    },
  });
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
