// Extracts the pure logic core from index.html and tests it. Run: node tests/run-tests.js
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const core = html.split("/*CORE-START*/")[1].split("/*CORE-END*/")[0];
const api = new Function(core + ";return {CELLS,ORGANELLES,SIZES,organellesIn,sharedBy,onlyIn,searchOrganelles,compareRows,howManyFit,formatSize,realSizeUm,surfaceToVolume,makeQuiz,scoreQuiz};")();
let pass = 0, fail = 0;
function t(name, cond) { if (cond) { pass++; } else { fail++; console.log("FAIL:", name); } }
function eq(name, a, b) { t(name + ` (got ${a}, want ${b})`, a === b); }
const ids = l => l.map(o => o.id);

// Data integrity
eq("16 organelles", api.ORGANELLES.length, 16);
eq("unique ids", new Set(ids(api.ORGANELLES)).size, 16);
t("every organelle has name/simple/job/fact", api.ORGANELLES.every(o => o.name && o.simple && o.job.length > 40 && o.fact.length > 40));
t("foundIn only valid cells", api.ORGANELLES.every(o => o.foundIn.length >= 1 && o.foundIn.every(c => api.CELLS[c])));
eq("10 sizes", api.SIZES.length, 10);
t("sizes sorted ascending", api.SIZES.every((s, i) => i === 0 || s.nm >= api.SIZES[i - 1].nm));

// Biology facts (textbook)
t("animal has nucleus+mitochondria", ids(api.organellesIn("animal")).includes("nucleus") && ids(api.organellesIn("animal")).includes("mitochondria"));
t("animal has NO chloroplast/cell wall", !ids(api.organellesIn("animal")).includes("chloroplast") && !ids(api.organellesIn("animal")).includes("cellwall"));
t("plant has chloroplast+wall+vacuole", ["chloroplast", "cellwall", "vacuole"].every(id => ids(api.organellesIn("plant")).includes(id)));
t("bacteria has NO nucleus/mitochondria", !ids(api.organellesIn("bacteria")).includes("nucleus") && !ids(api.organellesIn("bacteria")).includes("mitochondria"));
t("bacteria has nucleoid+plasmid+flagellum", ["nucleoid", "plasmid", "flagellum"].every(id => ids(api.organellesIn("bacteria")).includes(id)));
eq("shared by all three = ribosome, membrane, cytoplasm", ids(api.sharedBy(["animal", "plant", "bacteria"])).sort().join(","), "cytoplasm,membrane,ribosome");
eq("plant-only = chloroplast", ids(api.onlyIn("plant")).join(","), "chloroplast");
eq("bacteria-only count", api.onlyIn("bacteria").length, 3);
eq("animal-only = lysosome, centrosome", ids(api.onlyIn("animal")).sort().join(","), "centrosome,lysosome");

// Search
eq("empty search returns cell list", api.searchOrganelles("", "animal").length, api.organellesIn("animal").length);
t("search 'energy' finds mitochondria", ids(api.searchOrganelles("energy", "animal")).includes("mitochondria"));
t("search 'wall' in animal finds nothing", api.searchOrganelles("wall", "animal").length === 0);
t("search 'wall' in plant finds cell wall", ids(api.searchOrganelles("wall", "plant")).includes("cellwall"));
t("search is case-insensitive", ids(api.searchOrganelles("DNA", "bacteria")).length >= 2);
t("nonsense search empty", api.searchOrganelles("zzzz", null).length === 0);

// Compare
eq("compare rows = organelles", api.compareRows().length, 16);
const nuc = api.compareRows().find(r => r.id === "nucleus");
t("nucleus row animal+plant, not bacteria", nuc.animal && nuc.plant && !nuc.bacteria);

// Size maths
eq("hair/bacteria = 35 across", api.howManyFit(70000, 2000), 35);
eq("coin/ribosome = 800000", api.howManyFit(20000000, 25), 800000);
eq("same size fits 1", api.howManyFit(100, 100), 1);
eq("zero guarded", api.howManyFit(100, 0), null);
eq("negative guarded", api.howManyFit(-5, 10), null);
eq("format 25nm", api.formatSize(25), "25 nm");
eq("format 2000nm", api.formatSize(2000), "2 µm");
eq("format 50000nm", api.formatSize(50000), "50 µm");
eq("format 500000nm", api.formatSize(500000), "0.5 mm");
eq("format coin", api.formatSize(20000000), "2 cm");
eq("format invalid", api.formatSize(0), "—");

// Microscope maths: 30mm photo at 1000x -> 30 µm real
eq("real size 30mm@1000x", api.realSizeUm(30, 1000), 30);
eq("real size 10mm@400x", api.realSizeUm(10, 400), 25);
eq("real size zero magnification guarded", api.realSizeUm(10, 0), null);

// Surface/volume: 3/r
eq("SA/V r=1", api.surfaceToVolume(1), 3);
eq("SA/V r=10", api.surfaceToVolume(10), 0.3);
t("SA/V falls as cell grows", api.surfaceToVolume(100) < api.surfaceToVolume(10));
eq("SA/V zero guarded", api.surfaceToVolume(0), null);

// Quiz: deterministic, well-formed, scoreable — many seeds
for (let seed = 1; seed <= 50; seed++) {
  const q = api.makeQuiz(seed, 10);
  if (q.length !== 10) { t("quiz length seed " + seed, false); break; }
  if (!q.every(x => x.options.includes(x.answer))) { t("answer in options seed " + seed, false); break; }
  if (!q.every(x => new Set(x.options).size === x.options.length)) { t("unique options seed " + seed, false); break; }
  if (seed === 50) t("50 seeds: 10 questions, answer present, options unique", true);
}
const q1 = api.makeQuiz(42, 10), q2 = api.makeQuiz(42, 10);
eq("same seed same quiz", JSON.stringify(q1), JSON.stringify(q2));
t("different seed different quiz", JSON.stringify(api.makeQuiz(1, 10)) !== JSON.stringify(api.makeQuiz(2, 10)));
eq("perfect score", api.scoreQuiz(q1, q1.map(q => q.answer)).percent, 100);
eq("zero score", api.scoreQuiz(q1, q1.map(() => "nope")).right, 0);
eq("half score", api.scoreQuiz(q1, q1.map((q, i) => i < 5 ? q.answer : "nope")).percent, 50);

// HTML sanity: offline, no external refs, disclaimer, branding
t("no external http refs in page", !/src="http|href="http/.test(html));
t("educational disclaimer present", html.includes("not medical advice"));
t("ADIN footer present", html.includes("Built by ADIN"));
t("viewport meta present", html.includes('name="viewport"'));

console.log(`\n${pass}/${pass + fail} tests passed`);
process.exit(fail ? 1 : 0);
