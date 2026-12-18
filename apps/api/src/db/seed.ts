import { AthleosStore } from './store.js';

const store = new AthleosStore();
console.log('AthleOS database seeded successfully.');
console.log('Demo Athlete (EN/UAE): hamza@athleos.ae / AthleOS123!');
console.log('Demo Athlete (AR/KSA): sara@athleos.sa / AthleOS123!');
console.log('Demo Admin:            admin@athleos.ae / AdminAthleOS123!');
console.log('Exercises seeded:', store.list('exercises').length);
console.log('Foods seeded:', store.list('foods').length);
