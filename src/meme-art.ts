import type { MemeArt } from './game';
import possum from '../assets/game/memes/opening/possum.webp';
import possumFrames from '../assets/game/memes/opening/possum-lookaround.webp';
import kungfu from '../assets/game/memes/opening/kungfu.webp';
import kungfuLeap from '../assets/game/memes/opening/kungfu-leap.webp';
import kungfuFrames from '../assets/game/memes/opening/kungfu-sequence.webp';
import cow from '../assets/game/memes/creatures/meme-cow.webp';
import penguin from '../assets/game/memes/creatures/meme-penguin.webp';
import duck from '../assets/game/memes/creatures/meme-duck.webp';
import dog from '../assets/game/memes/creatures/meme-dog.webp';
import cat from '../assets/game/memes/creatures/meme-cat.webp';

import cowFrames from '../assets/game/memes/creatures/meme-cow-frames.webp';
import penguinFrames from '../assets/game/memes/creatures/meme-penguin-frames.webp';
import duckFrames from '../assets/game/memes/creatures/meme-duck-frames.webp';
import dogFrames from '../assets/game/memes/creatures/meme-dog-frames.webp';
import catFrames from '../assets/game/memes/creatures/meme-cat-frames.webp';

export const memeArt: MemeArt = {
  possum, kungfu, 'kungfu-leap': kungfuLeap,
  'possum-frames': possumFrames, 'kungfu-frames': kungfuFrames,
  cow, penguin, duck, dog, cat,
  'cow-frames': cowFrames, 'penguin-frames': penguinFrames,
  'duck-frames': duckFrames, 'dog-frames': dogFrames, 'cat-frames': catFrames,
};