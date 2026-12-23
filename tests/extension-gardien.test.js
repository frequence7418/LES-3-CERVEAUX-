// Tests de l'extension gardien adaptative (adaptateurs simulés).
// Déclaré honnêtement : les adaptateurs d'autres modèles sont SIMULÉS ici ;
// seul l'environnement de ce compte Muse est réel. Le repli sans plantage,
// le mode dégradé et le verrou d'écrivain unique sont testés pour de vrai.
import assert from 'node:assert';
import { detecterEnvironnement, choisirAdaptateur, cycleGardien, VerrouEcrivainUnique }
  from '../FOR-IA/extension-gardien-ia/noyau-gardien.mjs';
import { adaptateursReference } from '../FOR-IA/extension-gardien-ia/adaptateurs.mjs';

const simule = (nom, { compatible = true, echoueDemarrage = false, echoueCycle = false } = {}) => ({
  nom,
  compatible: () => compatible,
  async demarrer() { if (echoueDemarrage) throw new Error('démarrage simulé en échec'); },
  async cycle() { if (echoueCycle) throw new Error('cycle simulé en échec'); },
});

const env = detecterEnvironnement({ agentAvecMachine: true, dossierPersistant: true });

// 1. Premier adaptateur compatible choisi.
{
  const { adaptateur, degrade } = await choisirAdaptateur(
    [simule('a'), simule('b')], env, []);
  assert.equal(adaptateur.nom, 'a'); assert.equal(degrade, false);
}
// 2. Adaptateur en échec au démarrage : repli sur le suivant, sans plantage.
{
  const journal = [];
  const { adaptateur } = await choisirAdaptateur(
    [simule('a', { echoueDemarrage: true }), simule('b')], env, journal);
  assert.equal(adaptateur.nom, 'b');
  assert.ok(journal.some((e) => e.niveau === 'erreur'));
}
// 3. Non compatible : sauté proprement.
{
  const { adaptateur } = await choisirAdaptateur(
    [simule('a', { compatible: false }), simule('b')], env, []);
  assert.equal(adaptateur.nom, 'b');
}
// 4. Tous en échec : mode dégradé, pas d'exception, monde vivant.
{
  const r = await cycleGardien({
    adaptateurs: [simule('a', { echoueDemarrage: true })], environnement: env, journal: [], etat: null });
  assert.equal(r.vivant, true); assert.equal(r.degrade, true);
}
// 5. Échec pendant le cycle : repli immédiat, vivant.
{
  const journal = [];
  const a = simule('a', { echoueCycle: true }); const b = simule('b');
  const r = await cycleGardien({ adaptateurs: [a, b], environnement: env, journal,
    etat: { adaptateur: a, degrade: false } });
  assert.equal(r.vivant, true); assert.equal(r.etat.adaptateur.nom, 'b');
}
// 6. Verrou : un seul écrivain, relais après silence.
{
  const v = new VerrouEcrivainUnique();
  assert.equal(v.essayerPrendre('machine-1', 0).ok, true);
  assert.equal(v.essayerPrendre('machine-2', 1000).ok, false);
  const relais = v.essayerPrendre('machine-2', 200000);
  assert.equal(relais.ok, true); assert.equal(relais.relais, true);
}
// 7. Adaptateurs de référence : le repli hors-ligne est toujours compatible.
{
  const dernier = adaptateursReference[adaptateursReference.length - 1];
  assert.equal(dernier.nom, 'hors-ligne');
  assert.equal(dernier.compatible(detecterEnvironnement({})), true);
  const { adaptateur } = await choisirAdaptateur(adaptateursReference, env, []);
  assert.equal(adaptateur.nom, 'agent-avec-machine');
}
console.log('extension-gardien : 7/7 OK (adaptateurs autres modèles simulés, repli testé pour de vrai)');
