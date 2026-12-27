import { useState } from 'react';
import { demoStories, type FanStory } from '../lib/demoData';

interface FanStoriesProps { stories?: readonly FanStory[] | null; isLoading?: boolean; error?: string | null }

export function FanStories({ stories = demoStories, isLoading = false, error = null }: FanStoriesProps = {}) {
  const [showAll, setShowAll] = useState(false);
  return <section className="panel fan-panel" aria-labelledby="stories-title">
    <div className="panel-title"><div><span className="label">FROM THE STANDS · SAMPLE</span><h2 id="stories-title">Fan stories</h2></div><span className="story-icon" aria-hidden="true">✳</span></div>
    {isLoading ? <p role="status">Loading fan stories…</p> : error ? <p role="alert">Fan stories are unavailable right now.</p> : stories?.length ? (showAll ? stories : stories.slice(0, 2)).map(story => <article className="fan-story" key={story.id}>
      <span>{story.tag}</span><p>{story.quote}</p><small>{story.author}</small>
    </article>) : <p role="status">No fan stories are available yet.</p>}
    {!isLoading && !error && (stories?.length ?? 0) > 2 && <button className="more-button" type="button" aria-expanded={showAll} onClick={() => setShowAll(value => !value)}>
      {showAll ? 'Show fewer stories' : 'Show all sample stories'} <span aria-hidden="true">↗</span>
    </button>}
  </section>;
}
