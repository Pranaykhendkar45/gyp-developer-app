// 8 dummy projects Firestore mein daalta hai. Chalane ka tareeka README mein hai.
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

initializeApp({ credential: cert(require('../serviceAccountKey.json')) });
const db = getFirestore();

const rows = [
  ['food-delivery', 'Food Delivery App UI', 'Build menu, cart and order tracking screens for a local restaurant.', ['React Native', 'UI Design'], '₹15,000', '3 weeks'],
  ['clinic-booking', 'Clinic Booking System', 'Let patients book and cancel appointments and let staff manage time slots.', ['React', 'Firebase'], '₹25,000', '6 weeks'],
  ['inventory', 'Inventory Dashboard', 'Track stock levels and show low stock alerts for a small shop.', ['React', 'Node.js'], '₹20,000', '4 weeks'],
  ['school-portal', 'School Notice Portal', 'Publish notices and homework for students and parents.', ['Next.js', 'PostgreSQL'], '₹18,000', '4 weeks'],
  ['fitness', 'Fitness Tracker App', 'Record workouts and show weekly progress.', ['Flutter', 'Firebase'], '₹22,000', '5 weeks'],
  ['portfolio', 'Photographer Portfolio Site', 'A fast, responsive gallery website with a contact form.', ['HTML', 'CSS', 'JavaScript'], '₹8,000', '2 weeks'],
  ['support-bot', 'Support Chat Assistant', 'Answer common customer questions from an FAQ document.', ['Python', 'APIs'], '₹30,000', '6 weeks'],
  ['event-api', 'Event Registration API', 'Create endpoints for events, registrations and attendee lists.', ['Node.js', 'REST API', 'MongoDB'], '₹16,000', '3 weeks'],
];

async function seed() {
  const batch = db.batch();
  for (const [id, title, description, skills, budget, duration] of rows) {
    batch.set(db.collection('projects').doc(id), { title, description, skills, budget, duration });
  }
  await batch.commit();
  console.log(`Added ${rows.length} projects.`);
}

seed().catch((e) => { console.error(e); process.exit(1); });
