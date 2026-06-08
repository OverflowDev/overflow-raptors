const {
  ActionRowBuilder,
  AttachmentBuilder,
  Client,
  Events,
  GatewayIntentBits,
  MessageFlags,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require("discord.js");
const { token, validateConfig } = require("./config");
const { parseDuration } = require("./duration");
const {
  appendAuditLog,
  readGiveaways,
  readSettings,
  readWallets,
  updateBotStatus,
  updateGiveaways,
  updateSettings,
  updateWallets,
} = require("./storage");
const { isValidEvmAddress, normalizeEvmAddress } = require("./wallets");
const {
  buildEnterRow,
  buildGiveawayEmbed,
  endGiveaway,
  enterGiveaway,
  rerollGiveaway,
  sweepEndedGiveaways,
} = require("./giveaways");

validateConfig();

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`Logged in as ${readyClient.user.tag}.`);
  await updateBotStatus({
    tag: readyClient.user.tag,
    status: "online",
    updatedAt: Date.now(),
  });
  await sweepEndedGiveaways(client);
  setInterval(() => sweepEndedGiveaways(client), 15_000);
  setInterval(() => updateBotStatus({
    tag: readyClient.user.tag,
    status: "online",
    updatedAt: Date.now(),
  }).catch(console.error), 30_000);
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isButton() && interaction.customId.startsWith("giveaway_enter:")) {
      await enterGiveaway(interaction);
      return;
    }

    if (interaction.isButton() && interaction.customId === "wallet_modal") {
      await showWalletModal(interaction);
      return;
    }

    if (interaction.isButton() && interaction.customId === "wallet_status") {
      await handleWalletStatus(interaction);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === "wallet_set_modal") {
      await saveWalletFromModal(interaction);
      return;
    }

    if (!interaction.isChatInputCommand()) {
      return;
    }

    if (interaction.commandName === "settings") {
      await handleSettings(interaction);
      return;
    }

    if (interaction.commandName === "wallet") {
      await handleWallet(interaction);
      return;
    }

    if (interaction.commandName !== "giveaway") {
      return;
    }

    const subcommand = interaction.options.getSubcommand();

    if (subcommand === "start") {
      await handleStart(interaction);
      return;
    }

    if (subcommand === "end") {
      await handleEnd(interaction);
      return;
    }

    if (subcommand === "reroll") {
      await handleReroll(interaction);
      return;
    }

    if (subcommand === "export") {
      await handleExport(interaction);
      return;
    }

    if (subcommand === "list") {
      await handleList(interaction);
    }
  } catch (error) {
    console.error(error);

    const response = {
      content: "Something went wrong while handling that giveaway command.",
      flags: MessageFlags.Ephemeral,
    };

    await safeRespond(interaction, response);
  }
});

async function safeRespond(interaction, response) {
  try {
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(response);
    } else {
      await interaction.reply(response);
    }
  } catch (error) {
    if (error.code !== 10062) {
      console.error(error);
    }
  }
}

