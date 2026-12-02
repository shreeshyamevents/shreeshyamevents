# Shree Shyam Events: merged site

Home page = scroll story (gate opens, courtyard, event setups, mandap, contact) followed by the planner (events, budget, setups, 3D/AR).

Run: `npm install` then `npm run dev` (or `npm run build && npm start`). Render: render.yaml is unchanged (build `npm install && npm run build`, start `npm start`).

Where to change things
- Story images/videos: public/story, public/videos. Story steps and captions: components/ScrollStory.jsx (the Engagement line is commented out; add public/story/engagement.jpg and uncomment it).
- Logo: public/logo.png (dark, used on the gate plaque and contact card), public/logo-light.png (light, top bar).
- Planner cards: data/setups.json. Add "model": "/models/yourfile.glb" to a setup to show your own 3D model (otherwise a demo model loads).
- public/images/entry-setup.jpg and stage-setup.jpg are stand-ins; replace with real photos.
- GEMINI_API_KEY in render.yaml is not used by any code here.
