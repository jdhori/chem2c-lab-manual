import { useParams, Navigate } from 'react-router-dom';
import ChapterView from '../components/ChapterView';
import chapters from '../data/chapters.json';

export default function Chapter() {
  const { chapterId } = useParams();
  const chapter = chapters.find(ch => ch.id === chapterId);

  if (!chapter) {
    return <Navigate to="/" replace />;
  }

  return <ChapterView chapter={chapter} />;
}
