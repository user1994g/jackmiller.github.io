import React from 'react';

import usePageSeo from '../hooks/usePageSeo';
import { Interior, Opening } from './InteriorLayout';

const articles = [
  {
    label: 'Production Notes',
    title: 'How I build a short film from a small idea',
    text:
      'I rarely start with a finished script. I might have a place in mind, or a sound I want to use. I collect references for the lighting and try to work out the first ten seconds. What do you need to see or hear by then?',
    detail:
      'For The Dark Echoes of 1939, I wanted to get at how much you can miss your mum in an otherwise ordinary room. That gave me something to work from. Even the quiet bits mattered. If a shot looked good but took me away from that feeling, I could leave it out.',
  },
  {
    label: 'Editing',
    title: 'What makes a portfolio video feel finished',
    text:
      'I listen for the cut. A bit of background sound carrying on after the picture changes can make two shots feel like one. If I cut the sound at the same time, you really notice the change. Music can shift where I want to cut, too.',
    detail:
      'When I watch the whole thing back, I look for places where I’ve used two angles to say the same thing. I check whether I’ve waited too long to show my best shot and whether I’ve let the last one run long enough. Before I put it online, I check the title, thumbnail and description against the finished cut.',
  },
  {
    label: 'Photography',
    title: 'Choosing images that say more than they show',
    text:
      'Look at Another Train Coming. The sign tells you to watch for a train, but the track bends out of sight and there’s nothing on it. I like having something to look for in a picture.',
    detail:
      'Putting pictures in order is a bit like editing. All four in Animals are of the same swan. In one you can make out the reeds behind it. In another, the reflection is almost as clear as the bird. I kept both.',
  },
  {
    label: '3D and CGI',
    title: 'Why I treat 3D work like camera work',
    text:
      'With a 3D model I can put the camera almost anywhere. The tricky bit is deciding where to leave it. What will you notice from there that you’d miss from another angle?',
    detail:
      'I use simple models to try out lighting and materials. Moving the camera closer changes how big an object looks. Moving a light can bring out the texture or lose it in shadow. If I animate the shot, I have to decide how long you get to see each side. I’m still working on the 3D section of the site.',
  },
];

const WriteUpsPage = () => {
  usePageSeo({ url: 'https://jackmillermedia.com/write-ups/' });

  return (
    <Interior>
      <Opening title="Write Ups" label="Journal">
        <p>Notes on planning a shoot, cutting a film, picking photographs and experimenting with 3D.</p>
      </Opening>
      <div className="edition-reading studio-wrap">
        <aside className="edition-index" aria-label="Write up index">
          <h2 className="edition-label">On this page</h2>
          <nav aria-label="Articles">
            {articles.map((article, index) => (
              <a key={article.title} href={`#note-${index + 1}`}>{article.title}</a>
            ))}
          </nav>
        </aside>

        <div className="edition-reading__text">
          {articles.map((article, index) => (
            <article key={article.title} id={`note-${index + 1}`}>
              <p className="edition-label">{article.label}</p>
              <h2>{article.title}</h2>
              <p>{article.text}</p>
              <p>{article.detail}</p>
            </article>
          ))}

          <section aria-labelledby="editorial-approach-title">
            <h2 id="editorial-approach-title">Editorial approach</h2>
            <p>
              I keep notes on what I changed between the shoot and the edit,
              including the things I’d do differently next time.
            </p>
          </section>
        </div>
      </div>
    </Interior>
  );
};

export default WriteUpsPage;
