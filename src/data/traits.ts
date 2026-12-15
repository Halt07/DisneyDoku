// The traits a character can have (Era, Role, Kind, Gender, Appearance, Special),
// how they're grouped into categories, and how well known a character is (Renown)

export interface DisneyCharacter {
  name: string;
  traits: string[];
  renown: string;
  movie: string;
}

export enum Renown {
  Forgotten = "Forgotten",
  Rare = "Rare",
  Common = "Common",
  Popular = "Popular",
}

export enum Era {
  Obscure = "Obscure Disney",
  Classic = "Classic Disney",
  Channel = "Disney Channel Original",
  ModernChannel = "Modern Disney Channel",
  Junior = "Disney Junior",
  Popular = "Popular Disney",
  Afternoon = "Disney Afternoon",
  Renaissance = "Disney Renaissance",
  Pixar = "Pixar",
  Modern = "Modern Disney",
}
//Consider splitting Modern into Post-Renaissance(2000-2008) and Revival Era(2009+)
//Consider adding Disney TVA(2010-present)

export enum Role {
  Hero = "Hero",
  Heroine = "Heroine",
  Villain = "Villain",
  Sidekick = "Sidekick",
  Royalty = "Royalty",
  Parent = "Parent",
  Rich = "Rich",
  Mentor = "Mentor",
}

export enum Kind {
  Human = "Human",
  Near = "Near Human",
  Animal = "Animal",
  Magical = "Magical",
  Toy = "Toy",
  Robot = "Robot",
  Monster = "Monster",
}

export enum Gender {
  Male = "Male",
  Female = "Female",
}

// The colors a player would name when describing how a character looks: the outfit for a clothed
// character, the body for one without clothes, and both when each stands out (Dumbo's gray body and
// yellow hat). A body somewhere between two colors gets the one most people would say.
export enum Appearance {
  Blue = "Wears Blue",
  Red = "Wears Red",
  Pink = "Wears Pink",
  Orange = "Wears Orange",
  White = "Wears White",
  Black = "Wears Black",
  Yellow = "Wears Yellow",
  Green = "Wears Green",
  Purple = "Wears Purple",
  Brown = "Wears Brown",
  Gray = "Wears Gray",
  Armor = "Wears Armor",
}

export enum Special {
  Musical = "Musical",
  Transforms = "Transforms",
  Tech = "Uses Tech",
  Silent = "Non-Verbal",
  Powers = "Has Powers",
  Fly = "Can Fly",
  Underwater = "Underwater",
  Siblings = "Has Siblings",
  Sequel = "From a Sequel/Spinoff",
  Reformed = "Reformed",
  Dies = "Dies",
}

export const Trait = {
  ...Era,
  ...Role,
  ...Kind,
  ...Gender,
  ...Appearance,
  ...Special,
} as const;

export type TraitsType = (typeof Trait)[keyof typeof Trait];

export const TRAIT_CATEGORIES = {
  era: [Era.Popular, Era.Obscure, Era.Classic, Era.Afternoon, Era.Channel, Era.ModernChannel, Era.Junior, Era.Renaissance, Era.Pixar, Era.Modern],
  role: [Role.Hero, Role.Heroine, Role.Villain, Role.Sidekick, Role.Royalty, Role.Parent, Role.Rich, Role.Mentor],
  type: [Kind.Human, Kind.Near, Kind.Animal, Kind.Magical, Kind.Toy, Kind.Robot, Kind.Monster, Gender.Male, Gender.Female],
  appearance: [Appearance.Blue, Appearance.Red, Appearance.Pink, Appearance.Orange, Appearance.White, Appearance.Black, Appearance.Purple, Appearance.Yellow, Appearance.Brown, Appearance.Green, Appearance.Gray, Appearance.Armor],
  special: [Special.Musical, Special.Transforms, Special.Tech, Special.Silent,  Special.Powers, Special.Fly, Special.Underwater, Special.Siblings, Special.Sequel, Special.Reformed, Special.Dies]
};

export const ALL_TRAITS = [
  ...TRAIT_CATEGORIES.era,
  ...TRAIT_CATEGORIES.role,
  ...TRAIT_CATEGORIES.type,
  ...TRAIT_CATEGORIES.appearance,
  ...TRAIT_CATEGORIES.special
];
