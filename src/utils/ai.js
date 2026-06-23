export function aiChooseAttack(pokemon) {
    // AI gets smarter when HP is low
    const hpFactor = pokemon.hp < 50 ? 1.3 : 1;

    const base = pokemon.attack;

    const randomFactor = Math.random();

    // Smart decision: sometimes weak, sometimes strong attack
    const damage = Math.floor(base * (0.6 + randomFactor * 0.8) * hpFactor);

    const isCritical = Math.random() < 0.15; // 15% crit chance

    return {
        damage: isCritical ? damage * 2 : damage,
        isCritical,
    };
}