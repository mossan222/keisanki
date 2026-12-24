import { LectureData, LectureId, StudyQuestion } from '../../types/study';
import { lecture07 } from './lecture07';
import { lecture08 } from './lecture08';
import { lecture09 } from './lecture09';
import { lecture10 } from './lecture10';
import { lecture11 } from './lecture11';
import { lecture12 } from './lecture12';

export const LECTURES: LectureData[] = [
  lecture07,
  lecture08,
  lecture09,
  lecture10,
  lecture11,
  lecture12,
];

export const LECTURE_MAP: Record<LectureId, LectureData> = {
  '07': lecture07,
  '08': lecture08,
  '09': lecture09,
  '10': lecture10,
  '11': lecture11,
  '12': lecture12,
};

export const ALL_QUESTIONS: StudyQuestion[] = LECTURES.flatMap((l) => l.questions);

export const QUESTION_MAP: Record<string, StudyQuestion> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q]),
);
