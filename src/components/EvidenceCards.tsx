import { MapPin, Swords, Users, type LucideIcon } from 'lucide-react';
import { getIcon } from '../utils/iconMapping';
import type { Location, Suspect, Weapon } from '../types/puzzle';

interface Evidence {
  name: string;
  text: string;
  icon: string;
  tags: string[];
}

interface EvidenceCardsProps {
  title: string;
  icon: LucideIcon;
  color: string;
  items: Evidence[];
}

function EvidenceCards({ title, icon: TitleIcon, color, items }: EvidenceCardsProps) {
  return (
    <section className="mb-6 md:mb-8">
      <h2 className={`mb-4 flex items-center gap-3 text-2xl font-bold ${color}`}>
        <TitleIcon aria-hidden="true" className="h-7 w-7 shrink-0" />
        <span className="min-w-0 [overflow-wrap:anywhere]">{title}</span>
      </h2>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const Icon = getIcon(item.icon);
          return (
            <li key={item.name} className="flex gap-4 rounded-xl border border-edge-quiet bg-card p-4">
              <Icon aria-hidden="true" className={`mt-0.5 h-8 w-8 shrink-0 ${color}`} />
              <div className="min-w-0 hyphens-auto [overflow-wrap:anywhere]">
                <h3 className="text-lg font-bold leading-tight text-ink">{item.name}</h3>
                <p className="mt-1 text-ink-soft">{item.text}</p>
                <ul className="mt-3 flex flex-wrap gap-1.5 text-sm text-ink-soft">
                  {item.tags.map((tag) => (
                    <li key={tag} className="rounded bg-card-quiet px-2 py-0.5">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Some cases say "Brown eyes" and others just "Brown". */
const withNoun = (text: string, noun: 'eyes' | 'hair') =>
  text.toLowerCase().includes(noun) || text === 'Bald' ? text : `${text} ${noun}`;

export function CaseEvidence({ suspects, weapons, locations }: { suspects: Suspect[]; weapons: Weapon[]; locations: Location[] }) {
  return (
    <>
      <EvidenceCards
        title="Suspects"
        icon={Users}
        color="text-suspect"
        items={suspects.map((s) => ({
          ...s,
          text: s.bio,
          tags: [s.height, s.build, withNoun(s.eyeColor, 'eyes'), withNoun(s.hairColor, 'hair'), s.handedness, s.age],
        }))}
      />
      <EvidenceCards
        title="Weapons"
        icon={Swords}
        color="text-weapon"
        items={weapons.map((w) => ({ ...w, text: w.description, tags: [w.weight, w.type] }))}
      />
      <EvidenceCards
        title="Locations"
        icon={MapPin}
        color="text-place"
        items={locations.map((l) => ({ ...l, text: l.description, tags: [l.setting, l.access] }))}
      />
    </>
  );
}
