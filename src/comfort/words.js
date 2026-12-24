// The city in words, for anyone who can't see it or would rather be told.
const SCENE = {
  top: (l) => `A small square piece of Bengaluru floats in the sky, seen from above. In the middle is a clock tower. A metro line on tall pillars crosses it, with autos and buses below. Five buildings have labels: Media.net, a red tower with two hoardings. Zintlr, a green tower with a transmitter. Zigram, a white bank with columns. Datahash, a wide cream building with a dish on the roof. And Bidgely, a small house with solar panels. ${l}`,
  bidgely: () => 'A small house with a red roof covered in solar panels. The roof lifts off, and inside you can see a kitchen, a bedroom and a scooter on charge. By the gate, a smart meter shows how much power the whole house is using.',
  zintlr: () => 'A tall green tower with a transmitter on the roof and fourteen people standing outside, which is the team. An auto waits to ride to three clients: a glass tower with four hundred windows, a half-built block of flats, and a bank.',
  zigram: () => 'A white bank with columns, in the rain. Coins roll along a belt towards a gate, and each one turns from gold to green a moment after it passes. The roof opens to show a room where people check the difficult ones.',
  datahash: () => 'A wide cream building with blue roofs and a dish. In front is a workbench, and behind it a wall of 150 sockets, all lit. Conveyor lines carry parcels to Meta, Google and Snap.',
  medianet: () => 'A red tower at night with two big hoardings, one on each side. A crowd stands below. Bids for the empty space float in from all over town.',
  start: () => 'Two pictures on a dark blue wall. In one, people stand on a building with six floors while a crane adds more. In the other, a robot writes a report and code drops in the number.',
  numbers: () => 'A dark board like the ones in old railway stations. Each row has a number on yellow flaps, what it measures, and the company it came from.',
  method: () => 'A purple metro line running down the page with five stops. A small train moves as you scroll. Each stop is one step of how I work.',
  skills: () => 'The front of an orange building at night. Ten windows are lit, one for each skill, and thirty are dark. A button lights the rest and opens the lift.',
  built: () => 'A street of shops with striped awnings, one for each project. Their windows hold working pictures, such as a map of India made of dots. An auto drives along the road as you move.',
  end: () => 'The foot of the page, dark blue under a row of rooftops, with my email and links once more.',
  contact: () => 'A tea stall in the evening, with the whole city behind it. There are buttons to write to me, and one that sets off fireworks.',
};
export function words(id, h, t, live) { const l = h < 5.5 || h >= 19.2 ? 'It is night and the windows are lit.' : h < 7.5 ? 'The sun is coming up.' : h < 16.5 ? 'It is a bright day.' : 'The sun is going down.'; return `${SCENE[id]?.(l) || SCENE.top(l)} It is ${t} in Bengaluru.${live ? '' : ' You are looking at a photograph, not the live city.'}`; }
