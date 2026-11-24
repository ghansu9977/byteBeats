const fs = require('fs');

async function check() {
  const res = await fetch('http://localhost:3000');
  const html = await res.text();
  console.log('HTML length:', html.length);
  
  const scripts = [...html.matchAll(/src="(\/_next\/static\/[^"]+)"/g)].map(m => m[1]);
  console.log('Scripts count:', scripts.length);
  
  let foundOldVideoClass = false;
  for (const s of scripts) {
    const sRes = await fetch('http://localhost:3000' + s);
    const sText = await sRes.text();
    if (sText.includes('sm:w-[480px]') || sText.includes('sm:h-72')) {
      console.log('FOUND OLD VIDEO CLASS IN:', s);
      foundOldVideoClass = true;
    }
  }
  if (!foundOldVideoClass) {
    console.log('VERIFIED: Old sm:w-[480px] floating video class is 100% GONE from all bundles!');
  }
}

check().catch(console.error);
