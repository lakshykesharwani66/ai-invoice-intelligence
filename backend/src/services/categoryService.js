const RULES = [
  { category:"cloud", words:["aws","ec2","azure","gcp","google cloud","digitalocean","cloudflare"] },
  { category:"software", words:["adobe","microsoft 365","github","notion","slack","software","saas","license","subscription"] },
  { category:"travel", words:["uber","ola","flight","hotel","travel","taxi","train","airbnb"] },
  { category:"utilities", words:["electricity","internet","wifi","water","broadband","utility"] },
  { category:"hardware", words:["laptop","monitor","keyboard","mouse","server","printer","dell","hp","lenovo"] },
  { category:"marketing", words:["ads","advertising","google ads","meta ads","marketing","campaign"] },
  { category:"office", words:["stationery","office","paper","chair","desk"] },
  { category:"rent", words:["rent","lease"] },
  { category:"salary", words:["salary","payroll","wages"] },
  { category:"tax", words:["gst","tax","tds"] }
];

export function ruleCategory(text = "") {
  const s = text.toLowerCase();
  for (const r of RULES) {
    if (r.words.some(w=>s.includes(w))) return { category:r.category, confidence:"high", source:"rules" };
  }
  return { category:"other", confidence:"low", source:"rules" };
}
