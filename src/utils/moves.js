export const MOVES = {
    fire: [
        { name: "Flamethrower", power: 90, accuracy: 0.9 },
        { name: "Fire Blast", power: 110, accuracy: 0.75 },
    ],
    water: [
        { name: "Water Gun", power: 40, accuracy: 1 },
        { name: "Hydro Pump", power: 110, accuracy: 0.8 },
    ],
    grass: [
        { name: "Razor Leaf", power: 55, accuracy: 0.95 },
        { name: "Solar Beam", power: 120, accuracy: 0.75 },
    ],
    electric: [
        { name: "Thunder Shock", power: 40, accuracy: 1 },
        { name: "Thunderbolt", power: 90, accuracy: 0.9 },
    ],
    normal: [
        { name: "Tackle", power: 40, accuracy: 1 },
        { name: "Body Slam", power: 85, accuracy: 0.85 },
    ],
};

export function getRandomMove(type) {
    const list = MOVES[type] || MOVES.normal;
    return list[Math.floor(Math.random() * list.length)];
}