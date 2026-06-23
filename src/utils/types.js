const TYPE_ADVANTAGE = {
    fire: "grass",
    grass: "water",
    water: "fire",
};

export function getTypeMultiplier(attacker, defender) {
    if (TYPE_ADVANTAGE[attacker] === defender) return 1.5;
    if (TYPE_ADVANTAGE[defender] === attacker) return 0.7;
    return 1;
}