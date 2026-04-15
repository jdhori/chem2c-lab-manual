import ChapterView from '../components/ChapterView';
import chapters from '../data/chapters.json';

export default function Home() {
  // Show the cover + introduction on the home page
  const cover = chapters.find(ch => ch.id === 'cover');
  const intro = chapters.find(ch => ch.id === 'introduction');

  return (
    <div>
      {cover && <ChapterView chapter={cover} />}
      {intro && <ChapterView chapter={intro} />}
    </div>
  );
}
