const { REST, Routes, SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { token, clientId, guildId, validateConfig } = require("./config");

validateConfig();

const commands = [
  new SlashCommandBuilder()
    .setName("settings")
    .setDescription("Configure Raptors Bot for this server.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((subcommand) =>
      subcommand
        .setName("export-role")
        .setDescription("Choose the role allowed to export giveaway winner wallets.")
        .addRoleOption((option) =>
          option
            .setName("role")
            .setDescription("Role allowed to use giveaway exports.")
            .setRequired(true),
        ),
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("view")
        .setDescription("View this server's bot settings."),
    ),
  new SlashCommandBuilder()
    .setName("wallet")
    .setDescription("Save or view your EVM wallet address for giveaways.")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("set")
        .setDescription("Save your EVM wallet address.")
        .addStringOption((option) =>
          option
            .setName("address")
            .setDescription("Your EVM wallet address, starting with 0x.")
            .setRequired(true),
        ),
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("view")
        .setDescription("View your saved wallet address."),
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("remove")
        .setDescription("Remove your saved wallet address."),
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("export-missing")
        .setDescription("Export winners who do not have a saved wallet.")
        .addStringOption((option) =>
          option
            .setName("message_id")
            .setDescription("The main giveaway message ID.")
            .setRequired(true),
        ),
    ),
  new SlashCommandBuilder()
    .setName("giveaway")
    .setDescription("Manage raffle giveaways.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((subcommand) =>
      subcommand
        .setName("start")
        .setDescription("Start a new raffle giveaway.")
        .addStringOption((option) =>
          option
            .setName("prize")
            .setDescription("The giveaway prize.")
            .setRequired(true),
        )
        .addStringOption((option) =>
          option
            .setName("duration")
            .setDescription("How long the giveaway should run, like 30m, 2h, or 1d.")
            .setRequired(true),
        )
        .addIntegerOption((option) =>
          option
            .setName("winners")
            .setDescription("Number of winners to draw.")
            .setMinValue(1)
            .setMaxValue(20)
            .setRequired(true),
        )
        .addChannelOption((option) =>
          option
            .setName("channel")
            .setDescription("Channel to post the giveaway in. Defaults to this channel.")
            .setRequired(false),
        )
        .addRoleOption((option) =>
          option
            .setName("required_role")
            .setDescription("Optional role required to enter.")
            .setRequired(false),
        )
        .addIntegerOption((option) =>
          option
            .setName("min_account_age_days")
            .setDescription("Optional minimum Discord account age in days.")
            .setMinValue(0)
            .setMaxValue(3650)
            .setRequired(false),
        )
        .addBooleanOption((option) =>
          option
            .setName("winner_must_have_wallet")
            .setDescription("If true, winners without saved wallets are skipped for backup winners.")
            .setRequired(false),
        ),
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("end")
        .setDescription("End a giveaway early.")
        .addStringOption((option) =>
          option
            .setName("message_id")
            .setDescription("The giveaway message ID.")
            .setRequired(true),
        ),
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("reroll")
        .setDescription("Reroll winners for an ended giveaway.")
        .addStringOption((option) =>
          option
            .setName("message_id")
            .setDescription("The giveaway message ID.")
            .setRequired(true),
        ),
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("export")
        .setDescription("Export giveaway winners and their saved wallet addresses.")
        .addStringOption((option) =>
          option
            .setName("message_id")
            .setDescription("The giveaway message ID.")
            .setRequired(true),
        ),
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("list")
        .setDescription("List active giveaways."),
    ),
].map((command) => command.toJSON());

async function deployCommands() {
  const rest = new REST({ version: "10" }).setToken(token);
  const route = guildId
    ? Routes.applicationGuildCommands(clientId, guildId)
    : Routes.applicationCommands(clientId);

  await rest.put(route, { body: commands });

  const target = guildId ? `guild ${guildId}` : "global commands";
  console.log(`Deployed ${commands.length} command groups to ${target}.`);
}

deployCommands().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
