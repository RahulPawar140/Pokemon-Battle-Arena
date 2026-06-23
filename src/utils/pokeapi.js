export async function getRandomPokemon() {
    const id = Math.floor(Math.random() * 150) + 1;

    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const data = await res.json();

    return {
        name: data.name,
        image: data.sprites.front_default,
        hp: data.stats[0].base_stat,
        attack: data.stats[1].base_stat,
        type: data.types[0].type.name,
    };
}