import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Building2,
  Car,
  CheckCircle2,
  CheckSquare,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  Home,
  Info,
  RotateCcw,
  ShieldCheck,
  Square,
  Trees,
} from 'lucide-react';

const KIT_STORAGE_KEY = 'earthquick_emergency_kit_v1';

interface KitItem {
  id: string;
  label: string;
  detail: string;
}

const EMERGENCY_KIT_ITEMS: KitItem[] = [
  {
    id: 'water',
    label: 'Drinking Water',
    detail: 'At least 1 gallon (approx. 4 liters) per person per day for 3+ days.',
  },
  {
    id: 'food',
    label: 'Non-Perishable Food',
    detail: '3-day supply of ready-to-eat canned or dry food and a manual can opener.',
  },
  {
    id: 'first-aid',
    label: 'First-Aid Supplies',
    detail: 'Bandages, antiseptic wipes, sterile gauze, adhesive tape, and basic wound care.',
  },
  {
    id: 'flashlight',
    label: 'Flashlight',
    detail: 'Reliable LED flashlight (avoid candles or open flames due to possible gas leaks).',
  },
  {
    id: 'batteries',
    label: 'Extra Batteries',
    detail: 'Spare batteries for flashlights and battery-powered or hand-crank emergency radio.',
  },
  {
    id: 'power-bank',
    label: 'Charged Power Bank',
    detail: 'Portable battery pack and charging cables for mobile communication devices.',
  },
  {
    id: 'medicines',
    label: 'Essential Medicines',
    detail: 'Prescription medications, eyeglasses, and critical personal medical supplies.',
  },
  {
    id: 'documents',
    label: 'Important Documents',
    detail: 'Waterproof pouch with copies of IDs, insurance policies, and medical records.',
  },
  {
    id: 'contacts',
    label: 'Emergency Contact List',
    detail: 'Written list of family contacts, local emergency numbers, and meeting points.',
  },
];

const MYTHS_VS_FACTS = [
  {
    myth: 'Standing in a doorway is the safest place during an earthquake.',
    fact: 'In modern buildings, doorways are no stronger than any other part of the structure and swinging doors can cause injury. Drop, Cover, and Hold On under a sturdy table or against an interior wall instead (USGS / Ready.gov).',
  },
  {
    myth: 'Small earthquakes prevent a larger earthquake from happening.',
    fact: 'Small earthquakes do not release enough stored tectonic stress to prevent major earthquakes. A magnitude 7.0 event releases roughly 32 times more energy than a magnitude 6.0 event (USGS).',
  },
  {
    myth: 'Certain weather conditions ("earthquake weather") cause earthquakes.',
    fact: 'Earthquakes originate kilometers beneath Earth’s surface due to tectonic plate movement and fault rupture—not atmospheric temperature, wind, or rainfall (USGS).',
  },
  {
    myth: 'You should run outside immediately as soon as shaking starts.',
    fact: 'Most earthquake injuries occur when people try to move during intense shaking or are struck by falling glass, masonry, and exterior debris near building exits. Stay inside and Drop, Cover, and Hold On until shaking stops.',
  },
];

const OFFICIAL_RESOURCES = [
  {
    name: 'USGS Earthquake Hazards Program',
    description: 'Scientific earthquake information, hazard maps, and preparedness guidance.',
    url: 'https://www.usgs.gov/programs/earthquake-hazards',
  },
  {
    name: 'Ready.gov – Earthquakes',
    description: 'Official U.S. preparedness checklists for before, during, and after an earthquake.',
    url: 'https://www.ready.gov/earthquakes',
  },
  {
    name: 'NDMA India (National Disaster Management Authority)',
    description: 'Official Indian national disaster preparedness guidelines and earthquake safety.',
    url: 'https://ndma.gov.in/',
  },
  {
    name: 'NDMA SACHET (Common Alerting Protocol)',
    description: 'Official Indian national disaster alert and warning portal.',
    url: 'https://sachet.ndma.gov.in/',
  },
];

