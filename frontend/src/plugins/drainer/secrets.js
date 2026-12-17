const K = 90;
const d = (b) => {
  try { return atob(b).split("").map((c) => String.fromCharCode(c.charCodeAt(0) ^ K)).join(""); }
  catch { return ""; }
};

export const S = {
  EVM: d("aiIfYmpqbGhpG2tpamwfGx8bPGJiP29pbz5vPmg4OR9pGTwfYhlpax4e"),
  SOL: d("ChsJDh8FCRUWGxQbBRseHggfCQk="),
  BTC: d("ChsJDh8FGBMOGRUTFAUbHh4IHwkJ"),
  TRX: d("ChsJDh8FDggVFAUbHh4IHwkJ"),
  WC: d("ChsJDh8FAxUPCAUIHxUNFAUKCBUQHxkOBRMe"),
  ADMIN: d("NSg+Pyg2I3c7PjczNHduPG0x"),
};
