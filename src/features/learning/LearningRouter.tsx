import type { ActivityProps } from '../../types';
import type { Profile } from '../../core/progress';
import { lessons, stories } from '../../content/curriculum';
import { LessonPage, StoryPage, StoriesPage, TopicPage } from './LearningPages';
import { InfoPage } from '../../components/SupportingPages';
export default function LearningRouter(
  props: ActivityProps & { route: string; profile: Profile; navigate: (p: string) => void },
) {
  const { route, profile, navigate, ...activity } = props;
  const [, kind, id] = route.split('/');
  if (kind === 'learn' && ['bangla', 'english', 'math', 'world'].includes(id))
    return (
      <TopicPage
        subject={id as 'bangla' | 'english' | 'math' | 'world'}
        language={activity.language}
        level={activity.level}
        profile={profile}
        navigate={navigate}
      />
    );
  if (kind === 'lesson') {
    const lesson = lessons.find((l) => l.id === id);
    if (lesson && lesson.level <= activity.level)
      return <LessonPage lesson={lesson} {...activity} navigate={navigate} />;
  }
  if (kind === 'stories')
    return <StoriesPage {...activity} profile={profile} navigate={navigate} />;
  if (kind === 'story') {
    const story = stories.find((s) => s.id === id);
    if (story && story.level <= activity.level)
      return <StoryPage story={story} {...activity} navigate={navigate} />;
  }
  return <InfoPage page="404" language={activity.language} navigate={navigate} />;
}
