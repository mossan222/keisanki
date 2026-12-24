import { ALL_QUESTIONS, QUESTION_MAP } from './lectures';
import { ExamCategory, StudyQuestion } from '../types/study';

export type MockExamMode =
  | 'setA'
  | 'setB'
  | 'random'
  | 'drill_select'
  | 'drill_tf'
  | 'drill_input'
  | 'drill_calc'
  | 'weak';

export interface MockExamSection {
  category: ExamCategory;
  title: string;
  subtitle: string;
  questions: StudyQuestion[];
}

export interface MockExamPaper {
  mode: MockExamMode;
  title: string;
  description: string;
  recommendedMinutes: number;
  sections: MockExamSection[];
}

/** 配列をシャッフルして返す（非破壊） */
function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickByIds(ids: string[]): StudyQuestion[] {
  return ids.map((id) => QUESTION_MAP[id]).filter((q): q is StudyQuestion => Boolean(q));
}

/** テスト対策PDF p.2 の大問4形式に準拠したセクション定義 */
const CATEGORY_META: Record<ExamCategory, { title: string; subtitle: string }> = {
  select: {
    title: '大問1：用語選択問題',
    subtitle: '文章中に登場する用語の穴埋め／文章や図が示す用語の選択',
  },
  tf: {
    title: '大問2：正誤選択問題（○×）',
    subtitle: '適切であれば○、誤りを含めば×を選択（ひっかけのすり替えに注意）',
  },
  input: {
    title: '大問3：用語記述問題',
    subtitle: '文章が示す用語や規格・ハザードの名称を正確に記述',
  },
  calc: {
    title: '大問4：計算問題',
    subtitle: '授業で出題された計算問題（途中式・単位も要確認）',
  },
};

function buildSections(questions: StudyQuestion[]): MockExamSection[] {
  const order: ExamCategory[] = ['select', 'tf', 'input', 'calc'];
  return order
    .map((cat) => ({
      category: cat,
      title: CATEGORY_META[cat].title,
      subtitle: CATEGORY_META[cat].subtitle,
      questions: questions.filter((q) => q.examCategory === cat),
    }))
    .filter((s) => s.questions.length > 0);
}

/** テスト対策PDFの例題＆予告計算問題を網羅した「セットA：本番直前・予告問題フルセット」 */
export function createMockExamSetA(): MockExamPaper {
  const questions = pickByIds([
    // 大問1：用語選択（テスト対策p.4/p.5例題＋各回頻出）
    'l09-ex1',
    'l10-ex7',
    'l08-ex1',
    'l11-p1',
    'l12-ex3',
    // 大問2：正誤（テスト対策p.6例題＋第07〜12回頻出）
    'l11-p2',
    'l08-p2',
    'l10-p2',
    // 大問3：用語記述（テスト対策p.7の5大機能例題＋規格・ハザード）
    'l07-ex2',
    'l07-p3',
    'l10-p1',
    'l12-p4',
    // 大問4：計算（★本番予告4問すべて！）
    'l08-ex4',
    'l09-ex2',
    'l10-ex6',
    'l12-ex2',
  ]);
  return {
    mode: 'setA',
    title: 'セットA：本番直前・予告問題フルセット',
    description: 'テスト対策PDFの例題と本番出題予告の計算4問（27ms / opr=200 / Ph=0.9 / 24クロック・CPI 1.2）を完全収録。',
    recommendedMinutes: 45,
    sections: buildSections(questions),
  };
}

/** 類題・応用問題を中心に第07回〜第12回を網羅した「セットB：実戦応用・全回網羅セット」 */
export function createMockExamSetB(): MockExamPaper {
  const questions = pickByIds([
    // 大問1：用語選択
    'l07-p1',
    'l08-p1',
    'l09-ex3',
    'l09-ex4',
    'l10-ex4',
    'l12-ex6',
    // 大問2：正誤
    'l07-p2',
    'l09-p2',
    'l12-p2',
    // 大問3：用語記述
    'l09-ex5',
    'l11-p3',
    'l12-p1',
    // 大問4：計算（応用・類題）
    'l07-ex1',
    'l08-ex3',
    'l08-p4',
    'l09-p1',
    'l10-p3',
    'l10-p4',
    'l12-p3',
  ]);
  return {
    mode: 'setB',
    title: 'セットB：実戦応用・全回網羅セット',
    description: '第07回〜第12回の練習問題・類題数値（15.1ms / 29ms / opr=100 / 12ns / 250MIPS / 100命令パイプライン）で実力を総点検。',
    recommendedMinutes: 50,
    sections: buildSections(questions),
  };
}

/** モードに応じた模擬試験問題を生成 */
export function generateMockExam(mode: MockExamMode, wrongQuestionIds: string[] = []): MockExamPaper {
  if (mode === 'setA') return createMockExamSetA();
  if (mode === 'setB') return createMockExamSetB();

  if (mode === 'random') {
    const selects = shuffle(ALL_QUESTIONS.filter((q) => q.examCategory === 'select')).slice(0, 4);
    const tfs = shuffle(ALL_QUESTIONS.filter((q) => q.examCategory === 'tf')).slice(0, 2);
    const inputs = shuffle(ALL_QUESTIONS.filter((q) => q.examCategory === 'input')).slice(0, 2);
    const calcs = shuffle(ALL_QUESTIONS.filter((q) => q.examCategory === 'calc')).slice(0, 4);
    return {
      mode,
      title: 'ランダム模擬テスト',
      description: '全6回の問題プールから大問4形式バランスで毎回ランダム出題します。',
      recommendedMinutes: 35,
      sections: buildSections([...selects, ...tfs, ...inputs, ...calcs]),
    };
  }

  if (mode === 'weak') {
    const weakQs = pickByIds(wrongQuestionIds);
    return {
      mode,
      title: '苦手復習モード',
      description: weakQs.length > 0
        ? `これまでに間違えた ${weakQs.length} 問を集中的に解き直します。`
        : '現在、間違えた問題はありません。素晴らしい！',
      recommendedMinutes: Math.max(10, weakQs.length * 4),
      sections: buildSections(weakQs),
    };
  }

  const catMap: Record<'drill_select' | 'drill_tf' | 'drill_input' | 'drill_calc', ExamCategory> = {
    drill_select: 'select',
    drill_tf: 'tf',
    drill_input: 'input',
    drill_calc: 'calc',
  };
  const cat = catMap[mode];
  const qs = ALL_QUESTIONS.filter((q) => q.examCategory === cat);
  return {
    mode,
    title: `形式別ドリル：${CATEGORY_META[cat].title}`,
    description: CATEGORY_META[cat].subtitle,
    recommendedMinutes: Math.max(15, qs.length * 3),
    sections: buildSections(qs),
  };
}
