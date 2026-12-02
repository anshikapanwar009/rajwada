/* about.js – decorates the About page (SYLLABUS: Unit 4 → DOM manipulation) */
document.getElementById('about-art').innerHTML = RW.art.elephant('#8b6f5a', '#7b1e3a') + RW.art.peacock();
document.getElementById('values').innerHTML = [
  ['🪔', 'Hospitality first', 'Every guest gets the full “Atithi Devo Bhava” treatment.'],
  ['🧵', 'Craft & culture', 'We support weavers, painters and musicians.'],
  ['🌿', 'Responsible travel', 'Solar water heating, no single-use plastic, local hiring.'],
  ['💛', 'Fair for everyone', 'Fair wages, fair prices, fair stories.']
].map(([icon, title, text]) => `<div class="box"><span class="emoji" aria-hidden="true">${icon}</span><h3>${title}</h3><p>${text}</p></div>`).join('');
