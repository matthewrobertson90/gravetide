'use strict';
// GRAVETIDE encyclopaedia - the words for each link, seen from both ends: [what a's page says above b, what b's page says above a]
const R = {
  cause: ['Causes', 'What causes it'], reward: ['Makes use of', 'What makes use of it'], more: ['Gives you', 'What gives you more of it'], guard: ['Protects you from', 'What protects you from it'], less: ['Gives up', 'What gives it up'],
  names: ['Speaks of', 'Lines that name it'], helps: ['Skills it helps', 'Items that help it'], pairs: ['Supports that push the same way', 'Items that push the same way'], fits: ['Skills it fits', 'Supports that fit'],
  own: ['Whose it is', 'Its own'], starts: ['Starts with', 'Who starts with it'], gift: ['Is given on the way', 'Who is given it'], path: ['Path of', 'Ascendancies'], district: ['Starts in', 'Who starts here'],
  drops: ['Most likely from', 'Wears these more than others'], back: ['Brings back', 'Letters that bring it back'], found: ['Found at', 'Letters found here'], base: ['Made on', 'Named items made on it'],
  rolls: ['Falls on', 'Modifiers it can roll'], opened: ['Only on items marked', 'Lines it opens'], from: ['Comes from', 'What it gives'],
  lives: ['Lives in', 'Who lives here'], stands: ['Made of', 'Formations it stands in'], formed: ['Seen in', 'Formations here'], waits: ['Waits at', 'Boss'], uses: ['Its moves', 'Who uses it'], leaves: ['What it can do to you', 'Who does it'], counter: ['What answers it', 'Good against'], has: ['Always has', 'Who always has it'],
  kindof: ['Kind of shore', 'Places like this'], lies: ['Ground here', 'Where it lies'], next: ['Next to', 'Next to'], sets: ['Often sets off', 'Often set off by'], on: ['Set off by', 'Knacks it sets off'],
  part: ['Part of', 'Its stones'], quarter: ['Stands in', 'What stands here'], tied: ['Mooring', 'Clusters where you can tie it'], touches: ['Next stones', 'Next stones'],
  brings: ['Brings', 'Lures and Soundings for it'], pays: ['Pays in', 'What pays in it'], danger: ['Makes harder', 'Chart dangers about it'], setup: ['Set up by', 'Sets up'], pay: ['Paid off by', 'Pays off'],
  see: ['See also', 'See also'], opens: ['Opens', 'How to open it'], step: ['Leads to', 'Missions about it'],
};
// the order of sections on a page
Object.defineProperty(R, 'ORDER', { enumerable: false, value: ['Whose it is', 'Its own', 'Starts with', 'Is given on the way', 'Ascendancies', 'Path of', 'Starts in', 'Causes', 'What causes it', 'Makes use of', 'What makes use of it', 'Gives you', 'What gives you more of it', 'Protects you from', 'What protects you from it', 'Gives up', 'What gives it up', 'Set up by', 'Paid off by', 'Sets up', 'Pays off', 'Set off by', 'Knacks it sets off', 'Often sets off', 'Often set off by', 'Supports that fit', 'Skills it fits', 'Skills it helps', 'Items that help it', 'Supports that push the same way', 'Items that push the same way', 'Speaks of', 'Lines that name it', 'Its moves', 'Waits at', 'Boss', 'Wears these more than others', 'Most likely from', 'Comes from', 'What it gives', 'Brings back', 'Letters that bring it back', 'Found at', 'Letters found here', 'Made on', 'Falls on', 'Only on items marked', 'Lives in', 'Who lives here', 'Made of', 'Formations it stands in', 'Kind of shore', 'Ground here', 'Next to', 'Part of', 'Stands in', 'Mooring', 'Its stones', 'Next stones', 'See also'] });
module.exports = R;
