export default function Loading() {
  return (
    <main aria-label="Wczytywanie">
      <div className="skeleton" />
      <div className="grid3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton" />
        ))}
      </div>
    </main>
  );
}
