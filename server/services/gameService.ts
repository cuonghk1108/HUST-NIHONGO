import crypto from 'node:crypto';
import { db } from '../db/database.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { StreakService, getLocalDateParts } from './streakService.ts';
import { RewardService } from './rewardService.ts';

interface ServerGameQuestion {
  id: string;
  vocabId?: string;
  prompt: string;
  subPrompt?: string;
  kanji?: string;
  hiragana?: string;
  romaji?: string;
  audioText?: string;
  imageIcon?: string;
  options?: string[];
  tiles?: string[];
  pairs?: Array<{ id: string; left: string; right: string }>;
  grid?: string[][];
  targetWord?: string;
  clue?: string;
  doorNumber?: number;
  expectedAnswer: string;
  explanation: string;
}

interface VocabRow {
  id: string;
  kanji: string;
  hiragana: string;
  romaji: string;
  vietnamese_meaning: string;
  topic: string;
  example_japanese: string;
  example_vietnamese: string;
}

interface KanjiRow {
  id: string;
  kanji: string;
  han_viet: string;
  onyomi: string;
  kunyomi: string;
  meaning_vi: string;
  radicals: string;
}

interface GrammarRow {
  id: string;
  pattern: string;
  meaning_vi: string;
  vietnamese_explanation: string;
  exercise_json: string;
}

interface GameDefRow {
  id: string;
  code: string;
  title: string;
  description: string;
  rules: string;
  game_type: string;
  category: string;
  icon: string;
  default_xp_reward: number;
  counts_for_streak: number;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickWrong<T>(pool: T[], exclude: (item: T) => boolean, count: number): T[] {
  return shuffle(pool.filter((x) => !exclude(x))).slice(0, count);
}

function mutateKanaForTypo(hiragana: string): string {
  if (!hiragana || hiragana.length < 2) return `${hiragana}う`;
  if (hiragana.includes('う')) return hiragana.replace('う', 'お');
  if (hiragana.includes('い')) return hiragana.replace('い', 'え');
  if (hiragana.includes('っ')) return hiragana.replace('っ', '');
  if (hiragana.includes('し')) return hiragana.replace('し', 'ち');
  if (hiragana.includes('か')) return hiragana.replace('か', 'が');
  if (hiragana.includes('た')) return hiragana.replace('た', 'だ');
  return `${hiragana.slice(0, -1)}っ${hiragana.slice(-1)}`;
}

const TOPIC_ICON_MAP: Array<[string, string]> = [
  ['Chào hỏi', '👋'],
  ['Thời gian', '⏰'],
  ['Di chuyển', '🚆'],
  ['Ẩm thực', '🍜'],
  ['Mua sắm', '🛍️'],
  ['Gia đình', '👨‍👩‍👧‍👦'],
  ['Du lịch', '✈️'],
  ['Sức khỏe', '🩺'],
  ['Công sở', '💼'],
  ['Công nghệ', '💻'],
  ['Môi trường', '🌿'],
  ['Nghiên cứu', '🔬'],
  ['Phỏng vấn', '🎤'],
  ['Học thuật', '🎓'],
];

function getIconForTopic(topic: string, idx: number): string {
  const fallback = ['🇯🇵', '📘', '🗼', '⛩️', '🍱', '🚄', '🌸', '🎯'];
  for (const [key, icon] of TOPIC_ICON_MAP) {
    if (topic.toLowerCase().includes(key.toLowerCase())) return icon;
  }
  return fallback[idx % fallback.length];
}

// Curated Shiritori chain steps for authentic Japanese Word Snake
const SHIRITORI_STEPS = [
  { prev: 'りんご (quả táo)', lastKana: 'ご', answer: 'ごはん (cơm)', distractors: ['さくら (hoa anh đào)', 'みず (nước)', 'ほん (sách)'] },
  { prev: 'さくら (hoa anh đào)', lastKana: 'ら', answer: 'らいねん (năm sau)', distractors: ['きょう (hôm nay)', 'やま (núi)', 'いぬ (chó)'] },
  { prev: 'ねむい (buồn ngủ)', lastKana: 'い', answer: 'いす (cái ghế)', distractors: ['つくえ (cái bàn)', 'とけい (đồng hồ)', 'くるま (ô tô)'] },
  { prev: 'すし (sushi)', lastKana: 'し', answer: 'しんぶん (tờ báo)', distractors: ['ざっし (tạp chí)', 'てがみ (lá thư)', 'きって (con tem)'] },
  { prev: 'がくせい (sinh viên)', lastKana: 'い', answer: 'いしゃ (bác sĩ)', distractors: ['せんせい (giáo viên)', 'かいしゃ (công ty)', 'だいがく (đại học)'] },
  { prev: 'たまご (trứng)', lastKana: 'ご', answer: 'ごご (buổi chiều)', distractors: ['あさ (buổi sáng)', 'よる (buổi tối)', 'ひる (buổi trưa)'] },
  { prev: 'めがね (kính mắt)', lastKana: 'ね', answer: 'ねこ (con mèo)', distractors: ['とり (con chim)', 'さかな (con cá)', 'うみ (biển)'] },
  { prev: 'とけい (đồng hồ)', lastKana: 'い', answer: 'いえ (ngôi nhà)', distractors: ['へや (căn phòng)', 'まど (cửa sổ)', 'にわ (sân vườn)'] },
];

export class GameService {
  public static getGames() {
    return db.all<GameDefRow>('SELECT * FROM game_definitions WHERE is_active = 1 ORDER BY id ASC');
  }

