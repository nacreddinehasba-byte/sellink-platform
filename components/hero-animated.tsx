import Link from "next/link";
import {
  BadgeCheck, Bell, Briefcase, Building2, MapPin, PackageCheck,
  ShieldCheck, Sparkles, TrendingUp, UserRound, Wallet,
} from "lucide-react";

/* Animated hero stage (CSS only, no new dependency).
   Coherent set: floating orb + grid beams, dashboard rise with chart
   grow, floating match card, notification stack, orbiting sector icons,
   floating COD phone, AI prompt teaser, kinetic city rows.
   Everything shown is an illustrative demo preview: no invented figures,
   no commission rate (it stays once, in the hero note above). */
export default function HeroAnimated({ cities }: { cities: string[] }) {
  const bars = [34, 48, 42, 62, 56, 78, 92];
  const orbit = [
    { Icon: Briefcase, label: "Missions" },
    { Icon: MapPin, label: "Villes" },
    { Icon: Wallet, label: "Commission après vente" },
    { Icon: ShieldCheck, label: "Vente prouvée" },
  ];
  return (
    <div className="ha-stage" aria-label="Aperçu animé de Sellink, données de démonstration">
      <div className="ha-orb" aria-hidden="true" />
      <div className="ha-beam ha-beam-a" aria-hidden="true" />
      <div className="ha-beam ha-beam-b" aria-hidden="true" />

      <div className="ha-orbit" aria-hidden="true">
        <span className="ha-orbit-ring" />
        {orbit.map(({ Icon, label }, i) => (
          <span key={label} className={`ha-orbit-item ha-orbit-${i}`} title={label}>
            <Icon size={17} />
          </span>
        ))}
      </div>

      <article className="ha-dash">
        <header className="ha-dash-head">
          <span className="ha-dots" aria-hidden="true"><i /><i /><i /></span>
          <p><Building2 size={15} aria-hidden="true" /> Espace entreprise</p>
          <span className="ha-demo">aperçu démo</span>
        </header>
        <div className="ha-kpis" aria-hidden="true">
          <span><Briefcase size={14} /> Missions suivies</span>
          <span><UserRound size={14} /> Candidatures</span>
          <span><BadgeCheck size={14} /> Ventes confirmées</span>
        </div>
        <div className="ha-chart" aria-hidden="true">
          {bars.map((h, i) => (
            <span key={i} className="ha-bar" style={{ height: `${h}%`, animationDelay: `${0.25 + i * 0.12}s` }} />
          ))}
          <span className="ha-chart-line"><TrendingUp size={16} /></span>
        </div>
        <p className="ha-dash-note">Graphique illustratif — vos chiffres réels, dans votre espace.</p>
      </article>

      <article className="ha-float ha-match">
        <p className="ha-float-title"><Sparkles size={15} aria-hidden="true" /> Mission match <span className="ha-demo">démo</span></p>
        <p className="ha-float-body">Commercial terrain · Casablanca · Cosmétiques</p>
        <p className="ha-float-meta"><MapPin size={13} aria-hidden="true" /> Territoire : ville + secteur</p>
      </article>

      <div className="ha-float ha-notifs" aria-hidden="true">
        <p><Bell size={14} /> Candidature reçue</p>
        <p><BadgeCheck size={14} /> Vente confirmée — preuve jointe</p>
        <p><PackageCheck size={14} /> COD livrée, payée</p>
      </div>

      <article className="ha-phone" aria-hidden="true">
        <p className="ha-phone-title">Suivi COD</p>
        <ol>
          <li className="done">Commande</li>
          <li className="done">Confirmée</li>
          <li className="live">Livrée · payée</li>
        </ol>
        <p className="ha-phone-note">Paiement à la livraison</p>
      </article>

      <Link href="/aide-technique" className="ha-prompt">
        <Sparkles size={17} aria-hidden="true" />
        <span>Demandez à l’assistant : « Comment publier ma première mission ? »</span>
        <span className="ha-prompt-go" aria-hidden="true">→</span>
      </Link>

      <div className="ha-cities" aria-label={`Villes couvertes : ${cities.join(", ")}`}>
        <div className="ha-cities-track" aria-hidden="true">
          {[0, 1].map(copy => (
            <span key={copy} className="ha-cities-row">
              {cities.map(city => <span key={city}>{city} <i>✦</i></span>)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
