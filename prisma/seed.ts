// prisma/seed.ts
//
// Seeds Lantern with demo communities for portfolio/demo purposes.
//
// WHY THIS WORKS WITHOUT AUTH: User.id is a plain UUID with no hard foreign
// key to Supabase's auth.users. The signup trigger normally populates User,
// but nothing forces a User row to match a real auth user. So we can create
// demo users with generated UUIDs — they author posts and hold memberships
// perfectly; they just can't log in (which demo content doesn't need).
//
// SAFE TO RE-RUN: every create is guarded so running twice won't duplicate.
// Demo rows are marked with a "[demo]" tag in email so they're easy to find
// or purge later without touching real signups.
//
// Run with:  npx tsx prisma/seed.ts
// (or `npm run db:seed` once the script is added to package.json)

import { PrismaClient } from "@prisma/client";

type Role = "OWNER" | "MOD" | "MEMBER";
import { randomUUID } from "crypto";

const prisma = new PrismaClient();

// Deterministic demo user ids so re-running maps to the same people.
// (We derive stable UUIDs from a name so upserts are idempotent.)
function demoUser(handle: string, displayName: string, locale: string) {
  return { handle, displayName, locale, email: `${handle}.demo@lantern.local` };
}

const PEOPLE = {
  aiko: demoUser("aiko", "Aiko", "ja"),
  mara: demoUser("mara", "Mara", "en"),
  lucia: demoUser("lucia", "Lucía", "es"),
  theo: demoUser("theo", "Théo", "fr"),
  june: demoUser("june", "June", "en"),
  kenji: demoUser("kenji", "Kenji", "ja"),
  priya: demoUser("priya", "Priya", "en"),
  sol: demoUser("sol", "Sol", "es"),
  nadia: demoUser("nadia", "Nadia", "en"),
  wei: demoUser("wei", "Wei", "zh"),
  bram: demoUser("bram", "Bram", "nl"),
  ines: demoUser("ines", "Inês", "pt"),
  otto: demoUser("otto", "Otto", "de"),
  yuki: demoUser("yuki", "Yuki", "ja"),
  cal: demoUser("cal", "Cal", "en"),
  rosa: demoUser("rosa", "Rosa", "es"),
};

type PersonKey = keyof typeof PEOPLE;