  public static getGameDetail(gameIdOrCode: string) {
    const game = db.get<GameDefRow>(
      'SELECT * FROM game_definitions WHERE (id = ? OR code = ?) AND is_active = 1',
      gameIdOrCode,
      gameIdOrCode
    );
    if (!game) throw new AppError(404, 'Không tìm thấy trò chơi.');
    return game;
  }

  private static loadVocabPool(levelCode: string): VocabRow[] {
    const code = ['N5', 'N4', 'N3', 'N2', 'N1'].includes(levelCode.toUpperCase()) ? levelCode.toUpperCase() : 'N5';
    let rows = db.all<VocabRow>(
      `SELECT v.id, v.kanji, v.hiragana, v.romaji, v.vietnamese_meaning, v.topic, v.example_japanese, v.example_vietnamese
       FROM vocabulary_items v JOIN jlpt_levels lv ON lv.id = v.level_id
       WHERE lv.code = ?`,
      code
    );
    if (rows.length < 12) {
      rows = db.all<VocabRow>(
        'SELECT id, kanji, hiragana, romaji, vietnamese_meaning, topic, example_japanese, example_vietnamese FROM vocabulary_items LIMIT 80'
      );
    }
    return shuffle(rows);
  }

  private static loadKanjiPool(levelCode: string): KanjiRow[] {
    const code = ['N5', 'N4', 'N3', 'N2', 'N1'].includes(levelCode.toUpperCase()) ? levelCode.toUpperCase() : 'N5';
    let rows = db.all<KanjiRow>(
      `SELECT k.id, k.kanji, k.han_viet, k.onyomi, k.kunyomi, k.meaning_vi, k.radicals
       FROM kanji_items k JOIN jlpt_levels lv ON lv.id = k.level_id
       WHERE lv.code = ?`,
      code
    );
    if (rows.length < 8) {
      rows = db.all<KanjiRow>(
        'SELECT id, kanji, han_viet, onyomi, kunyomi, meaning_vi, radicals FROM kanji_items LIMIT 50'
      );
    }
    return shuffle(rows);
  }

  private static loadGrammarPool(levelCode: string): GrammarRow[] {
    const code = ['N5', 'N4', 'N3', 'N2', 'N1'].includes(levelCode.toUpperCase()) ? levelCode.toUpperCase() : 'N5';
    let rows = db.all<GrammarRow>(
      `SELECT g.id, g.pattern, g.meaning_vi, g.vietnamese_explanation, g.exercise_json
       FROM grammar_points g JOIN jlpt_levels lv ON lv.id = g.level_id
       WHERE lv.code = ?`,
      code
    );
    if (rows.length < 6) {
      rows = db.all<GrammarRow>(
        'SELECT id, pattern, meaning_vi, vietnamese_explanation, exercise_json FROM grammar_points LIMIT 40'
      );
    }
    return shuffle(rows);
  }

