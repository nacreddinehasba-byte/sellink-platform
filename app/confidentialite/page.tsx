export default function Page(){ return <div className="max-w-3xl mx-auto px-4 py-12"><h1 className="text-3xl font-extrabold">Confidentialité</h1>
<div className="mt-6 space-y-4 text-gray-700 leading-relaxed">
<p>Les mots de passe ne sont jamais stockés en clair : ils sont hachés côté serveur. La session utilise un cookie httpOnly signé, inaccessible au JavaScript de la page.</p>
<p>Les données du compte (profil, missions, candidatures, messages, ventes déclarées) servent uniquement au fonctionnement de la plateforme. Les messages et candidatures ne sont visibles que par les personnes concernées.</p>
<p>Les profils publics montrent le nom, la ville, le secteur et la présentation. L'email n'est pas affiché publiquement.</p>
<div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm"><p className="font-bold">À faire relire avant lancement public</p>
<p>Version de travail : durée de conservation, droit d'accès et de suppression, hébergement des données et conformité à la loi marocaine 09-08 (CNDP) doivent être validés par un professionnel avant d'accueillir de vrais utilisateurs.</p></div>
</div></div>; }
