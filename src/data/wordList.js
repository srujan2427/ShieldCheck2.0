/**
 * Passphrase Word List
 * ====================
 * DECLARATIVE PROGRAMMING PARADIGM - data separated from logic.
 *
 * 480 unique, lowercase, 4-8 letter words (no duplicates).
 * Entropy per randomly chosen word = log2(480) = 8.91 bits.
 * Passphrase strength is therefore  words x log2(list size)  -- the real entropy
 * of a passphrase drawn uniformly at random from this list.
 */

const wordList = [
  'able', 'acid', 'acorn', 'actor', 'adapt', 'agent', 'agile', 'alarm', 'album', 'alley',
  'amber', 'anchor', 'angle', 'ankle', 'anvil', 'apple', 'apricot', 'april', 'archer', 'arena',
  'armor', 'arrow', 'aspen', 'atlas', 'atom', 'attic', 'audio', 'autumn', 'avenue', 'award',
  'badge', 'badger', 'bagel', 'baker', 'balsa', 'bamboo', 'banjo', 'barn', 'barrel', 'basil',
  'basin', 'basket', 'beach', 'beacon', 'beard', 'beetle', 'bench', 'berry', 'biscuit', 'bison',
  'blade', 'blanket', 'blaze', 'bloom', 'blossom', 'boat', 'bonus', 'border', 'bottle', 'boulder',
  'bounce', 'branch', 'brave', 'bread', 'breeze', 'brick', 'bridge', 'brisk', 'bronze', 'brook',
  'broom', 'bubble', 'bucket', 'buffalo', 'bugle', 'bundle', 'butter', 'button', 'cabin', 'cable',
  'cactus', 'camel', 'camera', 'candle', 'canoe', 'canyon', 'carbon', 'cargo', 'carpet', 'carrot',
  'cashew', 'castle', 'cedar', 'cellar', 'chair', 'chalk', 'chapel', 'charm', 'cheetah', 'cherry',
  'chess', 'chime', 'chimney', 'cider', 'cinder', 'cinnamon', 'circle', 'citrus', 'clay', 'clever',
  'cliff', 'clock', 'cloud', 'clover', 'coast', 'cobalt', 'cobweb', 'cocoa', 'coconut', 'coffee',
  'comet', 'compass', 'copper', 'coral', 'cotton', 'couch', 'cradle', 'crane', 'crater', 'creek',
  'cricket', 'crisp', 'crown', 'crystal', 'cubic', 'curry', 'cypress', 'dahlia', 'daisy', 'dance',
  'dawn', 'delta', 'denim', 'desert', 'diary', 'diesel', 'dingo', 'dinner', 'dolphin', 'domain',
  'donkey', 'dragon', 'drift', 'drum', 'dusk', 'eagle', 'earth', 'easel', 'echo', 'eclipse',
  'eggplant', 'elbow', 'elder', 'ember', 'emerald', 'empire', 'engine', 'envoy', 'epoch', 'fabric',
  'falcon', 'fancy', 'farm', 'feather', 'fennel', 'ferry', 'fiddle', 'field', 'figure', 'finch',
  'firefly', 'flame', 'flannel', 'flint', 'float', 'flute', 'focus', 'forest', 'forge', 'fossil',
  'frame', 'frost', 'fudge', 'gadget', 'galaxy', 'garden', 'garlic', 'gazelle', 'gecko', 'gentle',
  'geyser', 'ginger', 'glacier', 'glider', 'globe', 'glove', 'goblet', 'golden', 'gopher', 'gourd',
  'grain', 'granite', 'grape', 'gravel', 'gravity', 'green', 'grove', 'guitar', 'gypsum', 'habit',
  'hammer', 'hammock', 'harbor', 'harp', 'harvest', 'hazel', 'heart', 'helmet', 'herbal', 'heron',
  'hickory', 'hollow', 'honey', 'horizon', 'hornet', 'humble', 'hunter', 'icicle', 'igloo', 'iguana',
  'indigo', 'island', 'ivory', 'jackal', 'jacket', 'jaguar', 'jasmine', 'jelly', 'jester', 'jigsaw',
  'jingle', 'journey', 'jungle', 'kayak', 'kernel', 'kettle', 'kitten', 'kiwi', 'koala', 'ladder',
  'lagoon', 'lantern', 'laurel', 'lava', 'lawn', 'lemon', 'lemur', 'lentil', 'lilac', 'lilypad',
  'linen', 'lizard', 'lobster', 'locket', 'lotus', 'lumber', 'lunar', 'lynx', 'magnet', 'magpie',
  'mango', 'maple', 'marble', 'marsh', 'meadow', 'melody', 'mercury', 'meteor', 'mint', 'mirror',
  'mist', 'mitten', 'monkey', 'moose', 'morning', 'mosaic', 'mountain', 'muffin', 'mustard', 'napkin',
  'nebula', 'nectar', 'needle', 'nickel', 'noble', 'noodle', 'nutmeg', 'oasis', 'ocean', 'olive',
  'onion', 'opal', 'orbit', 'orchard', 'orchid', 'ostrich', 'otter', 'oyster', 'paddle', 'palace',
  'panda', 'panther', 'paper', 'paprika', 'parade', 'parrot', 'pastel', 'peach', 'peanut', 'pearl',
  'pebble', 'pelican', 'pepper', 'piano', 'picnic', 'pigeon', 'pillow', 'pilot', 'pine', 'pioneer',
  'planet', 'plaza', 'plum', 'pocket', 'polar', 'pollen', 'pony', 'poppy', 'portal', 'potato',
  'prairie', 'prism', 'pumpkin', 'puzzle', 'quail', 'quartz', 'quest', 'quiet', 'quilt', 'quokka',
  'rabbit', 'radar', 'radish', 'rafter', 'rainbow', 'raven', 'reef', 'ribbon', 'ridge', 'river',
  'robin', 'rocket', 'rocky', 'rooster', 'saddle', 'saffron', 'sailor', 'salmon', 'sandal', 'sapphire',
  'scarf', 'season', 'sequoia', 'shadow', 'shallow', 'shell', 'shore', 'signal', 'silver', 'simple',
  'sketch', 'skylark', 'slate', 'sleet', 'smoke', 'snail', 'solar', 'sparrow', 'spice', 'spider',
  'spiral', 'spruce', 'squid', 'stable', 'stamp', 'star', 'steam', 'stone', 'storm', 'stream',
  'summer', 'sunset', 'swan', 'sweater', 'table', 'tablet', 'tadpole', 'talon', 'tango', 'teapot',
  'temple', 'tennis', 'thistle', 'thunder', 'ticket', 'tiger', 'timber', 'toast', 'tomato', 'topaz',
  'tornado', 'tower', 'trail', 'travel', 'trout', 'trumpet', 'tulip', 'tundra', 'tunnel', 'turnip',
  'turtle', 'twig', 'umber', 'umbrella', 'unicorn', 'valley', 'vanilla', 'velvet', 'vessel', 'violet',
  'vista', 'voyage', 'vulture', 'waffle', 'walnut', 'walrus', 'wander', 'warden', 'water', 'wave',
  'weasel', 'whale', 'wheat', 'whisper', 'willow', 'window', 'winter', 'wizard', 'wolf', 'wonder',
  'yacht', 'yarrow', 'yellow', 'yodel', 'yoghurt', 'zebra', 'zephyr', 'zigzag', 'zinc', 'zucchini'
];

export default wordList;