  private static generateQuestions(game: GameDefRow, levelCode: string): {
    questions: ServerGameQuestion[];
    timeLimitSeconds: number;
  } {
    const vocabPool = this.loadVocabPool(levelCode);
    const kanjiPool = this.loadKanjiPool(levelCode);
    const grammarPool = this.loadGrammarPool(levelCode);

    const makeVocabMCQ = (v: VocabRow, idx: number, reverse = false): ServerGameQuestion => {
      if (reverse) {
        const wrongs = pickWrong(vocabPool, (x) => x.id === v.id || x.kanji === v.kanji, 3).map(
          (w) => `${w.kanji}（${w.hiragana}）`
        );
        const answer = `${v.kanji}（${v.hiragana}）`;
        return {
          id: `q-${idx + 1}`,
          vocabId: v.id,
          prompt: `Chọn từ tiếng Nhật đúng với nghĩa: "${v.vietnamese_meaning}"`,
          subPrompt: `Chủ đề: ${v.topic}`,
          options: shuffle([answer, ...wrongs]),
          expectedAnswer: answer,
          explanation: `${answer} (${v.romaji}) = ${v.vietnamese_meaning}.`,
        };
      }
      const wrongs = pickWrong(vocabPool, (x) => x.id === v.id || x.vietnamese_meaning === v.vietnamese_meaning, 3).map(
        (w) => w.vietnamese_meaning
      );
      return {
        id: `q-${idx + 1}`,
        vocabId: v.id,
        prompt: `Nghĩa tiếng Việt của từ 「${v.kanji}」 là gì?`,
        subPrompt: `${v.hiragana} • ${v.romaji}`,
        kanji: v.kanji,
        hiragana: v.hiragana,
        romaji: v.romaji,
        audioText: v.hiragana,
        options: shuffle([v.vietnamese_meaning, ...wrongs]),
        expectedAnswer: v.vietnamese_meaning,
        explanation: `${v.kanji} (${v.hiragana}) = ${v.vietnamese_meaning}.`,
      };
    };

    switch (game.code) {
      case 'word_match':
      case 'memory_flip': {
        const selected = vocabPool.slice(0, 6);
        const pairs = selected.map((v, i) => ({
          id: `pair-${i + 1}`,
          left: `${v.kanji}（${v.hiragana}）`,
          right: v.vietnamese_meaning,
        }));
        // Each pair is one verifiable question ID so server grades every matched pair authentically!
        const questions: ServerGameQuestion[] = selected.map((v, i) => ({
          id: `pair-${i + 1}`,
          vocabId: v.id,
          prompt: `Ghép cặp ${i + 1}: ${v.kanji}`,
          kanji: v.kanji,
          hiragana: v.hiragana,
          pairs: i === 0 ? pairs : undefined,
          expectedAnswer: `${v.kanji}（${v.hiragana}）::${v.vietnamese_meaning}`,
          explanation: `${v.kanji} (${v.hiragana}) = ${v.vietnamese_meaning}.`,
        }));
        return { questions, timeLimitSeconds: game.code === 'memory_flip' ? 120 : 90 };
      }

      case 'word_builder': {
        const candidates = vocabPool.filter((v) => v.hiragana.length >= 2 && v.hiragana.length <= 7).slice(0, 6);
        const questions: ServerGameQuestion[] = candidates.map((v, i) => {
          const chars = Array.from(v.hiragana);
          const extra = ['あ', 'い', 'う', 'の', 'て', 'ま'].filter((c) => !chars.includes(c)).slice(0, 2);
          return {
            id: `q-${i + 1}`,
            vocabId: v.id,
            prompt: `Ghép các mảnh Hiragana cho từ "${v.vietnamese_meaning}"`,
            subPrompt: `Kanji gợi ý: ${v.kanji}`,
            kanji: v.kanji,
            audioText: v.hiragana,
            tiles: shuffle([...chars, ...extra]),
            expectedAnswer: v.hiragana,
            explanation: `${v.kanji} đọc là ${v.hiragana} (${v.romaji}) — ${v.vietnamese_meaning}.`,
          };
        });
        return { questions, timeLimitSeconds: 120 };
      }

      case 'sentence_master': {
        const writingSkills = db.all<{ title: string; payload_json: string }>(
          `SELECT s.title, s.payload_json FROM skill_exercises s
           JOIN jlpt_levels lv ON lv.id = s.level_id
           WHERE s.skill_type = 'writing'
           ORDER BY CASE WHEN lv.code = ? THEN 0 ELSE 1 END, RANDOM() LIMIT 5`,
          levelCode.toUpperCase()
        );
        const questions: ServerGameQuestion[] = writingSkills.map((ws, i) => {
          let parsed: { instruction?: string; tokens?: string[]; sampleAnswer?: string; tips?: string } = {};
          try {
            parsed = JSON.parse(ws.payload_json);
          } catch {
            parsed = {};
          }
          const tokens = parsed.tokens ?? ['私は', '毎日', '日本語を', '勉強します。'];
          const expected = parsed.sampleAnswer ?? tokens.join('');
          return {
            id: `q-${i + 1}`,
            prompt: parsed.instruction || ws.title,
            tiles: shuffle(tokens),
            expectedAnswer: expected,
            explanation: parsed.tips ? `${expected} — ${parsed.tips}` : expected,
          };
        });
        return { questions, timeLimitSeconds: 150 };
      }

      case 'word_hunt': {
        const selected = kanjiPool.slice(0, 6);
        const decoyChars = kanjiPool.map((k) => k.kanji);
        const questions: ServerGameQuestion[] = selected.map((k, i) => {
          const decoys = pickWrong(decoyChars, (c) => c === k.kanji, 15);
          const cells = shuffle([k.kanji, ...decoys]);
          while (cells.length < 16) cells.push('日');
          const grid: string[][] = [
            cells.slice(0, 4),
            cells.slice(4, 8),
            cells.slice(8, 12),
            cells.slice(12, 16),
          ];
          return {
            id: `q-${i + 1}`,
            prompt: `Tìm chữ Kanji mang nghĩa "${k.meaning_vi}" (Hán Việt: ${k.han_viet}) trong ma trận 4×4!`,
            subPrompt: `On: ${k.onyomi} • Kun: ${k.kunyomi}`,
            grid,
            targetWord: k.kanji,
            expectedAnswer: k.kanji,
            explanation: `Chữ ${k.kanji} — ${k.han_viet} (${k.meaning_vi}), bộ ${k.radicals}.`,
          };
        });
        return { questions, timeLimitSeconds: 90 };
      }

      case 'word_snake': {
        const steps = shuffle(SHIRITORI_STEPS).slice(0, 6);
        const questions: ServerGameQuestion[] = steps.map((st, i) => ({
          id: `q-${i + 1}`,
          prompt: `Nối đuôi Shiritori từ 「${st.prev}」 — chọn từ bắt đầu bằng âm 「${st.lastKana}」!`,
          subPrompt: `Ký tự cuối cần nối: 「${st.lastKana}」`,
          clue: st.lastKana,
          options: shuffle([st.answer, ...st.distractors]),
          expectedAnswer: st.answer,
          explanation: `${st.prev} kết thúc bằng 「${st.lastKana}」 → nối tiếp bằng 「${st.answer}」!`,
        }));
        return { questions, timeLimitSeconds: 90 };
      }

      case 'listen_pick': {
        const selected = vocabPool.slice(0, 6);
        const questions: ServerGameQuestion[] = selected.map((v, i) => {
          const wrongs = pickWrong(vocabPool, (x) => x.id === v.id, 3).map((w) => `${w.kanji} — ${w.vietnamese_meaning}`);
          const ans = `${v.kanji} — ${v.vietnamese_meaning}`;
          return {
            id: `q-${i + 1}`,
            vocabId: v.id,
            prompt: 'Nghe phát âm tiếng Nhật và chọn đúng từ bạn vừa nghe:',
            audioText: v.hiragana,
            options: shuffle([ans, ...wrongs]),
            expectedAnswer: ans,
            explanation: `Âm thanh đọc: ${v.hiragana} (${v.kanji}) = ${v.vietnamese_meaning}.`,
          };
        });
        return { questions, timeLimitSeconds: 120 };
      }

      case 'kanji_match': {
        const selected = kanjiPool.slice(0, 6);
        const questions: ServerGameQuestion[] = selected.map((k, i) => {
          const ans = `${k.han_viet} — ${k.meaning_vi}`;
          const wrongs = pickWrong(kanjiPool, (x) => x.id === k.id, 3).map((w) => `${w.han_viet} — ${w.meaning_vi}`);
          return {
            id: `q-${i + 1}`,
            prompt: `Chọn âm Hán Việt và ý nghĩa của chữ Kanji 「${k.kanji}」`,
            subPrompt: `Bộ thủ: ${k.radicals} • On: ${k.onyomi} • Kun: ${k.kunyomi}`,
            kanji: k.kanji,
            options: shuffle([ans, ...wrongs]),
            expectedAnswer: ans,
            explanation: `${k.kanji} (${k.han_viet}): ${k.meaning_vi}.`,
          };
        });
        return { questions, timeLimitSeconds: 100 };
      }

      case 'grammar_detective': {
        const questions: ServerGameQuestion[] = grammarPool.slice(0, 6).map((g, i) => {
          let ex: { prompt?: string; question?: string; options?: string[]; correctIndex?: number } = {};
          try {
            ex = JSON.parse(g.exercise_json);
          } catch {
            ex = {};
          }
          const opts = ex.options && ex.options.length >= 2 ? ex.options : [g.meaning_vi, 'Mục đích phủ định', 'So sánh kém hơn', 'Trạng thái giả định'];
          const expected = opts[ex.correctIndex ?? 0] ?? opts[0];
          return {
            id: `q-${i + 1}`,
            prompt: ex.prompt || ex.question || `Chọn ý nghĩa đúng của mẫu 「${g.pattern}」:`,
            subPrompt: `Hồ sơ vụ án #${i + 1} — Mẫu: ${g.pattern}`,
            clue: g.vietnamese_explanation.slice(0, 90),
            options: shuffle(opts),
            expectedAnswer: expected,
            explanation: `Mẫu ${g.pattern} (${g.meaning_vi}): ${g.vietnamese_explanation}`,
          };
        });
        return { questions, timeLimitSeconds: 120 };
      }

      case 'typo_spotter': {
        const selected = vocabPool.slice(0, 18);
        const questions: ServerGameQuestion[] = [];
        for (let i = 0; i < 6 && i * 3 + 2 < selected.length; i++) {
          const target = selected[i * 3];
          const ok1 = selected[i * 3 + 1];
          const ok2 = selected[i * 3 + 2];
          const ok3 = selected[(i * 3 + 3) % selected.length];
          const typoReading = mutateKanaForTypo(target.hiragana);
          const wrongOpt = `${target.kanji}（${typoReading}）`;
          const validOpts = [
            `${ok1.kanji}（${ok1.hiragana}）`,
            `${ok2.kanji}（${ok2.hiragana}）`,
            `${ok3.kanji}（${ok3.hiragana}）`,
          ];
          questions.push({
            id: `q-${i + 1}`,
            vocabId: target.id,
            prompt: 'Phát hiện DUY NHẤT 1 phương án bị viết SAI cách đọc Hiragana:',
            subPrompt: 'Kiểm tra kỹ trường âm, âm đục và âm ngắt っ',
            options: shuffle([wrongOpt, ...validOpts]),
            expectedAnswer: wrongOpt,
            explanation: `Phương án sai là ${wrongOpt} — cách đọc đúng của ${target.kanji} phải là 「${target.hiragana}」 (${target.vietnamese_meaning}).`,
          });
        }
        return { questions, timeLimitSeconds: 100 };
      }

      case 'image_to_word': {
        const selected = vocabPool.slice(0, 6);
        const questions: ServerGameQuestion[] = selected.map((v, i) => {
          const ans = `${v.kanji}（${v.hiragana}）`;
          const wrongs = pickWrong(vocabPool, (x) => x.id === v.id, 3).map((w) => `${w.kanji}（${w.hiragana}）`);
          return {
            id: `q-${i + 1}`,
            vocabId: v.id,
            prompt: `Dựa vào biểu tượng & ngữ cảnh, chọn từ tiếng Nhật khớp nghĩa "${v.vietnamese_meaning}":`,
            imageIcon: getIconForTopic(v.topic, i),
            clue: `Chủ đề: ${v.topic} • Ví dụ: ${v.example_vietnamese}`,
            options: shuffle([ans, ...wrongs]),
            expectedAnswer: ans,
            explanation: `${ans} = ${v.vietnamese_meaning}. Ví dụ: ${v.example_japanese}`,
          };
        });
        return { questions, timeLimitSeconds: 90 };
      }

      case 'daily_quest': {
        // Mix of Vocab + Kanji + Grammar + Audio
        const q1 = makeVocabMCQ(vocabPool[0], 0, false);
        const q2 = makeVocabMCQ(vocabPool[1], 1, true);
        const k = kanjiPool[0];
        const kAns = `${k.han_viet} — ${k.meaning_vi}`;
        const q3: ServerGameQuestion = {
          id: 'q-3',
          prompt: `[Kanji] Âm Hán Việt & nghĩa của 「${k.kanji}」 là gì?`,
          kanji: k.kanji,
          options: shuffle([kAns, ...pickWrong(kanjiPool, (x) => x.id === k.id, 3).map((w) => `${w.han_viet} — ${w.meaning_vi}`)]),
          expectedAnswer: kAns,
          explanation: `${k.kanji} — ${k.han_viet} (${k.meaning_vi}).`,
        };
        const g = grammarPool[0];
        let gEx: { prompt?: string; options?: string[]; correctIndex?: number } = {};
        try {
          gEx = JSON.parse(g.exercise_json);
        } catch {
          gEx = {};
        }
        const gOpts = gEx.options && gEx.options.length >= 2 ? gEx.options : [g.meaning_vi, 'Phủ định', 'Mệnh lệnh', 'Bị động'];
        const gAns = gOpts[gEx.correctIndex ?? 0] ?? gOpts[0];
        const q4: ServerGameQuestion = {
          id: 'q-4',
          prompt: `[Ngữ pháp] ${gEx.prompt || g.pattern}`,
          options: shuffle(gOpts),
          expectedAnswer: gAns,
          explanation: `${g.pattern}: ${g.meaning_vi}.`,
        };
        const vAudio = vocabPool[2];
        const aAns = `${vAudio.kanji} — ${vAudio.vietnamese_meaning}`;
        const q5: ServerGameQuestion = {
          id: 'q-5',
          vocabId: vAudio.id,
          prompt: '[Nghe hiểu] Nghe phát âm và chọn từ đúng:',
          audioText: vAudio.hiragana,
          options: shuffle([aAns, ...pickWrong(vocabPool, (x) => x.id === vAudio.id, 3).map((w) => `${w.kanji} — ${w.vietnamese_meaning}`)]),
          expectedAnswer: aAns,
          explanation: `${vAudio.hiragana} → ${vAudio.kanji} (${vAudio.vietnamese_meaning}).`,
        };
        const q6 = makeVocabMCQ(vocabPool[3], 5, false);
        return { questions: [q1, q2, q3, q4, q5, q6], timeLimitSeconds: 120 };
      }

      case 'flashcard_rush':
        return { questions: vocabPool.slice(0, 8).map((v, i) => makeVocabMCQ(v, i, false)), timeLimitSeconds: 45 };
      case 'speed_vocab':
        return { questions: vocabPool.slice(0, 8).map((v, i) => makeVocabMCQ(v, i, false)), timeLimitSeconds: 64 };
      case 'meaning_sprint':
        return { questions: vocabPool.slice(0, 10).map((v, i) => makeVocabMCQ(v, i, i % 2 === 1)), timeLimitSeconds: 90 };
      case 'survival_mode':
        return { questions: vocabPool.slice(0, 10).map((v, i) => makeVocabMCQ(v, i, i % 3 === 0)), timeLimitSeconds: 120 };
      case 'boss_battle':
        return {
          questions: vocabPool.slice(0, 8).map((v, i) => ({
            ...makeVocabMCQ(v, i, i % 2 === 1),
            doorNumber: i + 1,
          })),
          timeLimitSeconds: 120,
        };
      case 'vocab_battle':
      default:
        return { questions: vocabPool.slice(0, 6).map((v, i) => makeVocabMCQ(v, i, i % 2 === 1)), timeLimitSeconds: 75 };
    }
  }

