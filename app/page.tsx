export default function Home() {
  return (
    <main className="game-shell">
      <iframe
        className="game-player"
        src="/game.html"
        title="Play Elite Flyer"
        allow="autoplay; fullscreen"
      />
      <noscript>
        <a href="/game.html">Open Elite Flyer</a>
      </noscript>
    </main>
  );
}
