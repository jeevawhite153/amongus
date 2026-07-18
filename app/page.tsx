"use client";

import { useState } from "react";

type Phase = "setup" | "names" | "reveal" | "done";

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

export default function Home() {
  const [crewmates, setCrewmates] = useState(4);
  const [imposters, setImposters] = useState(1);
  const [names, setNames] = useState<string[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>("setup");
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);

  const totalPlayers = crewmates + imposters;

  function startNames() {
    setNames(Array.from({ length: totalPlayers }, (_, index) => `Player ${index + 1}`));
    setPhase("names");
  }

  function startGame() {
    setRoles(shuffle([
      ...Array(imposters).fill("Imposter"),
      ...Array(crewmates).fill("Crewmate"),
    ]));
    setCurrentPlayer(0);
    setIsRevealed(false);
    setPhase("reveal");
  }

  function updateName(index: number, value: string) {
    setNames(names.map((name, nameIndex) => (nameIndex === index ? value : name)));
  }

  function nextPlayer() {
    if (currentPlayer === totalPlayers - 1) {
      setPhase("done");
      return;
    }
    setCurrentPlayer(currentPlayer + 1);
    setIsRevealed(false);
  }

  function restart() {
    setPhase("setup");
    setNames([]);
    setRoles([]);
    setCurrentPlayer(0);
    setIsRevealed(false);
  }

  const playerName = names[currentPlayer]?.trim() || `Player ${currentPlayer + 1}`;
  const currentRole = roles[currentPlayer];
  const isImposter = currentRole === "Imposter";

  return (
    <main className="game-shell">
      <div className="stars stars-one" />
      <div className="stars stars-two" />

      <section className="game-panel">
        <header className="brand">
          <span className="mini-astronaut">●</span>
          <span>AMONG <strong>US</strong></span>
        </header>

        {phase === "setup" && (
          <div className="screen-content setup-content">
            <p className="eyebrow">LOCAL GAME</p>
            <h1>Who is the imposter?</h1>
            <p className="intro">Choose your crew, pass the phone around, and keep every role secret.</p>

            <div className="number-grid">
              <NumberPicker label="Crewmates" value={crewmates} min={1} max={14} onChange={setCrewmates} />
              <NumberPicker label="Imposters" value={imposters} min={1} max={Math.max(1, totalPlayers - 1)} onChange={setImposters} />
            </div>
            <p className="total">{totalPlayers} players total</p>
            <button className="primary-button" onClick={startNames}>Continue <span>→</span></button>
          </div>
        )}

        {phase === "names" && (
          <div className="screen-content names-content">
            <button className="back-button" onClick={() => setPhase("setup")}>← Back</button>
            <p className="eyebrow">PLAYER LIST</p>
            <h1>Name your crew</h1>
            <p className="intro">Anyone without a name will stay as Player #.</p>
            <div className="name-list">
              {names.map((name, index) => (
                <label className="name-row" key={index}>
                  <span>{index + 1}</span>
                  <input value={name} onChange={(event) => updateName(index, event.target.value)} maxLength={24} aria-label={`Player ${index + 1} name`} />
                </label>
              ))}
            </div>
            <button className="primary-button" onClick={startGame}>Deal roles <span>✦</span></button>
          </div>
        )}

        {phase === "reveal" && (
          <div className="screen-content reveal-content">
            <div className="progress"><span style={{ width: `${((currentPlayer + 1) / totalPlayers) * 100}%` }} /></div>
            <p className="turn-label">PLAYER {currentPlayer + 1} OF {totalPlayers}</p>
            <h1>{playerName}&apos;s turn</h1>
            <p className="intro">Make sure no one else is looking.</p>

            <div className={`role-card ${isRevealed ? "is-revealed" : ""}`}>
              {isRevealed ? (
                <div className={`role-face ${isImposter ? "imposter" : "crewmate"}`}>
                  <div className="role-icon">{isImposter ? "☠" : "●"}</div>
                  <p>YOU ARE</p>
                  <strong>{currentRole}</strong>
                  <small>{isImposter ? "Blend in. Don’t get caught." : "Find the imposter among you."}</small>
                </div>
              ) : (
                <button className="card-back" onClick={() => setIsRevealed(true)}>
                  <span className="card-planet">◒</span>
                  <strong>Tap to reveal</strong>
                  <small>Only {playerName} should look!</small>
                </button>
              )}
            </div>

            {isRevealed && <button className="primary-button" onClick={nextPlayer}>{currentPlayer === totalPlayers - 1 ? "Finish game" : "Hide & pass on"} <span>→</span></button>}
          </div>
        )}

        {phase === "done" && (
          <div className="screen-content done-content">
            <div className="finish-icon">✦</div>
            <p className="eyebrow">ALL ROLES DEALT</p>
            <h1>Let the game begin.</h1>
            <p className="intro">Find tasks, call meetings, and watch your back.</p>
            <button className="primary-button" onClick={restart}>New game <span>↻</span></button>
          </div>
        )}
      </section>
      <p className="footer-note">No login. No setup. Just sus.</p>
    </main>
  );
}

function NumberPicker({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  function change(amount: number) {
    onChange(Math.min(max, Math.max(min, value + amount)));
  }

  return (
    <div className="number-picker">
      <p>{label}</p>
      <div>
        <button onClick={() => change(-1)} disabled={value <= min} aria-label={`Remove ${label}`}>−</button>
        <strong>{value}</strong>
        <button onClick={() => change(1)} disabled={value >= max} aria-label={`Add ${label}`}>+</button>
      </div>
    </div>
  );
}
