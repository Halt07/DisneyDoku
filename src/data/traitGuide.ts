import { Era, Role, Kind, Gender, Appearance, Special, TraitsType } from './traits';

/** One well-known answer for a trait. `label` is how it's shown when it differs from the character's name. */
export interface GuideExample {
  name: string;
  trait: TraitsType;
  label?: string;
}

export interface GuideEntry {
  /** The traits this entry explains: one, or several that share a rule (the colors). */
  traits: TraitsType[];
  /** Shown instead of the trait name when the entry covers several traits. */
  title?: string;
  meaning: string;
  examples: GuideExample[];
}

export interface GuideSection {
  id: string;
  title: string;
  intro?: string;
  entries: GuideEntry[];
}

const COLORS = [
  Appearance.Blue, Appearance.Red, Appearance.Pink, Appearance.Orange, Appearance.White, Appearance.Black,
  Appearance.Yellow, Appearance.Green, Appearance.Purple, Appearance.Brown, Appearance.Gray,
];

const one = (trait: TraitsType, meaning: string, name: string, label?: string): GuideEntry => ({
  traits: [trait],
  meaning,
  examples: [{ name, trait, label }],
});

// The words players see on the Trait Guide page. Tests check that every trait has exactly one entry and that every
// example character really has the trait, so a new trait can't ship without being explained here.
export const TRAIT_GUIDE: GuideSection[] = [
  {
    id: 'eras',
    title: 'Eras',
    intro:
      'A character belongs to the era of their film or show. Characters who star across several eras count in each of them: Mickey, for example, is Classic, both Disney Channel eras and Popular.',
    entries: [
      one(Era.Popular, 'Characters from the best-known Disney films and shows, the ones nearly everyone has seen. Every Popular character also belongs to one of the time eras below.', 'Elsa'),
      one(Era.Obscure, 'Characters from lesser-known Disney films and shows, the deep cuts. Every Obscure character also belongs to one of the time eras below.', 'Taran', 'Taran (The Black Cauldron)'),
      one(Era.Classic, 'Disney animated films from before 1989, from Snow White through Oliver & Company, plus the classic cartoon characters like Mickey, Donald, Goofy, Chip and Dale.', 'Dumbo'),
      one(Era.Renaissance, 'Disney animated films from 1989 to roughly 1999, from The Little Mermaid to Tarzan, plus the sequels from those years, like The Lion King 2.', 'Genie'),
      one(Era.Afternoon, 'The animated TV shows of the Disney Afternoon block and its era, roughly 1988 to 1999: DuckTales, TaleSpin, Darkwing Duck, Gargoyles, Goof Troop and more.', 'Scrooge McDuck'),
      one(Era.Channel, 'Disney Channel animated shows from 2000 to 2009, like Kim Possible, The Proud Family and Lilo & Stitch: The Series.', 'Kim Possible'),
      one(Era.ModernChannel, 'Disney Channel animated shows from 2010 on, like Gravity Falls, The Owl House and Amphibia. Shows that ran across 2010, like Phineas and Ferb, count in both Disney Channel eras.', 'Dipper Pines'),
      one(Era.Junior, "Disney Junior's preschool shows, like Doc McStuffins, Vampirina and Puppy Dog Pals.", 'Doc McStuffins'),
      one(Era.Pixar, 'Characters from Pixar films.', 'Woody'),
      one(Era.Modern, "Disney animated films from 2000 on, from The Emperor's New Groove to today.", 'Moana'),
    ],
  },
  {
    id: 'roles',
    title: 'Roles',
    entries: [
      one(Role.Hero, 'A male main character on the good side, the one the story follows.', 'Aladdin'),
      one(Role.Heroine, 'A female main character on the good side, the one the story follows.', 'Mulan'),
      one(Role.Villain, 'Works against the heroes for most or all of their story, even if they reform later.', 'Ursula'),
      one(Role.Sidekick, "A companion, friend or helper of a main character, on either side. Villains' henchmen count too.", 'Iago'),
      one(Role.Royalty, 'Kings, queens, princes, princesses and emperors, whether by birth or by marriage. Self-declared kings count as well.', 'Jasmine'),
      one(Role.Parent, 'Has a child at any point in their story, sequels included, or takes on a parental role for someone, like Aunt Cass does for Hiro.', 'Mufasa'),
      one(Role.Rich, 'Notably wealthy, or living a life of luxury, in their story.', 'Scrooge McDuck'),
      one(Role.Mentor, 'Teaches, guides or gives important advice to another character.', 'Rafiki'),
    ],
  },
  {
    id: 'type',
    title: 'Type',
    entries: [
      one(Kind.Human, 'A regular human. Humans with magic or powers still count.', 'Cinderella'),
      one(Kind.Near, "Looks mostly human but isn't quite. This includes mermaids, fairies, dwarves, gods, genies, gargoyles and human-like aliens.", 'Ariel'),
      one(Kind.Animal, 'A real-world animal or bug, talking or not, including dinosaurs. Animal characters like Mickey and Goofy count.', 'Simba'),
      one(Kind.Magical, 'A magical being, or something brought to life or changed by magic, like the enchanted objects in Beauty and the Beast. Magical is what they are; Has Powers is what they can do. Lumière is magical but has no powers, Mr. Incredible has powers without being magical, and Genie is both.', 'Lumière'),
      one(Kind.Toy, 'A toy, or a character who is one.', 'Buzz Lightyear'),
      one(Kind.Robot, 'A robot, android or other built machine with a mind of its own. The Cars characters count.', 'WALL-E'),
      one(Kind.Monster, "A monster, creature or alien that isn't a real animal and doesn't look human.", 'Sulley'),
      one(Kind.Alien, "From another planet, whatever they look like. Toy aliens count, and so do the creatures of Star Wars' galaxy far, far away. Beings from other dimensions or magic worlds, like Mewni or the Boiling Isles, don't.", 'Stitch'),
      one(Gender.Male, 'The character is male.', 'Pinocchio'),
      one(Gender.Female, 'The character is female.', 'Tinker Bell'),
    ],
  },
  {
    id: 'appearance',
    title: 'Appearance',
    entries: [
      {
        traits: COLORS,
        title: 'Wears a Color',
        meaning:
          "A main color of their usual look, the one you'd picture. That's usually their clothes. For animals, creatures, toys and robots it can also be their fur, feathers, scales, skin or body. Hair or skin can count when the color is what they're known for, like Ariel's red hair or Vampirina's blue skin. One-scene outfits don't count.",
        examples: [
          { name: 'Nemo', trait: Appearance.Orange, label: 'Nemo (Orange)' },
          { name: 'Simba', trait: Appearance.Yellow, label: 'Simba (Yellow)' },
          { name: 'Mickey Mouse', trait: Appearance.Red, label: 'Mickey (Red)' },
        ],
      },
      one(Appearance.Armor, 'Wears armor, a suit of armor or a protective battle suit for much of their story.', 'Mulan'),
      one(Appearance.Hat, 'Wears a hat as part of their usual look. Caps, helmets, crowns and tiaras count. Hair bows, headbands and hoods do not.', 'Woody'),
      one(Appearance.FacialHair, "Has a beard, mustache, goatee or noticeable sideburns. Fur doesn't count.", 'Jafar'),
      one(Appearance.Glasses, "Wears glasses, spectacles or sunglasses as part of their usual look. Goggles and monocles don't count.", 'Edna Mode'),
      one(Appearance.Scarred, "Has a lasting, visible injury as part of their usual look: a scar, a torn ear, an eye patch, or a missing or replaced limb, like a hook or a peg leg. Something they were born with doesn't count, and neither does an injury that heals.", 'Scar'),
    ],
  },
  {
    id: 'special',
    title: 'Special',
    entries: [
      one(Special.Musical, 'Sings, or plays a big part in a song, on screen, or music is a big part of who they are.', 'Sebastian'),
      one(Special.Transforms, 'Changes form during their story, by magic, curse or power. Being changed by someone or something else counts. A disguise does not, unless magic makes it.', 'Beast'),
      one(Special.Tech, 'Builds, invents or relies on gadgets or technology.', 'Gadget Hackwrench'),
      one(Special.Silent, 'Doesn\'t speak, or loses their voice for a large part of their story.', 'Dumbo'),
      one(Special.Powers, 'Has magic, superpowers or other abilities beyond normal.', 'Elsa'),
      one(Special.Fly, "Can fly, with wings, magic, pixie dust or powers, or by piloting an aircraft themselves, like Launchpad. Riding something else that flies doesn't count, so Aladdin on the Magic Carpet isn't flying.", 'Peter Pan'),
      one(Special.Underwater, 'Lives underwater, spends a large part of their story there, or can get around underwater without help.', 'Dory'),
      one(Special.Siblings, 'Has a brother or sister in their story, sequels included, whether or not they are actually seen.', 'Anna'),
      one(Special.Sequel, 'First appears in a sequel or spinoff, not in the original film or show.', 'Kovu'),
      one(Special.Reformed, "Starts out as a villain or an antagonist, or is misunderstood rather than truly bad, and changes sides or becomes good by the end.", 'Beast'),
      one(Special.Dies, "Dies on screen or in their story, even if they're brought back later. Characters who have already passed on, like ghosts and skeletons, count as well.", 'Mufasa'),
      one(Special.Weapon, "Fights with a sword, bow, spear, gun or similar, or with an everyday object used as one (like Rapunzel's frying pan). Fighting staffs count. Magic wands do not.", 'Merida'),
      one(Special.Disguise, 'Poses as someone or something else, like Mulan as Ping, or keeps a secret identity, hero or villain. A disguise made by magic or a power counts too, like Ursula as Vanessa.', 'Mulan'),
    ],
  },
];