  public static startGame(userId: string, gameIdOrCode: string, level: string = 'N5') {
    const game = this.getGameDetail(gameIdOrCode);
    const levelCode = ['N5', 'N4', 'N3', 'N2', 'N1'].includes(level.toUpperCase()) ? level.toUpperCase() : 'N5';
    const { questions, timeLimitSeconds } = this.generateQuestions(game, levelCode);
    const sessionId = crypto.randomUUID();

    db.run(
      `INSERT INTO game_sessions
        (id, user_id, game_id, level_code, status, questions_json, score, max_streak, accuracy, duration_seconds, xp_earned, coins_earned, started_at)
       VALUES (?, ?, ?, ?, 'in_progress', ?, 0, 0, 0, 0, 0, 0, datetime('now'))`,
      sessionId,
      userId,
      game.id,
      levelCode,
      JSON.stringify(questions)
    );

    // Strip expectedAnswer & explanation before returning to client!
    const clientQuestions = questions.map(({ expectedAnswer: _ea, explanation: _exp, ...rest }) => rest);
    return {
      sessionId,
      game,
      level: levelCode,
      questions: clientQuestions,
      timeLimitSeconds,
    };
  }

  public static submitAnswer(
    userId: string,
    gameIdOrCode: string,
    sessionId: string,
    questionId: string,
    answer: string
  ) {
    const game = this.getGameDetail(gameIdOrCode);
    const session = db.get<{
      id: string;
      user_id: string;
      game_id: string;
      status: string;
      questions_json: string;
    }>('SELECT id, user_id, game_id, status, questions_json FROM game_sessions WHERE id = ?', sessionId);

    if (!session || session.user_id !== userId || session.game_id !== game.id) {
      throw new AppError(404, 'Không tìm thấy phiên chơi hợp lệ.');
    }
    if (session.status !== 'in_progress') {
      throw new AppError(400, 'Phiên chơi này đã kết thúc.');
    }

    const questions = JSON.parse(session.questions_json) as ServerGameQuestion[];
    const question = questions.find((q) => q.id === questionId);
    if (!question) {
      throw new AppError(400, 'Câu hỏi không thuộc phiên chơi này.');
    }

    const already = db.get<{ id: string }>(
      'SELECT id FROM game_answers WHERE session_id = ? AND question_id = ?',
      sessionId,
      questionId
    );
    if (already) {
      throw new AppError(409, 'Câu hỏi này đã được trả lời trong phiên hiện tại.');
    }

    const norm = (s: string) => s.trim().replace(/\s+/g, '');
    const isCorrect = norm(String(answer || '')) === norm(question.expectedAnswer);

    db.run(
      `INSERT INTO game_answers (id, session_id, question_id, submitted_answer, is_correct)
       VALUES (?, ?, ?, ?, ?)`,
      crypto.randomUUID(),
      sessionId,
      questionId,
      String(answer || ''),
      isCorrect ? 1 : 0
    );

    // Recompute live score & combo streak from verified game_answers
    const allAns = db.all<{ is_correct: number }>(
      'SELECT is_correct FROM game_answers WHERE session_id = ? ORDER BY answered_at ASC, rowid ASC',
      sessionId
    );
    let currentStreak = 0;
    let currentScore = 0;
    for (const a of allAns) {
      if (a.is_correct === 1) {
        currentStreak += 1;
        currentScore += 100 + Math.min(50, (currentStreak - 1) * 15);
      } else {
        currentStreak = 0;
      }
    }

    return {
      isCorrect,
      correctAnswer: question.expectedAnswer,
      explanation: question.explanation,
      currentScore,
      currentStreak,
    };
  }

