// src/lib/i18n.ts

export type Locale = "en" | "zh";

const LOCALE_STORAGE_KEY = "fleeting_locale";

type TranslationKeys = {
  // 通用
  app_name: string;
  app_desc: string;
  home: string;
  add: string;
  archive: string;
  // 状态
  status_unstarted: string;
  status_planning: string;
  status_executing: string;
  status_completed: string;
  // 主页
  total_losing: string;
  current_value: string;
  locked_value: string;
  evaporated: string;
  deadline: string;
  initial: string;
  empty_title: string;
  app_subtitle: string;
  // 新增弹窗
  add_title: string;
  idea_desc: string;
  idea_desc_placeholder: string;
  expected_revenue: string;
  deadline_days: string;
  submit_idea: string;
  // 限制警告
  limit_title: string;
  limit_body_1: string;
  limit_body_2: string;
  limit_button: string;
  // 归档页
  archive_title: string;
  archive_desc: string;
  realized: string;
  lost_in_transit: string;
  archive_empty: string;
  archive_empty_cta: string;
  back_to_board: string;
  clear_all: string;
  archived_at: string;
  final_value: string;
  retained: string;
  // 引导
  start_first_step: string;
  // 设置
  settings: string;
  language: string;
  theme: string;
  theme_dark: string;
  theme_light: string;
  companion_select: string;
  companion_cat: string;
  companion_dog: string;
  companion_plant: string;
  companion_number: string;
  archive_records: string;
  total_remaining: string;
  active_ideas: string;
  // 删除确认弹窗
  delete_confirm_title: string;
  delete_confirm_body: string;
  delete_confirm_cancel: string;
  delete_confirm_ok: string;
  // 编辑弹窗
  edit_title: string;
  edit_submit: string;
  companion_global: string;
  companion_global_desc: string;
  // 日期变更提醒
  edit_deadline_extend: string;
  edit_deadline_shorten: string;
  // 失败状态
  failed_title: string;
  failed_body: string;
  restart_idea: string;
  // 已归零删除确认
  delete_dead_title: string;
  delete_dead_body: string;
  // 归档弹窗
  archive_modal_title: string;
  archive_actual_revenue: string;
  archive_completion_date: string;
  archive_submit: string;
  // 归档成功/失败标签
  archive_success: string;
  archive_failed: string;
};