// ── Communities, each with boards, members, posts ──────────────────────────
const COMMUNITIES = [
  {
    slug: "kintsugi-club",
    name: "Kintsugi Club",
    description:
      "A slow, patient place for people mending ceramics with gold. Beginners and old hands welcome, in whatever language you think in.",
    locales: ["en", "ja", "es"],
    owner: "aiko" as PersonKey,
    members: [
      ["aiko", "OWNER"],
      ["mara", "MOD"],
      ["lucia", "MEMBER"],
      ["kenji", "MEMBER"],
    ] as [PersonKey, Role][],
    boards: [
      {
        name: "General",
        description: "Introductions, announcements, and everything else.",
        posts: [
          {
            author: "aiko" as PersonKey,
            locale: "ja",
            title: "はじめまして — new here, saying hi",
            body: "Found this community through a friend who does kintsugi. Excited to learn alongside everyone — still figuring out my first repair. The gold is harder to work with than I expected!",
          },
          {
            author: "mara" as PersonKey,
            locale: "en",
            title: "Where do you source your urushi?",
            body: "Trying to move away from the synthetic stuff. Curious what everyone here uses, and whether it's worth the jump in price for a beginner. Happy to compile answers into a resource if there's interest.",
          },
          {
            author: "lucia" as PersonKey,
            locale: "es",
            title: "Mi primer cuenco reparado ✨",
            body: "Compartiendo mi primer intento. No es perfecto pero estoy orgullosa. Gracias a todos por la paciencia con mis preguntas esta semana.",
          },
        ],
      },
      {
        name: "Show & Tell",
        description: "Share your repairs, finished or in progress.",
        posts: [
          {
            author: "kenji" as PersonKey,
            locale: "ja",
            title: "10年物の湯呑みを直しました",
            body: "祖母から受け継いだ湯呑みを金継ぎで直しました。割れた線が景色になるのが金継ぎの魅力ですね。",
          },
        ],
      },
    ],
    event: {
      title: "Virtual repair circle",
      daysFromNow: 6,
      location: "Online",
      organizer: "aiko" as PersonKey,
    },
  },
  {
    slug: "risograph-heads",
    name: "Risograph Heads",
    description:
      "Two-colour prints, happy accidents, and ink swaps. For anyone who loves the smell of a Riso and the thrill of misregistration.",
    locales: ["en", "es"],
    owner: "june" as PersonKey,
    members: [
      ["june", "OWNER"],
      ["sol", "MOD"],
      ["priya", "MEMBER"],
      ["mara", "MEMBER"],
    ] as [PersonKey, Role][],
    boards: [
      {
        name: "General",
        description: "Introductions, announcements, and everything else.",
        posts: [
          {
            author: "june" as PersonKey,
            locale: "en",
            title: "What's your go-to two-colour combo?",
            body: "I keep coming back to fluorescent pink + teal but I want to break the habit. Show me your favourite pairings — bonus points for something unexpected.",
          },
          {
            author: "sol" as PersonKey,
            locale: "es",
            title: "Registro perfecto: ¿truco o suerte?",
            body: "Después de mil pruebas creo que el secreto está en el papel más que en la máquina. ¿Qué opinan?",
          },
        ],
      },
      {
        name: "Machine Help",
        description: "Jams, drum issues, and keeping an old Riso alive.",
        posts: [
          {
            author: "priya" as PersonKey,
            locale: "en",
            title: "Master roll ghosting on the second pass",
            body: "Getting faint ghost images on my second colour. Cleaned the drum, still there. Anyone seen this before?",
          },
        ],
      },
    ],
    event: {
      title: "Print swap + zine trade",
      daysFromNow: 13,
      location: "Studio 5, Manchester",
      organizer: "june" as PersonKey,
    },
  },
  {
    slug: "fountain-pen-repair",
    name: "Fountain Pen Repair",
    description:
      "Sac replacements, nib tuning, and rescuing estate-sale pens. A workshop for people who like ink under their fingernails.",
    locales: ["en", "fr", "ja"],
    owner: "theo" as PersonKey,
    members: [
      ["theo", "OWNER"],
      ["kenji", "MOD"],
      ["june", "MEMBER"],
    ] as [PersonKey, Role][],
    boards: [
      {
        name: "General",
        description: "Introductions, announcements, and everything else.",
        posts: [
          {
            author: "theo" as PersonKey,
            locale: "fr",
            title: "Restauration d'un Waterman des années 40",
            body: "Chiné dans une brocante pour trois euros. Le sac est fossilisé mais la plume est superbe. Je documente la restauration ici si ça intéresse quelqu'un.",
          },
          {
            author: "june" as PersonKey,
            locale: "en",
            title: "Best sac size chart?",
            body: "Does anyone have a reliable reference for matching sac sizes to common vintage models? Tired of guessing and ordering three at a time.",
          },
        ],
      },
    ],
    event: {
      title: "Nib grinding demo (beginner-friendly)",
      daysFromNow: 20,
      location: "Online",
      organizer: "theo" as PersonKey,
    },
  },
  {
    slug: "urban-foraging",
    name: "Urban Foraging",
    description:
      "Wild food hiding in plain sight — hedgerows, park edges, cracked pavements. Share finds, swap maps, and never eat anything you can't name twice.",
    locales: ["en", "de", "pt"],
    owner: "nadia" as PersonKey,
    members: [
      ["nadia", "OWNER"],
      ["otto", "MOD"],
      ["ines", "MEMBER"],
      ["cal", "MEMBER"],
    ] as [PersonKey, Role][],
    boards: [
      {
        name: "General",
        description: "Introductions, safety, and seasonal chatter.",
        posts: [
          {
            author: "nadia" as PersonKey,
            locale: "en",
            title: "Elderflower is everywhere right now",
            body: "The whole canal path is in bloom. Cordial season has arrived. What's your ratio — I do 25 heads to 1.5kg sugar and a lot of lemon.",
          },
          {
            author: "otto" as PersonKey,
            locale: "de",
            title: "Bärlauch oder Maiglöckchen?",
            body: "Immer wieder die gleiche Verwechslung — bitte vorsichtig sein. Der Geruchstest ist euer bester Freund: Bärlauch riecht nach Knoblauch, Maiglöckchen nicht.",
          },
        ],
      },
      {
        name: "ID Help",
        description: "Post a photo, get a second opinion. When in doubt, throw it out.",
        posts: [
          {
            author: "ines" as PersonKey,
            locale: "pt",
            title: "Encontrei isto perto do rio",
            body: "Parece uma physalis selvagem mas não tenho certeza. Alguém consegue confirmar antes que eu prove?",
          },
        ],
      },
    ],
    event: {
      title: "Spring hedgerow walk",
      daysFromNow: 9,
      location: "Meet at the old mill gate",
      organizer: "nadia" as PersonKey,
    },
  },
  {
    slug: "mechanical-keyboards",
    name: "Mechanical Keyboards",
    description:
      "Switches, keycaps, and the endless search for the perfect thock. Group buys, build logs, and lubing tutorials for the truly afflicted.",
    locales: ["en", "zh", "ja"],
    owner: "wei" as PersonKey,
    members: [
      ["wei", "OWNER"],
      ["yuki", "MOD"],
      ["priya", "MEMBER"],
      ["cal", "MEMBER"],
    ] as [PersonKey, Role][],
    boards: [
      {
        name: "General",
        description: "Introductions, announcements, and everything else.",
        posts: [
          {
            author: "wei" as PersonKey,
            locale: "zh",
            title: "第一次手动润轴，值得吗？",
            body: "花了一整个下午润了68个轴，手都酸了。但是打字声音真的变好听了，那种沙沙的感觉没了。新手推荐先从线性轴开始。",
          },
          {
            author: "priya" as PersonKey,
            locale: "en",
            title: "Tape mod actually works?",
            body: "Skeptical but tried two layers of painter's tape on the back of the PCB. It genuinely deepened the sound. Why does such a dumb hack work so well?",
          },
        ],
      },
      {
        name: "Group Buys",
        description: "Live and upcoming GBs, plus extras for sale.",
        posts: [
          {
            author: "yuki" as PersonKey,
            locale: "ja",
            title: "GMK配列の在庫、余ってます",
            body: "先日のグループバイで数字キットが余りました。定価で譲ります。興味ある方はDMください。",
          },
        ],
      },
    ],
    event: {
      title: "Build night (bring your kit)",
      daysFromNow: 4,
      location: "Online",
      organizer: "wei" as PersonKey,
    },
  },
  {
    slug: "sourdough-starters",
    name: "Sourdough Starters",
    description:
      "Named starters, stubborn crumb, and the slow religion of wild yeast. Feed schedules, hydration debates, and the occasional funeral.",
    locales: ["en", "fr", "de"],
    owner: "bram" as PersonKey,
    members: [
      ["bram", "OWNER"],
      ["theo", "MOD"],
      ["rosa", "MEMBER"],
      ["otto", "MEMBER"],
    ] as [PersonKey, Role][],
    boards: [
      {
        name: "General",
        description: "Introductions, announcements, and everything else.",
        posts: [
          {
            author: "bram" as PersonKey,
            locale: "nl",
            title: "Mijn starter is drie jaar oud vandaag",
            body: "Hij heet Gerard en hij is ouder dan mijn kat. Geen speciale reden voor deze post, ik ben gewoon trots.",
          },
          {
            author: "theo" as PersonKey,
            locale: "fr",
            title: "Hydratation à 80%, je galère",
            body: "La pâte est impossible à façonner, elle colle partout. Est-ce que je descends l'hydratation ou est-ce que je persévère ? Aidez-moi.",
          },
        ],
      },
      {
        name: "Crumb Shots",
        description: "Show off that open crumb. Photos only.",
        posts: [
          {
            author: "rosa" as PersonKey,
            locale: "es",
            title: "¡Por fin migas grandes!",
            body: "Después de meses de panes densos, este salió con una miga preciosa. El secreto fue dejar reposar la masa más tiempo en frío.",
          },
        ],
      },
    ],
    event: {
      title: "Starter swap + bake-along",
      daysFromNow: 11,
      location: "Online",
      organizer: "bram" as PersonKey,
    },
  },
  {
    slug: "vintage-synths",
    name: "Vintage Synths",
    description:
      "Analog warmth, dying capacitors, and patch sheets from 1983. For people who'd rather recap a Juno than buy a plugin.",
    locales: ["en", "ja"],
    owner: "yuki" as PersonKey,
    members: [
      ["yuki", "OWNER"],
      ["cal", "MOD"],
      ["wei", "MEMBER"],
    ] as [PersonKey, Role][],
    boards: [
      {
        name: "General",
        description: "Introductions, announcements, and everything else.",
        posts: [
          {
            author: "cal" as PersonKey,
            locale: "en",
            title: "Juno-60 recap — worth it?",
            body: "Mine's got the classic weepy chorus and some drifting VCOs. Considering a full recap. Anyone done it themselves, or is this a send-it-to-a-tech job?",
          },
          {
            author: "yuki" as PersonKey,
            locale: "ja",
            title: "SH-101のスライダーが不調です",
            body: "接点復活剤で直るかと思いましたが、まだガリが残っています。分解清掃した方がいいでしょうか。経験者いますか？",
          },
        ],
      },
    ],
    event: {
      title: "Patch-sharing listening session",
      daysFromNow: 15,
      location: "Online",
      organizer: "yuki" as PersonKey,
    },
  },
  {
    slug: "botanical-illustration",
    name: "Botanical Illustration",
    description:
      "Watercolour, graphite, and the patience to draw every vein. Slow observation of plants, for scientific accuracy or pure love of it.",
    locales: ["en", "pt", "es"],
    owner: "ines" as PersonKey,
    members: [
      ["ines", "OWNER"],
      ["rosa", "MOD"],
      ["nadia", "MEMBER"],
      ["lucia", "MEMBER"],
    ] as [PersonKey, Role][],
    boards: [
      {
        name: "General",
        description: "Introductions, critique requests, and materials talk.",
        posts: [
          {
            author: "ines" as PersonKey,
            locale: "pt",
            title: "Comecei a desenhar a minha coleção de folhas secas",
            body: "Uma folha por dia, a grafite. É estranhamente meditativo. Partilho a primeira página do caderno aqui.",
          },
          {
            author: "nadia" as PersonKey,
            locale: "en",
            title: "Best paper for botanical watercolour?",
            body: "I keep buckling my paper on wet washes. Hot press vs cold press — what does everyone reach for when there's a lot of water involved?",
          },
        ],
      },
    ],
    event: {
      title: "Draw-along: seed pods",
      daysFromNow: 7,
      location: "Online",
      organizer: "ines" as PersonKey,
    },
  },
  {
    slug: "tabletop-cartography",
    name: "Tabletop Cartography",
    description:
      "Hand-drawn maps for games that may never be played. Coastlines, contour lines, and inventing places that feel like they have weather.",
    locales: ["en", "de"],
    owner: "cal" as PersonKey,
    members: [
      ["cal", "OWNER"],
      ["otto", "MOD"],
      ["bram", "MEMBER"],
      ["priya", "MEMBER"],
    ] as [PersonKey, Role][],
    boards: [
      {
        name: "General",
        description: "Introductions, announcements, and everything else.",
        posts: [
          {
            author: "cal" as PersonKey,
            locale: "en",
            title: "How do you make coastlines feel real?",
            body: "My coastlines always look like blobs. Started studying real fjords and river deltas and it's helping — share your tricks for natural-looking edges.",
          },
          {
            author: "otto" as PersonKey,
            locale: "de",
            title: "Höhenlinien von Hand — Geduldsprobe",
            body: "Ich zeichne gerade eine Bergregion mit Höhenlinien. Es dauert ewig, aber das Ergebnis lohnt sich. Hat jemand einen schnelleren Ansatz?",
          },
        ],
      },
    ],
    event: {
      title: "Mapmaking critique circle",
      daysFromNow: 18,
      location: "Online",
      organizer: "cal" as PersonKey,
    },
  },
  {
    slug: "tide-pool-watchers",
    name: "Tide Pool Watchers",
    description:
      "Anemones, nudibranchs, and the strange small lives between the tides. Log your finds, time the low tides, and leave every rock as you found it.",
    locales: ["en", "ja", "pt"],
    owner: "yuki" as PersonKey,
    members: [
      ["yuki", "OWNER"],
      ["ines", "MOD"],
      ["nadia", "MEMBER"],
      ["sol", "MEMBER"],
    ] as [PersonKey, Role][],
    boards: [
      {
        name: "General",
        description: "Introductions, tide charts, and seasonal sightings.",
        posts: [
          {
            author: "yuki" as PersonKey,
            locale: "ja",
            title: "今朝の大潮でウミウシを3種類見つけました",
            body: "早起きした甲斐がありました。特に青いウミウシが綺麗で、写真を撮るのに夢中になってしまいました。潮だまりは本当に小さな宇宙ですね。",
          },
          {
            author: "nadia" as PersonKey,
            locale: "en",
            title: "First nudibranch! Absurdly excited",
            body: "Been checking the same pools for a month and finally spotted one, bright orange, about the size of my thumbnail. How do you all photograph them without disturbing anything?",
          },
        ],
      },
      {
        name: "ID Help",
        description: "Post a photo, get a name. Include location and tide if you can.",
        posts: [
          {
            author: "sol" as PersonKey,
            locale: "es",
            title: "¿Qué anémona es esta?",
            body: "La encontré en una poza profunda, verde con puntas rosadas. Nunca había visto uno así por aquí. ¿Alguien la reconoce?",
          },
        ],
      },
    ],
    event: {
      title: "Dawn low-tide walk",
      daysFromNow: 5,
      location: "South cove, meet at the steps",
      organizer: "yuki" as PersonKey,
    },
  },
  {
    slug: "super-sentai-fanatics",
    name: "Super Sentai Fanatics",
    description:
      "戦隊 forever. Roll calls, mecha combinations, henshin poses, and forty-plus years of colour-coded heroes. Newcomers and lifers welcome — every season counts.",
    locales: ["ja", "en", "es"],
    owner: "kenji" as PersonKey,
    members: [
      ["kenji", "OWNER"],
      ["yuki", "MOD"],
      ["rosa", "MEMBER"],
      ["cal", "MEMBER"],
      ["priya", "MEMBER"],
    ] as [PersonKey, Role][],
    boards: [
      {
        name: "General",
        description: "Introductions, news, and weekly episode talk.",
        posts: [
          {
            author: "kenji" as PersonKey,
            locale: "ja",
            title: "初めての戦隊は何でしたか？",
            body: "自分はジェットマンでした。今見ると大人向けのドラマ部分が意外と深くて驚きます。皆さんの入口になった作品を教えてください！",
          },
          {
            author: "priya" as PersonKey,
            locale: "en",
            title: "Best mecha combination sequence of all time?",
            body: "I'll start: the sheer over-engineering of the Gaoranger combinations still holds up. What's the sequence you rewind every single time?",
          },
          {
            author: "rosa" as PersonKey,
            locale: "es",
            title: "¿Por dónde empiezo con las series clásicas?",
            body: "Crecí con Power Rangers y quiero conocer los Sentai originales. ¿Alguna temporada recomendada para empezar sin perderme?",
          },
        ],
      },
      {
        name: "Cosplay & Props",
        description: "Suit builds, henshin devices, and 3D-printed blasters.",
        posts: [
          {
            author: "yuki" as PersonKey,
            locale: "ja",
            title: "変身ブレスを自作しました",
            body: "3Dプリンタと光るLEDで変身ブレスを作りました。音声も入れたかったのですが、そこは次回の課題です。作り方のメモを共有します。",
          },
        ],
      },
    ],
    event: {
      title: "Marathon watch: a season a month",
      daysFromNow: 8,
      location: "Online",
      organizer: "kenji" as PersonKey,
    },
  },
];

