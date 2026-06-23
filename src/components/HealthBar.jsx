export default function HealthBar({ hp }) {
    const color =
        hp > 60 ? "green" : hp > 30 ? "orange" : "red";

    return (
        <div className="hp-bar-bg">
            <div
                className="hp-bar-fill"
                style={{
                    width: `${Math.max(hp, 0)}%`,
                    background: color,
                }}
            />
        </div>
    );
}