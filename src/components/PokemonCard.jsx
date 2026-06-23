export default function PokemonCard({ pokemon }) {
    return (
        <div className="card">
            <img src={pokemon.image} />
            <h3>{pokemon.name}</h3>

            <p>❤️ HP: {Math.max(pokemon.hp, 0)}</p>
            <p>⚔ Attack: {pokemon.attack}</p>
            <p>🧪 Type: {pokemon.type}</p>
        </div>
    );
}