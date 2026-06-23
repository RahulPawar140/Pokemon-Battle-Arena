export function calculateDamage(baseAttack) {
    const random = Math.random() * 0.4 + 0.8; // 80% - 120%
    const isCritical = Math.random() < 0.1;

    let damage = Math.floor(baseAttack * random);

    if (isCritical) damage *= 2;

    return { damage, isCritical };
}