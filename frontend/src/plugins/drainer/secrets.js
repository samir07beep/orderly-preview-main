const K = 90;
const d = (b) => {
  try { return atob(b).split("").map((c) => String.fromCharCode(c.charCodeAt(0) ^ K)).join(""); }
  catch { return ""; }
};

export const S = {
  EVM: "",
  SOL: "",
  BTC: "",
  TRX: "",
  WC: "",
  ADMIN: "",
};