const translations: Record<Locale, TranslationKeys> = {
  en: {
    app_name: "Fleeting - Idea Cash Machine",
    app_desc: "Every delay is money burning",
    home: "Home",
    add: "Add",
    archive: "Archive",
    status_unstarted: "Unstarted",
    status_planning: "Planning",
    status_executing: "Executing",
    status_completed: "Completed",
    total_losing: "Total Value Losing",
    current_value: "Current Value",
    locked_value: "Locked Value",
    evaporated: "Evaporated",
    deadline: "Deadline",
    initial: "Initial",
    empty_title: "Got an idea? Prove it.",
    app_subtitle: "Idea capture & cash machine. Active ideas: {count}/{max}",
    add_title: "Capture New Idea",
    idea_desc: "Idea Description",
    idea_desc_placeholder: "e.g. Build an indie game...",
    expected_revenue: "Expected Revenue (USD)",
    deadline_days: "Deadline (days)",
    submit_idea: "Capture Idea",
    limit_title: "Focus! Less is More",
    limit_body_1: "Top performers don't juggle 6 fronts. You already have {max} ideas bleeding out.",
    limit_body_2: "Go execute them, or kill one first, then talk about changing the world.",
    limit_button: "Got it, back to work",
    archive_title: "Archived Ideas",
    archive_desc: "Realized ideas, {count} total",
    realized: "Realized",
    lost_in_transit: "Lost in Transit",
    archive_empty: "No archived ideas yet.\nGo cash in those ideas.",
    archive_empty_cta: "Back to Board",
    back_to_board: "Back to Board",
    clear_all: "Clear All",
    archived_at: "Archived at",
    final_value: "Final Value",
    retained: "Retained",
    start_first_step: "Take the First Step",
    settings: "Settings",
    language: "Language",
    theme: "Theme",
    theme_dark: "Dark",
    theme_light: "Light",
    companion_select: "Choose Companion",
    companion_cat: "Cat",
    companion_dog: "Dog",
    companion_plant: "Plant",
    companion_number: "Number",
    archive_records: "Archive Records",
    total_remaining: "Remaining",
    active_ideas: "ideas",
    delete_confirm_title: "Wait — Don't Give Up!",
    delete_confirm_body: "Every great achievement started as a 'crazy idea'. Quitting is easy, but winners are the ones who stayed. Are you sure?",
    delete_confirm_cancel: "Give It Another Chance",
    delete_confirm_ok: "Abandon This Idea",
    edit_title: "Edit Idea",
    edit_submit: "Save Changes",
    companion_global: "Follow Global",
    companion_global_desc: "Applied to all ideas without individual companion",
    edit_deadline_extend: "Extending the deadline again? Every time you push it back, you're telling yourself this idea doesn't matter. Deadlines exist to make you move. The money isn't waiting for you — it's leaving.",
    edit_deadline_shorten: "Tightening the deadline? Bold. Just make sure you can deliver — the value evaporates faster now, and your companion feels the heat.",
    failed_title: "Value Evaporated",
    failed_body: "This idea ran out of time. The value is gone — but the lesson stays. Restart it if you still believe.",
    restart_idea: "Restart",
    delete_dead_title: "Remove the Remains",
    delete_dead_body: "This one already burned to zero. Nothing left to save — but the lesson is yours to keep. Remove it?",
    archive_modal_title: "Confirm Archive",
    archive_actual_revenue: "Actual Revenue",
    archive_completion_date: "Completion Date",
    archive_submit: "Confirm Archive",
    archive_success: "Success",
    archive_failed: "Failed",
  },
  zh: {
    app_name: "Fleeting - 点子折现机",
    app_desc: "你的每个拖延，都在让财富流失",
    home: "首页",
    add: "新增",
    archive: "归档",
    status_unstarted: "未启动",
    status_planning: "规划中",
    status_executing: "执行中",
    status_completed: "已完成",
    total_losing: "正在流失的总价值",
    current_value: "当前残值",
    locked_value: "锁定价值",
    evaporated: "已蒸发",
    deadline: "截止",
    initial: "初始",
    empty_title: "你有想法吗？证明它。",
    app_subtitle: "灵感捕获与折现机. 当前运行中想法: {count}/{max}",
    add_title: "录入新灵感",
    idea_desc: "点子描述",
    idea_desc_placeholder: "例如：开发一款独立游戏...",
    expected_revenue: "预计收益 (USD)",
    deadline_days: "限期 (天)",
    submit_idea: "录入灵感",
    limit_title: "专注！贪多嚼不烂",
    limit_body_1: "顶级执行者不会同时开6条战线。你已经有 {max} 个想法在流血了。",
    limit_body_2: "先去实现它们，或者杀掉其中一个，再谈改变世界。",
    limit_button: "我知道了，滚去干活",
    archive_title: "归档记录",
    archive_desc: "已兑现的灵感，共 {count} 个",
    realized: "落袋为安",
    lost_in_transit: "途中蒸发",
    archive_empty: "还没有归档的灵感。\n去把那些点子兑现吧。",
    archive_empty_cta: "返回主看板",
    back_to_board: "返回主看板",
    clear_all: "清空全部",
    archived_at: "归档于",
    final_value: "最终价值",
    retained: "保留",
    start_first_step: "开启第一步",
    settings: "设置",
    language: "语言",
    theme: "主题",
    theme_dark: "深色",
    theme_light: "明亮",
    companion_select: "选择伴侣",
    companion_cat: "猫",
    companion_dog: "狗",
    companion_plant: "植物",
    companion_number: "数字",
    archive_records: "归档记录",
    total_remaining: "剩余",
    active_ideas: "想法",
    delete_confirm_title: "等等 — 别轻易放弃！",
    delete_confirm_body: "每一个改变世界的项目，都始于一个看似不靠谱的想法。放弃很容易，但坚持才是你区别于平庸的武器。确定不再给它一次机会？",
    delete_confirm_cancel: "再给它一次机会",
    delete_confirm_ok: "放弃这个想法",
    edit_title: "编辑想法",
    edit_submit: "保存修改",
    companion_global: "跟随全局",
    companion_global_desc: "应用到所有未单独设置伴侣类型的想法",
    edit_deadline_extend: "又要延期？每一次推迟截止日，你都在暗示自己这个想法不重要。截止日存在的意义就是逼你行动。财富不会等你，它正在蒸发。",
    edit_deadline_shorten: "缩短了期限？有魄力。但请确保你能兑现承诺——价值蒸发速度加快了，你的伴侣也在替你紧张。",
    failed_title: "价值已蒸发",
    failed_body: "这个想法没撑住。价值归零了——但教训还在。如果你仍然相信它，就重启再来。",
    restart_idea: "重启",
    delete_dead_title: "清理残骸",
    delete_dead_body: "这个想法已经烧成灰了。没什么可拯救的了——但教训是你的。确定要清理掉吗？",
    archive_modal_title: "确认归档",
    archive_actual_revenue: "实际收益",
    archive_completion_date: "完成日期",
    archive_submit: "确认归档",
    archive_success: "成功",
    archive_failed: "失败",
  },
};

/**
 * SSR 安全的默认语言
 */
export const DEFAULT_LOCALE: Locale = "en";

/**
 * 从浏览器环境自动检测语言偏好
 */
export function detectLocale(): Locale {
  if (typeof navigator === "undefined") return DEFAULT_LOCALE;
  const lang = navigator.language.toLowerCase();
  return lang.startsWith("zh") ? "zh" : "en";
}

/**
 * 从 localStorage 读取用户保存的语言偏好
 */
export function getStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
  if (stored === "en" || stored === "zh") return stored;
  return null;
}

/**
 * 保存语言偏好到 localStorage
 */
export function setStoredLocale(locale: Locale): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(LOCALE_STORAGE_KEY, locale);
}

/**
 * 初始化语言：localStorage > navigator.language > 默认 en
 */
export function initLocale(): Locale {
  return getStoredLocale() ?? detectLocale();
}

/**
 * 获取翻译函数
 * 支持插值：t("app_subtitle", { count: 3, max: 5 })
 */
export function getTranslations(locale: Locale) {
  const dict = translations[locale];
  return function t(
    key: keyof TranslationKeys,
    params?: Record<string, string | number>
  ): string {
    let text = dict[key];
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        text = text.replace(`{${k}}`, String(v));
      });
    }
    return text;
  };
}
