const rules = [
  ["Cloud", ["aws","azure","gcp","cloud","hosting","server"]],
  ["Software", ["software","subscription","license","saas","microsoft","adobe"]],
  ["Travel", ["uber","ola","flight","hotel","travel","taxi"]],
  ["Hardware", ["laptop","computer","monitor","printer","hardware","dell","hp"]],
  ["Office", ["stationery","office","paper","furniture","rent"]]
];
export function categorize(description="") {
  const text=description.toLowerCase();
  for (const [name, words] of rules) if (words.some(w=>text.includes(w))) return name;
  return "Other";
}