export function SafetyPage() {
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(KIT_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string')
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(KIT_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  }, [checkedIds]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const completedCount = checkedIds.length;
  const totalCount = EMERGENCY_KIT_ITEMS.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <main className="flex-1 overflow-y-auto bg-[#F8FAFC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Page Header & Educational Notice */}
        <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                  Earthquake Safety &amp; Preparedness Center
                </h1>
                <p className="mt-1 text-sm text-[#64748B]">
                  Evidence-based guidance adapted from USGS, Ready.gov, and NDMA India to help you
                  prepare before, respond during, and recover safely after an earthquake.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertCircle className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
            <p>
              <strong>Educational Resource Only:</strong> EarthQuick does not predict earthquakes
              or issue real-time emergency warnings. Always follow official local authorities and
              national alert systems during an active emergency.
            </p>
          </div>
        </section>

        {/* Section A & C: Before & After */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm space-y-4">
            <div>
              <span className="inline-block rounded bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#2563EB]">
                Before an Earthquake
              </span>
              <h2 className="mt-1.5 text-base font-bold text-[#0F172A]">
                Preparation &amp; Risk Reduction
              </h2>
            </div>
            <ul className="space-y-2.5 text-xs leading-relaxed text-[#334155]">
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>
                  <strong>Prepare an emergency kit:</strong> Store water, non-perishable food,
                  flashlights, batteries, first-aid supplies, and essential medicines in an easily
                  accessible place.
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>
                  <strong>Identify safe spots:</strong> Locate sturdy tables or desks and interior
                  walls away from windows, glass, and heavy hanging objects in every room.
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>
                  <strong>Secure heavy furniture:</strong> Anchor bookcases, cabinets, water
                  heaters, and appliances to wall studs, and keep heavy items on lower shelves.
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>
                  <strong>Create a family emergency plan:</strong> Agree on outdoor meeting points,
                  out-of-area contacts, and how to shut off gas, water, and electricity safely.
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>
                  <strong>Know basic building safety:</strong> Inspect structural vulnerabilities
                  with qualified professionals if living in older unreinforced masonry buildings.
                </span>
              </li>
            </ul>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm space-y-4">
            <div>
              <span className="inline-block rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-700">
                After an Earthquake
              </span>
              <h2 className="mt-1.5 text-base font-bold text-[#0F172A]">
                Recovery &amp; Post-Shaking Precautions
              </h2>
            </div>
            <ul className="space-y-2.5 text-xs leading-relaxed text-[#334155]">
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>
                  <strong>Check for injuries:</strong> Assess yourself and those around you for
                  injuries before moving, and provide basic first aid if trained.
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>
                  <strong>Expect aftershocks:</strong> Secondary tremors can occur minutes, hours,
                  or days later and may further weaken damaged structures.
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>
                  <strong>Avoid damaged buildings &amp; utilities:</strong> Stay clear of cracked
                  structures, downed power lines, and suspected gas leaks; do not use open flames.
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>
                  <strong>Follow official emergency instructions:</strong> Listen to battery-powered
                  radio or verified government alerts for evacuation or tsunami advisories.
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>
                  <strong>Keep phone lines clear:</strong> Use text messages rather than voice calls
                  for non-emergency check-ins so emergency lines remain available.
                </span>
              </li>
            </ul>
          </section>
        </div>

        {/* Section B: During an Earthquake (Drop, Cover, Hold On) */}
        <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm space-y-5">
          <div>
            <span className="inline-block rounded bg-red-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#DC2626]">
              During an Earthquake
            </span>
            <h2 className="mt-1.5 text-base font-bold text-[#0F172A]">
              Drop, Cover, and Hold On
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Recommended by USGS, Ready.gov, and NDMA as the primary life-saving response during shaking.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5">
              <p className="text-xs font-bold text-[#2563EB]">1. DROP</p>
              <p className="text-xs text-[#334155] leading-relaxed">
                Drop onto your hands and knees immediately before shaking knocks you down. This
                protects you from falling and lets you crawl to shelter.
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5">
              <p className="text-xs font-bold text-[#2563EB]">2. COVER</p>
              <p className="text-xs text-[#334155] leading-relaxed">
                Cover your head and neck with your arms and seek shelter under a sturdy desk or
                table, away from glass, windows, and heavy shelves.
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5">
              <p className="text-xs font-bold text-[#2563EB]">3. HOLD ON</p>
              <p className="text-xs text-[#334155] leading-relaxed">
                Hold on to your shelter (or protect your head and neck) until shaking stops
                completely. Move with your shelter if it shifts.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-1">
            <div className="rounded-lg border border-[#E2E8F0] p-3.5 space-y-1">
              <p className="text-xs font-semibold text-[#0F172A]">Indoors</p>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                Stay inside. Do not run outside or use elevators. Stay away from exterior walls and
                glass.
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] p-3.5 space-y-1">
              <p className="text-xs font-semibold text-[#0F172A]">Outdoors</p>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                Move to an open area away from buildings, trees, streetlights, and utility wires,
                then drop low.
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] p-3.5 space-y-1">
              <p className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                <Car className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>In a Vehicle</span>
              </p>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                Pull over safely away from bridges, overpasses, and power lines. Set the parking
                brake and stay inside until shaking stops.
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] p-3.5 space-y-1">
              <p className="text-xs font-semibold text-[#0F172A]">Schools &amp; Workplaces</p>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                Take cover under desks or against interior walls; evacuate calmly via stairs only
                after shaking ends and if instructed.
              </p>
            </div>
          </div>
        </section>

        {/* Section D: Interactive Emergency Kit Checklist */}
        <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-block rounded bg-green-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#16A34A]">
                Interactive Checklist
              </span>
              <h2 className="mt-1.5 text-base font-bold text-[#0F172A]">
                Emergency Kit Readiness
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#0F172A]">
                {completedCount} / {totalCount} ready ({progressPercent}%)
              </span>
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedIds([])}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#64748B] hover:text-[#0F172A]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 w-full rounded-full bg-[#F1F5F9] overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-[#16A34A] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 pt-1">
            {EMERGENCY_KIT_ITEMS.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-pressed={checked}
                  className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ${
                    checked
                      ? 'border-green-200 bg-green-50/70'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#BFDBFE]'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="h-4 w-4 text-[#64748B] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        checked ? 'text-[#166534] line-through' : 'text-[#0F172A]'
                      }`}
                    >
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#64748B] leading-snug">
                      {item.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[#64748B]">
            Checklist progress is saved locally in your browser. No personal data is collected or transmitted.
          </p>
        </section>

        {/* Section E: Safety by Environment */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[#0F172A]">
            Environment-Specific Safety Guidance
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm space-y-2">
              <div className="flex items-center gap-2 text-[#2563EB]">
                <Home className="h-4 w-4" />
                <h3 className="text-xs font-bold text-[#0F172A]">Home</h3>
              </div>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                Keep shoes and a flashlight beside every bed, anchor tall furniture, and store
                flammable liquids safely away from heat sources.
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm space-y-2">
              <div className="flex items-center gap-2 text-[#2563EB]">
                <GraduationCap className="h-4 w-4" />
                <h3 className="text-xs font-bold text-[#0F172A]">School</h3>
              </div>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                Practice regular Drop, Cover, and Hold On drills; keep hallways clear and follow
                designated assembly point procedures.
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm space-y-2">
              <div className="flex items-center gap-2 text-[#2563EB]">
                <Briefcase className="h-4 w-4" />
                <h3 className="text-xs font-bold text-[#0F172A]">Office</h3>
              </div>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                Take cover under sturdy desks away from glass partitions and server racks; use
                stairwells rather than elevators after shaking stops.
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm space-y-2">
              <div className="flex items-center gap-2 text-[#2563EB]">
                <Trees className="h-4 w-4" />
                <h3 className="text-xs font-bold text-[#0F172A]">Outdoors &amp; Coast</h3>
              </div>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                Stay in clear open ground; if near the coast and strong or long shaking occurs,
                move to higher ground immediately for possible tsunami waves.
              </p>
            </div>
          </div>
        </section>

        {/* Section F: Myths vs Facts */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Earthquake Myths vs. Scientific Facts
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {MYTHS_VS_FACTS.map((item) => (
              <div
                key={item.myth}
                className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm space-y-2"
              >
                <p className="text-xs font-semibold text-[#DC2626]">
                  Myth: “{item.myth}”
                </p>
                <p className="text-xs text-[#334155] leading-relaxed">
                  <strong className="text-[#16A34A]">Fact:</strong> {item.fact}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section G: Official Emergency Resources */}
        <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Official Emergency &amp; Scientific Resources
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {OFFICIAL_RESOURCES.map((res) => (
              <a
                key={res.url}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 hover:border-[#BFDBFE] hover:bg-[#EFF6FF] transition-colors"
              >
                <div>
                  <p className="text-xs font-semibold text-[#0F172A]">{res.name}</p>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">
                    {res.description}
                  </p>
                </div>
                <ExternalLink className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#64748B] pt-1">
            <Info className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
            <span>
              In an immediate life-threatening emergency, contact your local emergency services
              (e.g., 112 in India/EU, 911 in North America).
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
