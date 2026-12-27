// Template = remonté à CHAQUE navigation (contrairement au layout) :
// c'est lui qui donne l'animation d'entrée à toutes les routes, sans JS client.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span className="route-progress" aria-hidden="true" />
      <div className="route-enter">{children}</div>
    </>
  );
}