  /**
   * Server-computed game completion:
   * - Never trusts client score/XP/accuracy!
   * - Computes everything strictly from verified `game_answers`.
   * - Feeds wrong vocabulary IDs into `vocabulary_progress` (SRS 'relearning', due today).
   * - Does NOT auto-increment Daily Streak (per Spec 1.3 & 5.2).
   */
  public static completeGame(
    userId: string,
    gameIdOrCode: string,
    data: { sessionId: string; durationSeconds: number; idempotencyKey: string }
  ) {
    const game = this.getGameDetail(gameIdOrCode);
    const key = data.idempotencyKey?.trim() || `game_${data.sessionId}`;

    return db.transaction(() => {
      const session = db.get<{
        id: string;
        user_id: string;
        game_id: string;
        level_code: string;
        status: string;
        questions_json: string;
        score: number;
        max_streak: number;
        accuracy: number;
        xp_earned: number;
        coins_earned: number;
        mistakes_json: string;
        idempotency_key: string | null;
      }>('SELECT * FROM game_sessions WHERE id = ?', data.sessionId);

      if (!session || session.user_id !== userId || session.game_id !== game.id) {
        throw new AppError(404, 'Không tìm thấy phiên trò chơi hợp lệ.');
      }

      const questions = JSON.parse(session.questions_json) as ServerGameQuestion[];

      // Idempotency return if already completed
      if (session.status === 'completed' || session.idempotency_key === key) {
        const answers = db.all<{ is_correct: number }>(
          'SELECT is_correct FROM game_answers WHERE session_id = ?',
          session.id
        );
        const correctCount = answers.filter((a) => a.is_correct === 1).length;
        return {
          idempotent: true,
          score: session.score,
          accuracy: Math.round(session.accuracy),
          correctCount,
          totalQuestions: questions.length,
          maxStreak: session.max_streak,
          xpEarned: session.xp_earned,
          coinsEarned: session.coins_earned,
          mistakes: JSON.parse(session.mistakes_json || '[]'),
          rankLabel: session.accuracy >= 90 ? 'S' : session.accuracy >= 75 ? 'A' : session.accuracy >= 50 ? 'B' : 'C',
        };
      }

      const answers = db.all<{ question_id: string; is_correct: number }>(
        'SELECT question_id, is_correct FROM game_answers WHERE session_id = ? ORDER BY answered_at ASC, rowid ASC',
        session.id
      );

      let score = 0;
      let streak = 0;
      let maxStreak = 0;
      let correctCount = 0;
      const wrongQuestionIds = new Set<string>();

      for (const a of answers) {
        if (a.is_correct === 1) {
          correctCount += 1;
          streak += 1;
          if (streak > maxStreak) maxStreak = streak;
          score += 100 + Math.min(50, (streak - 1) * 15);
        } else {
          streak = 0;
          wrongQuestionIds.add(a.question_id);
        }
      }

      const totalQuestions = Math.max(1, questions.length);
      const accuracy = Math.round((correctCount / totalQuestions) * 100);
      const clampedDuration = Math.max(3, Math.min(1800, Math.round(data.durationSeconds || 30)));

      // Server-authoritative XP & Coin calculation proportional to verified accuracy
      const xpEarned = Math.max(5, Math.round((game.default_xp_reward * Math.max(20, accuracy)) / 100));
      const coinsEarned = Math.max(2, Math.round(xpEarned * 0.45));

      // Extract mistaken vocabulary items and feed directly into SRS queue!
      const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
      const { dateStr: today } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');

      const mistakes: Array<{ vocabId: string; kanji: string; hiragana: string; meaning: string }> = [];
      for (const q of questions) {
        if (q.vocabId && wrongQuestionIds.has(q.id)) {
          const v = db.get<{ id: string; kanji: string; hiragana: string; vietnamese_meaning: string }>(
            'SELECT id, kanji, hiragana, vietnamese_meaning FROM vocabulary_items WHERE id = ?',
            q.vocabId
          );
          if (v) {
            mistakes.push({
              vocabId: v.id,
              kanji: v.kanji,
              hiragana: v.hiragana,
              meaning: v.vietnamese_meaning,
            });
            // Upsert into vocabulary_progress as 'relearning' due today so SRS reviews missed words!
            const existingProg = db.get<{ id: string }>(
              'SELECT id FROM vocabulary_progress WHERE user_id = ? AND vocabulary_id = ?',
              userId,
              v.id
            );
            if (existingProg) {
              db.run(
                `UPDATE vocabulary_progress
                 SET status = 'relearning', due_date = ?, incorrect_count = incorrect_count + 1
                 WHERE id = ?`,
                today,
                existingProg.id
              );
            } else {
              db.run(
                `INSERT INTO vocabulary_progress
                  (id, user_id, vocabulary_id, interval_days, repetition, ease_factor, due_date, status, incorrect_count)
                 VALUES (?, ?, ?, 1, 0, 2.3, ?, 'relearning', 1)`,
                crypto.randomUUID(),
                userId,
                v.id,
                today
              );
            }
          }
        }
      }

      db.run(
        `UPDATE game_sessions
         SET status = 'completed',
             score = ?,
             max_streak = ?,
             accuracy = ?,
             duration_seconds = ?,
             xp_earned = ?,
             coins_earned = ?,
             mistakes_json = ?,
             idempotency_key = ?,
             played_at = datetime('now')
         WHERE id = ?`,
        score,
        maxStreak,
        accuracy,
        clampedDuration,
        xpEarned,
        coinsEarned,
        JSON.stringify(mistakes),
        key,
        session.id
      );

      const minutes = Math.max(1, Math.round(clampedDuration / 60));
      db.run(
        `UPDATE user_profiles
         SET xp = xp + ?,
             coins = coins + ?,
             learning_level = MAX(1, CAST((xp + ?) / 200 AS INTEGER) + 1),
             total_study_minutes = total_study_minutes + ?,
             updated_at = datetime('now')
         WHERE user_id = ?`,
        xpEarned,
        coinsEarned,
        xpEarned,
        minutes,
        userId
      );

      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'xp', 'game_session', ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        session.id,
        xpEarned,
        `Hoàn thành ${game.title} (${session.level_code} — ${accuracy}%)`
      );
      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'coins', 'game_session', ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        session.id,
        coinsEarned,
        `Thưởng Coin game ${game.title}`
      );
      db.run(
        `INSERT INTO study_sessions
          (id, user_id, activity_type, reference_id, title, level_code, score, xp_earned, coins_earned, duration_seconds, local_date, idempotency_key)
         VALUES (?, ?, 'game', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        game.id,
        `${game.title} (${session.level_code})`,
        session.level_code,
        accuracy,
        xpEarned,
        coinsEarned,
        clampedDuration,
        today,
        key
      );

      // Track game count & XP in daily log WITHOUT marking valid study day / WITHOUT incrementing Streak!
      StreakService.trackNonStreakDailyActivity(userId, { xp: xpEarned, games: 1, minutes });
      RewardService.syncUserAchievements(userId);

      const rankLabel = accuracy >= 90 ? 'S' : accuracy >= 75 ? 'A' : accuracy >= 50 ? 'B' : 'C';
      return {
        idempotent: false,
        score,
        accuracy,
        correctCount,
        totalQuestions,
        maxStreak,
        xpEarned,
        coinsEarned,
        mistakes,
        rankLabel,
      };
    });
  }

  public static getUserHistory(userId: string) {
    return db.all(
      `SELECT gs.id, gs.game_id, gd.title as game_title, gd.code as game_code, gs.level_code,
              gs.score, gs.max_streak, gs.accuracy, gs.duration_seconds, gs.xp_earned, gs.played_at
       FROM game_sessions gs
       JOIN game_definitions gd ON gd.id = gs.game_id
       WHERE gs.user_id = ? AND gs.status = 'completed'
       ORDER BY gs.played_at DESC LIMIT 40`,
      userId
    );
  }
}
