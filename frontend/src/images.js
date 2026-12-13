// Photos from Unsplash (free to use under the Unsplash License),
// loaded from Unsplash's image CDN at the size each slot needs.
const unsplash = (id, width) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=75`;

export const images = {
  hero: unsplash("photo-1564457461758-8ff96e439e83", 1920), // server room under blue cables
  cockpit: unsplash("photo-1587408811730-1a978e6c407d", 1000), // illuminated aircraft cockpit
  serverRack: unsplash("photo-1695668548342-c0c1ad479aee", 1000), // rack of servers
  collect: unsplash("photo-1506399558188-acca6f8cbf41", 900), // rows of server racks
  preserve: unsplash("photo-1614064641938-3bbee52942c7", 900), // padlock on keyboard
  analyze: unsplash("photo-1555949963-ff9fe0c870eb", 900), // code on screen
  reconstruct: unsplash("photo-1629904853716-f0bc54eea481", 900), // analysts at monitors
  identify: unsplash("photo-1763128516808-785e80c1dd68", 900), // multiple monitors
  report: unsplash("photo-1590065707046-4fde65275b2e", 900), // laptop on desk
  attack: unsplash("photo-1614064548237-096f735f344f", 900), // padlock with light trails
  failure: unsplash("photo-1680992046626-418f7e910589", 900), // equipment rack in the dark
};
