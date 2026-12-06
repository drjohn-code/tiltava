import type { Locale } from './locales';

/**
 * Shared copy used on several pages: the six-stage method (BUILD-PROMPT §8.2,
 * section 3, with the "What you get" lines of §8.6) and the wall layers
 * (§8.2, section 4). Kept out of messages/*.json because next-intl's message
 * types don't cope with arrays of objects.
 */
export interface MethodStep {
  name: string;
  text: string;
  get: string;
}

export interface Layer {
  name: string;
  text: string;
}

export const METHOD_STEPS: Record<Locale, readonly MethodStep[]> = {
  lt: [
    {
      name: 'Skenuojame',
      text: '3D skenavimu išmatuojame esamą pastatą ar sklypą, kad kiekvienas sprendimas prasidėtų nuo tikslių duomenų, o ne spėlionių.',
      get: 'Tikslius matavimų brėžinius ir esamo pastato 3D įrašą',
    },
    {
      name: 'Modeliuojame',
      text: 'Sukuriame skaitmeninį projekto modelį (BIM) ir palyginame sprendimų variantus dar prieš pradedant darbus.',
      get: '3D modelį, kurį galite apžiūrėti, ir palygintus sprendimų variantus',
    },
    {
      name: 'Simuliuojame',
      text: 'Patikriname energinį naudingumą, konstrukcijas ir medžiagas pagal taikomus reikalavimus – A++ klasę Lietuvoje ar Step Code Britų Kolumbijoje.',
      get: 'Energinio naudingumo ir komforto prognozę bei medžiagų palyginimą',
    },
    {
      name: 'Planuojame',
      text: 'DI įrankiai padeda apskaičiuoti kiekius, sąmatą ir darbų grafiką, o inžinieriai kiekvieną sprendimą patikrina ir patvirtina.',
      get: 'Kainos intervalą, vėliau detalią sąmatą ir etapų grafiką',
    },
    {
      name: 'Statome',
      text: 'Meistrai stato pagal patvirtintą modelį, o darbų eiga lyginama su planu ir fiksuojama kokybės patikrose.',
      get: 'Darbų eigos ataskaitas pagal planą ir patikrų įrašus',
    },
    {
      name: 'Tikriname',
      text: 'Perduodame pastatą su išpildomąja dokumentacija, garantijomis ir priežiūros planu.',
      get: 'Išpildomosios dokumentacijos paketą, garantijas ir priežiūros planą',
    },
  ],
  en: [
    {
      name: 'Scan',
      text: 'We measure the existing building or site with 3D scanning, so every decision starts from accurate data, not guesswork.',
      get: 'Accurate measured drawings and a 3D record of the existing building',
    },
    {
      name: 'Model',
      text: 'We build a digital model of the project (BIM) and compare design options before work begins.',
      get: 'A 3D model you can walk through and options compared side by side',
    },
    {
      name: 'Simulate',
      text: 'We test energy performance, structure and materials against the codes that apply: A++ in Lithuania, Step Code in British Columbia.',
      get: 'An energy and comfort forecast and a material comparison',
    },
    {
      name: 'Plan',
      text: 'AI-assisted tools produce quantities, cost estimates and schedules. Our engineers check and approve every decision.',
      get: 'A cost range, then a detailed estimate and a stage-by-stage schedule',
    },
    {
      name: 'Build',
      text: 'Crews build to the approved model, and progress is checked against the plan with documented quality inspections.',
      get: 'Progress updates against the plan and inspection records',
    },
    {
      name: 'Verify',
      text: 'You receive the building with as-built records, warranties and a maintenance plan.',
      get: 'An as-built documentation package, warranties and a maintenance plan',
    },
  ],
};

export const LAYERS: Record<Locale, readonly Layer[]> = {
  lt: [
    {
      name: 'Konstrukcija',
      text: 'Laiko apkrovas; ją apskaičiuoja ir patikrina inžinieriai.',
    },
    {
      name: 'Šiltinimas',
      text: 'Išlaiko šilumą; storis parenkamas pagal energinį modeliavimą.',
    },
    {
      name: 'Vėjo ir garo izoliacija',
      text: 'Sustabdo skersvėjus ir paslėptą kondensatą – dažniausią senų namų pažeidimų priežastį.',
    },
    {
      name: 'Fasado apdaila',
      text: 'Apsaugo pastatą ir lemia jo išvaizdą dešimtmečiams.',
    },
    {
      name: 'Vidaus apdaila',
      text: 'Čia tikslumas tampa matomas: linijos, sujungimai, detalės.',
    },
  ],
  en: [
    {
      name: 'Structure',
      text: 'Carries the loads; sized and checked by engineers.',
    },
    {
      name: 'Insulation',
      text: 'Keeps heat where it belongs; thickness set by energy modelling.',
    },
    {
      name: 'Air & vapour control',
      text: 'Stops drafts and hidden condensation, the main cause of damage in older houses.',
    },
    {
      name: 'Cladding',
      text: 'Protects the building and defines how it looks for decades.',
    },
    {
      name: 'Interior finish',
      text: 'Where precision becomes visible: lines, joints, details.',
    },
  ],
};
