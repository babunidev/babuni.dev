/**
 * Provisional visual project tiles transcribed from docs/PROJECT_INVENTORY.md
 * (53 initial candidates, 2026-10-26; 42 retained after GuildChatBridge restoration on 2026-11-01;
 * public repositories added on 2026-11-10 with AI-drafted summaries; the talent atlas
 * was withdrawn by Babuni the same day; on 2026-11-19 Babuni merged 21 finished
 * 1.12/3.3.5 addons into the single Classic WoW Addons project, see merged-projects.ts;
 * on 2026-12-01 Babuni added Tidningsrundan as a documentation-only project).
 * Removed duplicates and non-projects are documented in the source inventory.
 * Remaining provisional entries still need review. This is a data snapshot:
 * revisit/verify the source before promoting an entry to real portfolio content.
 */
export interface DemoProject {
  /** Provisional stable candidate key, independent of recycled tile position. */
  id: string;
  name: string;
  shortSummary: string;
  /** The inventory's evidence classification, not a release status. */
  evidence: string;
  tint: string;
  /** Optional public URL for artwork clipped by the shared circular portal. */
  portalArtwork?: string;
}
export const DEMO_PROJECT_COUNT=27;
export const demoProjects:readonly DemoProject[]=[
  {
    "id": "babuni-dev",
    "portalArtwork": "/portal-content/PortalContentBabuniDev.webp",
    "name": "BABUNI.DEV",
    "shortSummary": "Interactive creative portfolio with a living tile grid and exploratory project views.",
    "evidence": "repo",
    "tint": "#b78af9"
  },
  {
    "id": "button-game",
    "portalArtwork": "/portal-content/PortalContentButtonGame.webp",
    "name": "Button Game",
    "shortSummary": "Android reaction game with scores, leaderboard and local multiplayer hosting.",
    "evidence": "repo",
    "tint": "#568cdb"
  },
  {
    "id": "socialforever",
    "portalArtwork": "/portal-content/SocialForever.webp",
    "name": "SocialForever",
    "shortSummary": "WoW social memory and player encounter addon.",
    "evidence": "repo",
    "tint": "#d3a457"
  },
  {
    "id": "roarforever",
    "portalArtwork": "/portal-content/RoarForever.webp",
    "name": "RoarForever",
    "shortSummary": "Restores missing player emote voice sounds in WoW Forever.",
    "evidence": "repo",
    "tint": "#6ac0a5"
  },
  {
    "id": "flourishforever",
    "portalArtwork": "/portal-content/FlourishForever.webp",
    "name": "FlourishForever",
    "shortSummary": "Configurable ability-triggered roleplay emotes.",
    "evidence": "repo",
    "tint": "#c778b9"
  },
  {
    "id": "azeroth-moments",
    "portalArtwork": "/portal-content/AzerothMoments.webp",
    "name": "Babuni.publisher",
    "shortSummary": "Shares images and videos from my projects on Discord and Instagram, with one folder per project.",
    "evidence": "repo",
    "tint": "#db7859"
  },
  {
    "id": "anskar-grotzschnapf",
    "portalArtwork": "/portal-content/AnskarGrotzschnapf.webp",
    "name": "Anskar Grotzschnapf",
    "shortSummary": "Poetry-to-image automated artist and digital-print publishing experiment.",
    "evidence": "repo",
    "tint": "#8c8be3"
  },
  {
    "id": "local-ai-workstation",
    "portalArtwork": "/portal-content/LocalAAIWorkstation.webp",
    "name": "Local AI",
    "shortSummary": "Local language-model and image-generation development environment.",
    "evidence": "conversation",
    "tint": "#c1b56d"
  },
  {
    "id": "resistforever",
    "portalArtwork": "/portal-content/ResistForever.webp",
    "name": "ResistForever",
    "shortSummary": "Partial-resist and spell-miss tooltip calculations.",
    "evidence": "repo",
    "tint": "#61afb9"
  },
  {
    "id": "favorcraft",
    "portalArtwork": "/portal-content/FavorCraft.webp",
    "name": "FavorCraft",
    "shortSummary": "Merchant's Favor profession, recipe and materials planner.",
    "evidence": "repo",
    "tint": "#ab88d1"
  },
  {
    "id": "ethera-the-stonewrought",
    "portalArtwork": "/portal-content/Ethera.webp",
    "name": "Ethera",
    "shortSummary": "Godot RPG/simulation chapter set in the Morkahja universe.",
    "evidence": "repo",
    "tint": "hsl(125 58% 62%)"
  },
  {
    "id": "classic-wow-addons",
    "portalArtwork": "/portal-content/ClassicWoWAddons.webp",
    "name": "Classic WoW Addons",
    "shortSummary": "Babuni's finished addons for the WoW 1.12 and 3.3.5 clients and the EnchantVisuals client mod, collected in one repository with install zips.",
    "evidence": "repo",
    "tint": "hsl(263 58% 62%)"
  },
  {
    "id": "the-great-iceflow-relay",
    "portalArtwork": "/portal-content/TheGreatIceflowRelay.webp",
    "name": "The Great Iceflow Relay",
    "shortSummary": "Player-organized WoW ball-passing checkpoint minigame.",
    "evidence": "repo",
    "tint": "hsl(283 58% 62%)"
  },
  {
    "id": "gathermap",
    "name": "GatherMap",
    "shortSummary": "Self-learning resource gathering map overlay.",
    "evidence": "repo",
    "tint": "hsl(93 58% 62%)",
    "portalArtwork": "/portal-content/GatherMap.webp"
  },
  {
    "id": "roar-guild-and-community",
    "name": "Roar Guild",
    "shortSummary": "WoW guild community design and shared roleplaying rituals.",
    "evidence": "conversation",
    "tint": "hsl(323 58% 62%)",
    "portalArtwork": "/portal-content/ROARGuild.webp"
  },
  {
    "id": "amberbrew-story",
    "portalArtwork": "/portal-content/BuxbrewCharacter.webp",
    "name": "Amberbrew Story",
    "shortSummary": "Living stories and lore of the Amberbrew family, centered on Jasmine 'Buxbrew' Amberbrew.",
    "evidence": "conversation",
    "tint": "hsl(238 58% 62%)"
  },
  {
    "id": "grimnir",
    "portalArtwork": "/portal-content/GrimnirBrunti.webp",
    "name": "Brunti Audiobook",
    "shortSummary": "A fantasy audiobook of Morkahja encounters, led by a young Grimnir warrior.",
    "evidence": "repo-context",
    "tint": "hsl(343 58% 62%)"
  },
  {
    "id": "morkahja-rpg",
    "portalArtwork": "/portal-content/Morkahja.webp",
    "name": "Morkahja",
    "shortSummary": "Multiplayer fantasy adventure game and development history.",
    "evidence": "repo-context",
    "tint": "hsl(120 58% 62%)"
  },
  {
    "id": "morkahjaworld",
    "portalArtwork": "/portal-content/MorkahjaWorldbuilding.webp",
    "name": "Morkahja Worldbuilding",
    "shortSummary": "Worldbuilding for Morkahja: its peoples, places, cultures and lore.",
    "evidence": "human-confirmed",
    "tint": "hsl(35 58% 62%)"
  },
  {
    "id": "arcanitebrothers",
    "name": "Babuni Admin",
    "shortSummary": "Administration tool previously listed as Arcanitebrothers, with public documentation of its Morkahja admin origins.",
    "evidence": "repo",
    "tint": "hsl(173 58% 62%)",
    "portalArtwork": "/portal-content/ArcaniteBrothers.webp"
  },
  {
    "id": "rocket-game-42",
    "portalArtwork": "/portal-content/Rocketgame42.webp",
    "name": "Rocket Game 42",
    "shortSummary": "Arcade mothership-defence game reconstructed for the browser and packaged with Electron.",
    "evidence": "repo",
    "tint": "#b57348"
  },
  {
    "id": "mighty-morkah",
    "portalArtwork": "/portal-content/MightyMorkah.webp",
    "name": "babuni.musik",
    "shortSummary": "Music and videos by Babuni, shared through the babuni.musik YouTube and SoundCloud channels.",
    "evidence": "human-confirmed",
    "tint": "#9b86bc"
  },
  {
    "id": "babuni-gaming",
    "name": "Babuni Gaming",
    "shortSummary": "Gaming, streaming and sharing experiences across games, currently focused on World of Warcraft, with connections to add-on work and Babuni.publisher.",
    "evidence": "human-confirmed",
    "tint": "#edaa35",
    "portalArtwork": "/portal-content/BabuniGaming.webp"
  },
  {
    "id": "clearviewforever",
    "portalArtwork": "/portal-content/ClearViewForever.webp",
    "name": "ClearViewForever",
    "shortSummary": "Minimal screen-clutter add-on for WoW Forever with switches for error messages, combat numbers, XP popups and nameplates.",
    "evidence": "repo",
    "tint": "#7fb6c9"
  },
  {
    "id": "eldgrim",
    "portalArtwork": "/portal-content/Eldgrim.webp",
    "name": "Eldgrim",
    "shortSummary": "Character and narrative project for Eldgrim, who initiated the Amberhearth fellowship, with a guild-chat recorder and a proposed local agent.",
    "evidence": "repo",
    "tint": "#c98a4b"
  },
  {
    "id": "tidningsrundan",
    "portalArtwork": "/portal-content/Tidningsrundan.webp",
    "name": "Tidningsrundan",
    "shortSummary": "Left-side-only navigation for a monthly magazine round in Stallarholmen and on Selaön, built from mailboxes recorded on real drives.",
    "evidence": "human-confirmed",
    "tint": "#3f9a7f"
  },
  {
    "id": "babunivibez",
    "name": "BabuniVibez",
    "shortSummary": "One personal daily message inspired by world wisdom. An installable web app that works offline.",
    "evidence": "repo",
    "tint": "#778b62",
    "portalArtwork": "/portal-content/BabuniVibez.webp"
  }
];
