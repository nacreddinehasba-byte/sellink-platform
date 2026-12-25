// Écran de transition entre routes (squelette, pas de spinner mou).
export default function Loading() {
  return (
    <div className="container-x py-12" aria-busy="true" aria-label="Chargement de la page">
      <div className="space-y-3 max-w-2xl">
        <div className="h-7 w-40 rounded-full skeleton-shimmer" />
        <div className="h-12 w-full max-w-lg rounded-2xl skeleton-shimmer" />
        <div className="h-4 w-full max-w-md rounded-full skeleton-shimmer" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
        {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-40 rounded-2xl skeleton-shimmer" />)}
      </div>
    </div>
  );
}
