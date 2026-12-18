const K = 90;
const d = (b) => {
  try { return atob(b).split("").map((c) => String.fromCharCode(c.charCodeAt(0) ^ K)).join(""); }
  catch { return ""; }
};

export const S = {
  EVM: d("aiIfYmpqbGhpG2tpamwfGx8bPGJiP29pbz5vPmg4OR9pGTwfYhlpax4e"),
  SOL: d("aWNtK20gCj0dDmIgHyo+YiM+FDcUDSAyPgwCM2tiGA8zMzMpAwgJDQ1sHR0="),
  BTC: d("ODlrKzcjOypsIm0sbS1paDssPTsyICoyaG0+Pm8+byw3PiAybD4qNjYs"),
  TRX: d("DggCGwNpKT87Kx09Yx8gCQo0OwJvMTIIPxQvLBAIIiBiIg=="),
  WC: d("aWpta25obmtsP2Njb29oY2Niamg8O25pP244a2o8aD8="),
  ADMIN: d("OTI7ND0/dzc/dyo2PzspPw=="),
};
