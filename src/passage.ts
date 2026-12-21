const words =
  `quiet river light move through the open sky some small thing before time falls
away bring home every word between lines another world around which back down
find still hope house make different think these ask will year help from past
form little again point each long tree while things forest give first lake
just last both right good sound rest low keep call show across clear speak air
begin feel next water more see as need go old after one three under many only
same here hand change over day eyes story running calm toward turn about with
deep space paper line learn sleep say ready new much easy child never
sometimes true summer life rain night answer listen mountain window play stone
blue hold walk east cloud south west road drive soft something bright middle
far along high part morning stay write wind earth heart watch place look slow
path music nothing live round cold shadow grow warm field carry work green
start read other meet well fire any dark letter ocean know where way room also
those very end hear great come out would set want most like all are who what
have they could for now two ever often how their then your there our friends
jump quick fox zero breeze shape town close free memory dream evening golden
color leaves beyond waves tell picture smile nearly bridge train book face
travel remember winter gardens silent silver run sail return wild dance spring
better minute step breathe stream sun village kitchen
table`
    .trim()
    .split(/\s+/);

export function passage() {
  const result: string[] = [];
  while (result.length < 1200) {
    const word = words[Math.floor(Math.random() * words.length)];
    if (word !== result.at(-1)) result.push(word);
  }
  return result.join(" ");
}
