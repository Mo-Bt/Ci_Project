import { getChapter, type ChapterId } from "../../data/navigation";

export function ChapterMarker({ chapter }: { chapter: ChapterId }) {
  const data = getChapter(chapter);
  return (
    <div
      className={`chapter-marker chapter-${chapter}`}
      aria-label={`Chapter ${data.number}: ${data.title}`}
    >
      <div className="chapter-marker-inner">
        <div className="chapter-marker-number">{data.number}</div>
        <div className="chapter-marker-copy">
          <span>Chapter {data.number}</span>
          <h2>{data.title}</h2>
          <p>{data.description}</p>
        </div>
        <div className="chapter-marker-kicker">{data.kicker}</div>
      </div>
    </div>
  );
}
