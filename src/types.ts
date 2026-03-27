export interface Course {
  id: string;
  name: string;
  section?: string;
  descriptionHeading?: string;
}

export interface CourseWork {
  id: string;
  courseId: string;
  courseName?: string;
  title: string;
  description?: string;
  dueDate?: {
    year: number;
    month: number;
    day: number;
  };
  dueTime?: {
    hours: number;
    minutes: number;
  };
  alternateLink: string;
}

export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime?: string;
    date?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
  };
  htmlLink: string;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface StudySet {
  id: string;
  title: string;
  cards: Flashcard[];
  createdAt: any;
  authorId: string;
  authorName: string;
  isPublic: boolean;
  likes?: number;
}

export interface SavedStudyPlan {
  id: string;
  userId: string;
  plan: string;
  createdAt: any;
  title: string;
}