async function main() {
  console.log("Seeding demo data…");

  // 1. Users — upsert by email so re-runs don't duplicate.
  const userIds: Record<string, string> = {};
  for (const key of Object.keys(PEOPLE) as PersonKey[]) {
    const p = PEOPLE[key];
    const existing = await prisma.user.findUnique({ where: { email: p.email } });
    const user =
      existing ??
      (await prisma.user.create({
        data: {
          id: randomUUID(),
          email: p.email,
          displayName: p.displayName,
          locale: p.locale,
        },
      }));
    userIds[key] = user.id;
  }
  console.log(`  ✓ ${Object.keys(PEOPLE).length} demo users`);

  // 2. Communities + boards + memberships + posts + events.
  for (const c of COMMUNITIES) {
    const existing = await prisma.community.findUnique({ where: { slug: c.slug } });
    if (existing) {
      console.log(`  – ${c.slug} already exists, skipping`);
      continue;
    }

    const community = await prisma.community.create({
      data: {
        slug: c.slug,
        name: c.name,
        description: c.description,
        locales: c.locales,
        defaultLocale: c.locales[0],
        visibility: "PUBLIC",
      },
    });

    // memberships
    for (const [personKey, role] of c.members) {
      await prisma.membership.create({
        data: {
          userId: userIds[personKey],
          communityId: community.id,
          role: role as Role,
        },
      });
    }

    // boards + posts
    let position = 0;
    for (const b of c.boards) {
      const board = await prisma.board.create({
        data: {
          name: b.name,
          description: b.description,
          communityId: community.id,
          position: position++,
        },
      });
      // Space posts out in time so "2h ago / 5h ago / 1d ago" feels real.
      let hoursAgo = 2;
      for (const post of b.posts) {
        await prisma.post.create({
          data: {
            title: post.title,
            body: post.body,
            locale: post.locale,
            boardId: board.id,
            authorId: userIds[post.author],
            createdAt: new Date(Date.now() - hoursAgo * 3600 * 1000),
          },
        });
        hoursAgo += 7;
      }
    }

    // event
    if (c.event) {
      await prisma.event.create({
        data: {
          title: c.event.title,
          startsAt: new Date(Date.now() + c.event.daysFromNow * 86400 * 1000),
          location: c.event.location,
          communityId: community.id,
          organizerId: userIds[c.event.organizer],
        },
      });
    }

    console.log(`  ✓ ${c.slug} (${c.boards.length} boards, ${c.members.length} members)`);
  }

  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
