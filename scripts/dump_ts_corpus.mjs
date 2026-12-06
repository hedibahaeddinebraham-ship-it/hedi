import { MODULES_SCIENTIFIC_DATA } from '../src/data/scientificModulesData.ts';
import { GLOSSARY_TERMS } from '../src/data/glossary.ts';
import { SCIENTIFIC_REFERENCES } from '../src/data/references.ts';
import { CASE_STUDIES } from '../src/data/caseStudies.ts';
import { DEMO_WORK_ORDERS } from '../src/data/workOrders.ts';

console.log(
  JSON.stringify({
    modules: MODULES_SCIENTIFIC_DATA,
    glossary: GLOSSARY_TERMS,
    references: SCIENTIFIC_REFERENCES,
    caseStudies: CASE_STUDIES,
    workOrders: DEMO_WORK_ORDERS,
  })
);
