/**
 * 計算機工学I（OD50）テスト対策サイト 共通型定義
 */

export type LectureId = '07' | '08' | '09' | '10' | '11' | '12';

export type QuestionKind =
  | 'cloze'        // 文章穴埋め（用語選択）
  | 'term_select'  // 定義から用語選択
  | 'tf'           // 正誤（○×）
  | 'term_input'   // 用語記述
  | 'choice'       // 4択（基本情報過去問・図選択など）
  | 'calc'         // 単一/複数数値の計算問題
  | 'addressing';  // アドレッシング5方式（実効アドレス＋対象データ）

export type ExamCategory = 'select' | 'tf' | 'input' | 'calc';

export interface TermTableRow {
  term: string;
  sub?: string;
  cells: string[];
  /** 赤シート暗記モードで隠す列インデックス（省略時は term のみ隠す） */
  maskCols?: number[];
  /** 特に狙われやすい重要語フラグ */
  important?: boolean;
}

export interface TermTableData {
  id: string;
  title: string;
  subtitle?: string;
  headers: string[];
  rows: TermTableRow[];
  note?: string;
}

export interface DeepDiveItem {
  id: string;
  buttonLabel: string;
  title: string;
  subtitle?: string;
  paragraphs: string[];
  bullets?: string[];
  tip?: string;
  accent?: 'orange' | 'cyan' | 'red' | 'green';
}

export interface FormulaItem {
  label: string;
  formula: string;
  meaning?: string;
}

export interface ClozeBlank {
  key: string; // 例: "a", "①"
  answer: string;
  accept?: string[];
}

export interface CalcField {
  key: string;
  label: string;
  unit?: string;
  answer: number;
  tolerance?: number;
  placeholder?: string;
  hint?: string;
}

export interface AddressingField {
  mode: 'immediate' | 'direct' | 'indirect' | 'base' | 'relative';
  label: string;
  eaAnswer: string; // "なし" または "200" など
  dataAnswer: string;
  formula: string;
}

export interface QuestionBase {
  id: string;
  lectureId: LectureId;
  section: '演習' | '練習';
  label: string; // 例: "問1", "練習2"
  title: string;
  prompt: string;
  source?: string; // 例: "基本情報技術者 平成17年"
  examCategory: ExamCategory;
  /** 本番テストで予告・例示された超重要問題 */
  isPredicted?: boolean;
  /** テスト対策PDFにそのまま掲載された問題 */
  isExample?: boolean;
  condition?: string;
  formulaNote?: string;
  explanation: string[];
  /** 選択肢や図解を伴う問題用 */
  visualKey?:
    | 'lec09_fig1_addr'
    | 'lec09_fig2_indirect'
    | 'lec09_fig3_index'
    | 'lec12_fig1_fde'
    | 'lec12_fig2_fdew';
}

export interface ClozeQuestion extends QuestionBase {
  kind: 'cloze';
  passages: string[]; // 空欄 {{a}} 形式のプレースホルダを含む文
  wordBank: string[];
  allowReuse?: boolean;
  blanks: ClozeBlank[];
}

export interface TermSelectItem {
  key: string;
  prompt: string;
  answer: string;
  accept?: string[];
  explanation?: string;
}

export interface TermSelectQuestion extends QuestionBase {
  kind: 'term_select';
  wordBank: string[];
  items: TermSelectItem[];
}

export interface TfItem {
  key: string;
  statement: string;
  answer: boolean; // true = ○, false = ×
  explanation: string;
}

export interface TfQuestion extends QuestionBase {
  kind: 'tf';
  items: TfItem[];
}

export interface TermInputItem {
  key: string;
  prompt: string;
  answer: string;
  accept?: string[];
  hint?: string;
  explanation?: string;
}

export interface TermInputQuestion extends QuestionBase {
  kind: 'term_input';
  items: TermInputItem[];
}

export interface ChoiceOption {
  key: string; // "(ア)", "①" など
  label: string;
}

export interface ChoiceQuestion extends QuestionBase {
  kind: 'choice';
  options: ChoiceOption[];
  answer: string;
}

export interface CalcQuestion extends QuestionBase {
  kind: 'calc';
  fields: CalcField[];
  steps: string[];
}

export interface AddressingQuestion extends QuestionBase {
  kind: 'addressing';
  opr: number;
  baseReg: number;
  pc: number;
  memory: Array<{ address: number; value: number }>;
  fields: AddressingField[];
  steps: string[];
}

export type StudyQuestion =
  | ClozeQuestion
  | TermSelectQuestion
  | TfQuestion
  | TermInputQuestion
  | ChoiceQuestion
  | CalcQuestion
  | AddressingQuestion;

export interface LectureData {
  id: LectureId;
  numberLabel: string; // "第07回"
  shortLabel: string;  // "07"
  title: string;
  subtitle: string;
  sourceRef: string;
  themeColor: string;
  themeSoft: string;
  themeDark: string;
  hasPredicted: boolean;
  predictedNote?: string;
  summaryPoints: string[];
  conventions: string[];
  formulas: FormulaItem[];
  tables: TermTableData[];
  deepDives: DeepDiveItem[];
  questions: StudyQuestion[];
}

export interface GlossaryEntry {
  term: string;
  category: 'eng' | 'katakana' | 'kanji_num';
  lectureIds: LectureId[];
  shortDef: string;
}

export interface ExamScoreRecord {
  id: string;
  mode: string;
  title: string;
  date: string;
  earned: number;
  total: number;
  byCategory: Record<ExamCategory, { earned: number; total: number }>;
  byLecture: Partial<Record<LectureId, { earned: number; total: number }>>;
}

export interface StudyProgress {
  completedLectures: LectureId[];
  answeredQuestions: Record<string, boolean>; // questionId -> isCorrect
  wrongQuestionIds: string[];
  examHistory: ExamScoreRecord[];
}
