import { getAllLevels } from '../src/levels/index.js';
import { validateAllLevels } from '../src/levels/validator.js';

const levels = getAllLevels();
const report = validateAllLevels(levels);

console.log('Physics Jump Capabilities (simulated via stepPhysics):');
console.log(`  Single Jump: height=${report.caps.single.maxHeight.toFixed(2)}m, flatReach=${report.caps.single.flatReach.toFixed(2)}m`);
console.log(`  Bounce Pad:  height=${report.caps.bounce.maxHeight.toFixed(2)}m, flatReach=${report.caps.bounce.flatReach.toFixed(2)}m`);
console.log(`  Double Jump: height=${report.caps.double.maxHeight.toFixed(2)}m, flatReach=${report.caps.double.flatReach.toFixed(2)}m`);
console.log('');
console.log('Per-Level Verified Mechanics Report:');
for (const r of report.results) {
  const status = r.ok ? 'PASS' : 'FAIL';
  const unv = r.unverifiedMechanics.length ? ` | UNVERIFIED: ${r.unverifiedMechanics.join(',')}` : '';
  console.log(
    `  L${String(r.id).padStart(3, '0')} [${status}] (${r.platformCount} plats) verified: [${r.verifiedMechanics.join(', ')}]${unv}`
  );
}
console.log('');
console.log(`Validated ${report.passed}/${report.total} levels.`);

if (report.failures.length || !report.allMechanicsSimulated) {
  for (const f of report.failures) {
    console.error(`FAIL Level ${f.id} (${f.name}):`);
    for (const err of f.errors) console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('ALL PASSED: Every mechanic in all 100 levels was simulated and verified.');
