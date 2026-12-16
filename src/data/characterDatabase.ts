// Disney Character Database (the front door)
// Everything in src/data, re-exported, so the app imports from here. The modules themselves
// don't: each imports from the module a name lives in, so nothing loops back through this file.
//   ./traits         DisneyCharacter, the trait enums, TRAIT_CATEGORIES, ALL_TRAITS
//   ./eras/          the characters, one file per era, combined into `characters` by ./eras/index
//   ./traitRankings  each trait's characters from rarest to best known (for the uniqueness score)
//   ./databaseUtils  finding, validating, searching and scoring characters, and dev helpers
export * from './traits';
export * from './eras';
export * from './traitRankings';
export * from './databaseUtils';
export * from './aliases';
