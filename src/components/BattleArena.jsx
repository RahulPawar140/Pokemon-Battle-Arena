import { useState } from "react";
import { getRandomPokemon } from "../utils/pokeapi";
import { getTypeMultiplier } from "../utils/types";
import { getRandomMove } from "../utils/moves";

export default function BattleArena() {
    const [playerTeam, setPlayerTeam] = useState([]);
    const [aiTeam, setAiTeam] = useState([]);

    const [originalPlayerTeam, setOriginalPlayerTeam] = useState([]);
    const [originalAiTeam, setOriginalAiTeam] = useState([]);

    const [search, setSearch] = useState("");

    const [playerActive, setPlayerActive] = useState(null);
    const [aiActive, setAiActive] = useState(null);

    const [started, setStarted] = useState(false);
    const [turn, setTurn] = useState("player");
    const [gameOver, setGameOver] = useState(false);

    const [loading, setLoading] = useState(false);

    const [winner, setWinner] = useState(null);

    const [log, setLog] = useState([]);

    const [confetti, setConfetti] = useState([]);
    const [fireworks, setFireworks] = useState([]);

    const [effect, setEffect] = useState({
        screen: "",
        player: "",
        ai: "",
    });

    const addLog = (msg) =>
        setLog((p) => [msg, ...p.slice(0, 12)]);

    // 🔍 FETCH POKEMON
    const fetchPokemon = async (name) => {
        const res = await fetch(
            `https://pokeapi.co/api/v2/pokemon/${name.toLowerCase()}`
        );

        if (!res.ok) return null;

        const data = await res.json();

        return {
            name: data.name,
            image: data.sprites.front_default,
            hp: data.stats[0].base_stat,
            attack: data.stats[1].base_stat,
            type: data.types[0].type.name,
        };
    };

    // ➕ ADD POKEMON
    const addPokemon = async () => {
        if (playerTeam.length >= 6) return;

        const p = await fetchPokemon(search);
        if (!p) return;

        setPlayerTeam([...playerTeam, p]);
        setSearch("");
        addLog(`Added ${p.name}`);
    };

    // ⚔ START BATTLE
    const startBattle = async () => {
        if (playerTeam.length < 6) {
            alert("Select 6 Pokémon first!");
            return;
        }

        setLoading(true);

        const ai = await Promise.all(
            Array.from({ length: 6 }).map(() =>
                getRandomPokemon()
            )
        );

        setPlayerTeam(playerTeam);
        setAiTeam(ai);

        setOriginalPlayerTeam(playerTeam);
        setOriginalAiTeam(ai);

        setPlayerActive(playerTeam[0]);
        setAiActive(ai[0]);

        setStarted(true);
        setTurn("player");
        setGameOver(false);
        setWinner(null);

        setLoading(false);

        addLog("⚔ Battle Started!");
    };

    // 🔄 PLAY AGAIN
    const playAgain = () => {
        const resetPlayer = originalPlayerTeam.map((p) => ({
            ...p,
            hp: p.hp,
        }));

        const resetAI = originalAiTeam.map((p) => ({
            ...p,
            hp: p.hp,
        }));

        setPlayerTeam(resetPlayer);
        setAiTeam(resetAI);

        setPlayerActive(resetPlayer[0]);
        setAiActive(resetAI[0]);

        setStarted(true);
        setTurn("player");
        setGameOver(false);
        setWinner(null);

        setLog([]);
        setConfetti([]);
        setFireworks([]);

        setEffect({ screen: "", player: "", ai: "" });
    };

    // 🏠 RESET GAME
    const resetGame = () => {
        setPlayerTeam([]);
        setAiTeam([]);

        setOriginalPlayerTeam([]);
        setOriginalAiTeam([]);

        setPlayerActive(null);
        setAiActive(null);

        setStarted(false);

        setTurn("player");
        setGameOver(false);
        setWinner(null);

        setLog([]);
        setConfetti([]);
        setFireworks([]);
        setSearch("");

        setEffect({ screen: "", player: "", ai: "" });
    };

    // 🎉 CONFETTI
    const spawnConfetti = () => {
        const pieces = [];

        for (let i = 0; i < 120; i++) {
            pieces.push({
                id: Math.random(),
                x: Math.random() * window.innerWidth,
                y: -20,
                color: ["#ff0", "#0ff", "#f0f", "#0f0", "#f00", "#fff"][
                    Math.floor(Math.random() * 6)
                ],
                size: Math.random() * 8 + 4,
                speed: Math.random() * 3 + 2,
            });
        }

        setConfetti(pieces);

        const interval = setInterval(() => {
            setConfetti((prev) =>
                prev
                    .map((c) => ({ ...c, y: c.y + c.speed }))
                    .filter((c) => c.y < window.innerHeight)
            );
        }, 16);

        setTimeout(() => clearInterval(interval), 3000);
    };

    // 🎆 FIREWORKS
    const spawnFireworks = () => {
        const bursts = [];

        for (let i = 0; i < 8; i++) {
            bursts.push({
                id: Math.random(),
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight * 0.5,
                color: ["#ff0", "#0ff", "#f0f", "#0f0", "#f00", "#fff"][
                    Math.floor(Math.random() * 6)
                ],
            });
        }

        setFireworks(bursts);

        setTimeout(() => setFireworks([]), 2000);
    };

    // 🎥 EFFECTS
    const triggerEffect = (target) => {
        setEffect({
            screen: "shake",
            player: target === "player" ? "flash hit" : "",
            ai: target === "ai" ? "flash hit" : "",
        });

        setTimeout(() => {
            setEffect({ screen: "", player: "", ai: "" });
        }, 300);
    };

    // ⚔ PLAYER ATTACK
    const attack = () => {
        if (turn !== "player" || gameOver) return;

        const move = getRandomMove(playerActive.type);

        if (Math.random() > move.accuracy) {
            addLog(`${playerActive.name} missed ${move.name}`);
            setTurn("ai");
            setTimeout(aiAttack, 600);
            return;
        }

        const dmg = Math.floor(
            move.power *
            getTypeMultiplier(playerActive.type, aiActive.type)
        );

        const hp = aiActive.hp - dmg;

        triggerEffect("ai");

        addLog(`🔥 ${playerActive.name} used ${move.name} → ${dmg}`);

        if (hp <= 0) {
            const newAI = aiTeam.slice(1);

            addLog(`💀 ${aiActive.name} fainted`);

            if (newAI.length === 0) {
                addLog("🏆 YOU WIN!");
                setGameOver(true);
                setWinner("player");
                spawnConfetti();
                spawnFireworks();
                return;
            }

            setAiTeam(newAI);
            setAiActive(newAI[0]);
        } else {
            setAiActive({ ...aiActive, hp });
        }

        setTurn("ai");
        setTimeout(aiAttack, 600);
    };

    // 🤖 AI ATTACK
    const aiAttack = () => {
        const move = getRandomMove(aiActive.type);

        if (Math.random() > move.accuracy) {
            addLog(`AI missed ${move.name}`);
            setTurn("player");
            return;
        }

        const dmg = Math.floor(
            move.power *
            getTypeMultiplier(aiActive.type, playerActive.type)
        );

        const hp = playerActive.hp - dmg;

        triggerEffect("player");

        addLog(`💀 AI used ${move.name} → ${dmg}`);

        if (hp <= 0) {
            const newTeam = playerTeam.slice(1);

            addLog(`${playerActive.name} fainted`);

            if (newTeam.length === 0) {
                addLog("💀 AI WINS!");
                setGameOver(true);
                setWinner("ai");
                spawnConfetti();
                spawnFireworks();
                return;
            }

            setPlayerTeam(newTeam);
            setPlayerActive(newTeam[0]);
        } else {
            setPlayerActive({ ...playerActive, hp });
        }

        setTurn("player");
    };

    return (
        <>
            {/* ⚪ LOADER */}
            {loading && (
                <div className="loader-overlay">
                    <div className="pokeball"></div>
                    <p>Loading Battle...</p>
                </div>
            )}

            {/* 🎉 CONFETTI */}
            {confetti.map((c) => (
                <div
                    key={c.id}
                    style={{
                        position: "fixed",
                        left: c.x,
                        top: c.y,
                        width: c.size,
                        height: c.size,
                        backgroundColor: c.color,
                        transform: "rotate(45deg)",
                        zIndex: 9998,
                        pointerEvents: "none",
                    }}
                />
            ))}

            {/* 🎆 FIREWORKS */}
            {fireworks.map((f) => (
                <div
                    key={f.id}
                    style={{
                        position: "fixed",
                        left: f.x,
                        top: f.y,
                        width: "6px",
                        height: "6px",
                        backgroundColor: f.color,
                        borderRadius: "50%",
                        boxShadow: `0 0 20px ${f.color}`,
                        animation: "explode 0.8s ease-out",
                        zIndex: 9998,
                        pointerEvents: "none",
                    }}
                />
            ))}

            <div className={`showdown ${effect.screen}`}>

                {/* LEFT */}
                <div className="side">
                    <h3>🧑 Your Team</h3>

                    {!started && (
                        <div>
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Pokémon name"
                            />
                            <button onClick={addPokemon}>
                                Add Pokémon
                            </button>
                            <p>{playerTeam.length}/6</p>
                        </div>
                    )}

                    {playerTeam.map((p, i) => (
                        <div
                            key={i}
                            className={`card ${playerActive?.name === p.name ? "active" : ""
                                }`}
                        >
                            <img src={p.image} width="60" />
                            <p>{p.name}</p>
                        </div>
                    ))}
                </div>

                {/* CENTER */}
                <div className="center">

                    <div className="game-title">
                        ⚡ Pokémon Battle Arena ⚡
                    </div>

                    {!started ? (
                        <button onClick={startBattle}>
                            Start Battle
                        </button>
                    ) : (
                        <>
                            <div className="turn">
                                {turn === "player"
                                    ? "⚔ Your Turn"
                                    : "🤖 AI Turn"}
                            </div>

                            <div className={`card ${effect.player}`}>
                                <h3>{playerActive.name}</h3>
                                <img src={playerActive.image} />
                                <div className="hp-bar">
                                    <div
                                        className="hp-fill"
                                        style={{
                                            width: `${playerActive.hp}%`,
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: "flex", gap: "10px" }}>
                                <button
                                    onClick={attack}
                                    disabled={turn !== "player" || gameOver}
                                >
                                    Attack
                                </button>

                                <button onClick={playAgain}>
                                    🔄 Play Again
                                </button>

                                <button onClick={resetGame}>
                                    🏠 Reset
                                </button>
                            </div>

                            <div className="log">
                                {log.map((l, i) => (
                                    <p key={i}>⚡ {l}</p>
                                ))}
                            </div>

                            <div className={`card ${effect.ai}`}>
                                <h3>{aiActive.name}</h3>
                                <img src={aiActive.image} />
                                <div className="hp-bar">
                                    <div
                                        className="hp-fill"
                                        style={{
                                            width: `${aiActive.hp}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* RIGHT */}
                <div className="side">
                    <h3>🤖 AI Team</h3>

                    {aiTeam.map((p, i) => (
                        <div
                            key={i}
                            className={`card ${aiActive?.name === p.name ? "active" : ""
                                }`}
                        >
                            <img src={p.image} width="60" />
                            <p>{p.name}</p>
                        </div>
                    ))}
                </div>

            </div>

            {/* 🏆 VICTORY SCREEN */}
            {winner && (
                <div className="victory-overlay">
                    <div className="victory-box">
                        <h1>
                            {winner === "player"
                                ? "🏆 YOU WIN!"
                                : "💀 YOU LOSE!"}
                        </h1>

                        <p>
                            {winner === "player"
                                ? "Champion Trainer!"
                                : "Try again!"}
                        </p>

                        <button onClick={playAgain}>
                            ⚔ Rematch
                        </button>

                        <button onClick={resetGame}>
                            🔄 Back to Selection
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}