async function handleStart(interaction) {
  const prize = interaction.options.getString("prize", true);
  const durationInput = interaction.options.getString("duration", true);
  const winnerCount = interaction.options.getInteger("winners", true);
  const channel = interaction.options.getChannel("channel") ?? interaction.channel;
  const requiredRole = interaction.options.getRole("required_role");
  const minAccountAgeDays = interaction.options.getInteger("min_account_age_days") ?? 0;
  const winnerMustHaveWallet = interaction.options.getBoolean("winner_must_have_wallet") ?? false;
  const duration = parseDuration(durationInput);

  if (!duration) {
    await interaction.reply({
      content: "Use a duration like `30s`, `15m`, `2h`, or `1d`.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  if (!channel?.isTextBased()) {
    await interaction.reply({
      content: "Please choose a text channel for the giveaway.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const endsAt = Date.now() + duration;
  const draftGiveaway = {
    messageId: "pending",
    channelId: channel.id,
    guildId: interaction.guildId,
    prize,
    winnerCount,
    entries: [],
    winners: [],
    createdBy: interaction.user.id,
    createdAt: Date.now(),
    endsAt,
    ended: false,
    requirements: {
      requiredRoleId: requiredRole?.id ?? null,
      minAccountAgeDays,
      winnerMustHaveWallet,
      mustBeServerMember: true,
      maxEntriesPerUser: 1,
    },
  };

  const message = await channel.send({
    embeds: [buildGiveawayEmbed(draftGiveaway)],
    components: [buildEnterRow(draftGiveaway)],
  });

  const giveaway = {
    ...draftGiveaway,
    messageId: message.id,
  };

  await message.edit({
    embeds: [buildGiveawayEmbed(giveaway)],
    components: [buildEnterRow(giveaway)],
  });

  await updateGiveaways((giveaways) => {
    giveaways.push(giveaway);
    return giveaways;
  });
  await appendAuditLog({
    guildId: interaction.guildId,
    action: "giveaway.start",
    actorId: interaction.user.id,
    messageId: giveaway.messageId,
    data: {
      prize,
      winnerCount,
      channelId: channel.id,
      requirements: giveaway.requirements,
    },
  });

  await interaction.reply({
    content: `Giveaway created in ${channel}: ${message.url}`,
    flags: MessageFlags.Ephemeral,
  });
}

async function handleSettings(interaction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const subcommand = interaction.options.getSubcommand();

  if (subcommand === "export-role") {
    const role = interaction.options.getRole("role", true);

    await updateSettings((settings) => {
      settings[interaction.guildId] = {
        ...settings[interaction.guildId],
        exportRoleId: role.id,
        updatedAt: Date.now(),
        updatedBy: interaction.user.id,
      };

      return settings;
    });
    await appendAuditLog({
      guildId: interaction.guildId,
      action: "settings.export_role",
      actorId: interaction.user.id,
      data: { roleId: role.id },
    });

    await interaction.editReply({
      content: `Winner wallet exports are now limited to ${role}.`,
    });
    return;
  }

  if (subcommand === "view") {
    const settings = await readSettings();
    const serverSettings = settings[interaction.guildId] ?? {};
    const exportRole = serverSettings.exportRoleId
      ? `<@&${serverSettings.exportRoleId}>`
      : "Not configured";

    await interaction.editReply({
      content: `Export role: ${exportRole}`,
    });
  }
}

async function handleWallet(interaction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const subcommand = interaction.options.getSubcommand();

  if (subcommand === "set") {
    const address = interaction.options.getString("address", true).trim();

    if (!isValidEvmAddress(address)) {
      await interaction.editReply({
        content: "That does not look like a valid EVM wallet address. It should be `0x` plus 40 hex characters.",
      });
      return;
    }

    const normalizedAddress = normalizeEvmAddress(address);

    await updateWallets((wallets) => {
      wallets[interaction.user.id] = {
        address: normalizedAddress,
        updatedAt: Date.now(),
      };

      return wallets;
    });

    await interaction.editReply({
      content: `Saved your wallet address: \`${normalizedAddress}\``,
    });
    return;
  }

  if (subcommand === "view") {
    const wallets = await readWallets();
    const wallet = wallets[interaction.user.id];

    await interaction.editReply({
      content: wallet
        ? `Your saved wallet address is: \`${wallet.address}\``
        : "You do not have a wallet address saved yet. Use `/wallet set`.",
    });
    return;
  }

  if (subcommand === "remove") {
    await updateWallets((wallets) => {
      delete wallets[interaction.user.id];
      return wallets;
    });

    await interaction.editReply({
      content: "Removed your saved wallet address.",
    });
    return;
  }

  if (subcommand === "export-missing") {
    await handleExportMissingWallets(interaction);
  }
}

async function showWalletModal(interaction) {
  const modal = new ModalBuilder()
    .setCustomId("wallet_set_modal")
    .setTitle("Sync EVM Wallet");

  const addressInput = new TextInputBuilder()
    .setCustomId("address")
    .setLabel("EVM wallet address")
    .setPlaceholder("0x0000000000000000000000000000000000000000")
    .setRequired(true)
    .setStyle(TextInputStyle.Short);

  modal.addComponents(new ActionRowBuilder().addComponents(addressInput));
  await interaction.showModal(modal);
}

async function saveWalletFromModal(interaction) {
  const address = interaction.fields.getTextInputValue("address").trim();

  if (!isValidEvmAddress(address)) {
    await interaction.reply({
      content: "That does not look like a valid EVM wallet address. It should be `0x` plus 40 hex characters.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const normalizedAddress = normalizeEvmAddress(address);

  await updateWallets((wallets) => {
    wallets[interaction.user.id] = {
      address: normalizedAddress,
      updatedAt: Date.now(),
    };

    return wallets;
  });

  await interaction.reply({
    content: `Wallet synced: \`${normalizedAddress}\``,
    flags: MessageFlags.Ephemeral,
  });
}

async function handleWalletStatus(interaction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const wallets = await readWallets();
  const wallet = wallets[interaction.user.id];

  await interaction.editReply({
    content: wallet
      ? `Wallet ready for winner export: \`${wallet.address}\``
      : "No wallet synced yet. Use **Sync Wallet** on this drop or `/wallet set`.",
  });
}

async function handleEnd(interaction) {
  const messageId = interaction.options.getString("message_id", true);
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const giveaway = await endGiveaway(interaction.client, messageId, interaction.user.id);

  if (!giveaway) {
    await interaction.editReply("I could not find an active giveaway with that message ID.");
    return;
  }

  await interaction.editReply(`Ended giveaway for **${giveaway.prize}**.`);
}

async function handleReroll(interaction) {
  const messageId = interaction.options.getString("message_id", true);
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const giveaway = await rerollGiveaway(interaction.client, messageId, interaction.user.id);

  if (!giveaway) {
    await interaction.editReply("I could not find an ended giveaway with that message ID.");
    return;
  }

  await interaction.editReply(`Rerolled giveaway for **${giveaway.prize}**.`);
}

async function handleExport(interaction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const settings = await readSettings();
  const exportRoleId = settings[interaction.guildId]?.exportRoleId;

  if (!exportRoleId) {
    await interaction.editReply({
      content: "Winner wallet exports are not configured yet. A server manager needs to run `/settings export-role` first.",
    });
    return;
  }

  if (!interaction.member?.roles?.cache?.has(exportRoleId)) {
    await interaction.editReply({
      content: "You do not have the role required to export winner wallets.",
    });
    return;
  }

  const messageId = interaction.options.getString("message_id", true);
  const giveaways = await readGiveaways();
  const giveaway = giveaways.find(
    (item) => item.messageId === messageId && item.guildId === interaction.guildId,
  );

  if (!giveaway) {
    await interaction.editReply({
      content: "I could not find a giveaway with that message ID.",
    });
    return;
  }

  if (!giveaway.ended) {
    await interaction.editReply({
      content: "That giveaway has not ended yet. End it before exporting winners.",
    });
    return;
  }

  const wallets = await readWallets();
  const rows = [
    ["discord_user_id", "discord_mention", "wallet_address", "has_wallet"],
    ...giveaway.winners.map((userId) => {
      const wallet = wallets[userId]?.address ?? "";
      return [userId, `<@${userId}>`, wallet, wallet ? "yes" : "no"];
    }),
  ];
  const csv = rows.map((row) => row.map(escapeCsvValue).join(",")).join("\n");
  const attachment = new AttachmentBuilder(Buffer.from(`${csv}\n`, "utf8"), {
    name: `giveaway-${messageId}-winners.csv`,
  });

  await interaction.editReply({
    content: `Exported ${giveaway.winners.length} winner(s) for **${giveaway.prize}**.`,
    files: [attachment],
  });
  await appendAuditLog({
    guildId: interaction.guildId,
    action: "giveaway.export",
    actorId: interaction.user.id,
    messageId,
    data: { winners: giveaway.winners },
  });
}

async function handleExportMissingWallets(interaction) {
  const messageId = interaction.options.getString("message_id", true);
  const settings = await readSettings();
  const exportRoleId = settings[interaction.guildId]?.exportRoleId;

  if (!exportRoleId) {
    await interaction.editReply("Winner wallet exports are not configured yet. A server manager needs to run `/settings export-role` first.");
    return;
  }

  if (!interaction.member?.roles?.cache?.has(exportRoleId)) {
    await interaction.editReply("You do not have the role required to export winner wallet reports.");
    return;
  }

  const giveaways = await readGiveaways();
  const giveaway = giveaways.find(
    (item) => item.messageId === messageId && item.guildId === interaction.guildId,
  );

  if (!giveaway || !giveaway.ended) {
    await interaction.editReply("I could not find an ended giveaway with that message ID.");
    return;
  }

  const wallets = await readWallets();
  const missing = giveaway.winners.filter((userId) => !wallets[userId]?.address);
  const rows = [
    ["discord_user_id", "discord_mention", "reason"],
    ...missing.map((userId) => [userId, `<@${userId}>`, "missing_wallet"]),
  ];
  const csv = rows.map((row) => row.map(escapeCsvValue).join(",")).join("\n");
  const attachment = new AttachmentBuilder(Buffer.from(`${csv}\n`, "utf8"), {
    name: `giveaway-${messageId}-missing-wallets.csv`,
  });

  await interaction.editReply({
    content: missing.length
      ? `Found ${missing.length} winner(s) without saved wallets.`
      : "All winners have saved wallets.",
    files: [attachment],
  });
  await appendAuditLog({
    guildId: interaction.guildId,
    action: "wallet.export_missing",
    actorId: interaction.user.id,
    messageId,
    data: { missing },
  });
}

function escapeCsvValue(value) {
  const text = String(value);
  if (!/[",\n\r]/.test(text)) {
    return text;
  }

  return `"${text.replaceAll('"', '""')}"`;
}

async function handleList(interaction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const giveaways = await readGiveaways();
  const active = giveaways.filter(
    (giveaway) => !giveaway.ended && giveaway.guildId === interaction.guildId,
  );

  if (active.length === 0) {
    await interaction.editReply({ content: "No active giveaways right now." });
    return;
  }

  const lines = active.map((giveaway) => {
    const endsAt = Math.floor(giveaway.endsAt / 1000);
    return `**${giveaway.prize}** | message ID: \`${giveaway.messageId}\` | ends <t:${endsAt}:R>`;
  });

  await interaction.editReply({
    content: lines.join("\n"),
  });
}

client.login(token).catch((error) => {
  console.error("Failed to connect to Discord. Check your internet connection, VPN/firewall, and bot token.");
  console.error(error);
  process.exitCode = 1;
});
