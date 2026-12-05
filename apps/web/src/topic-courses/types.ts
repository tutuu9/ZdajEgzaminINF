import type { ProjectFile } from '@zdaj/shared';
import type { HandbookBookId } from '../handbook/types';

export interface CoursePaper {
  taskId: string;
  taskVersion: number;
  guideVersion: number;
}

export interface CourseModule {
  id: string;
  title: string;
  explanation: string;
  reading: { book: HandbookBookId; chapter: string; label: string };
  paper: CoursePaper & { page: number; step: string; activity?: string };
  starter?: ProjectFile[];
  preview?: string;
}

export interface TopicCourse {
  id: string;
  title: string;
  description: string;
  help?: { href: string; label: string };
  lessons: CourseModule[];
  project: CourseModule;
}
