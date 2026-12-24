import { useState, useEffect, useRef, useCallback } from "react";
import { useWorkshopField, resetWorkshop } from "./useWorkshopField";
import ADVANCED_GUIDES from "./advancedGuides";

// ═══ DESIGN TOKENS (matches Final.jsx) ═══
const CRIMSON = "#C0392B";
const DARK = "#1D2B3A";
const CARD_BG = "#FFFFFF";
const MUTED = "#6B7A8D";
const LIGHT_BORDER = "#E8E6E1";
const GREEN = "#3DA87A";
const AMBER = "#D4A843";
const BLUE = "#2E86C1";
const PURPLE = "#8E44AD";
const FONT = "'Noto Sans TC', 'Outfit', sans-serif";

// ═══ BILINGUAL TEXT ═══
const TX = {
  zh: {
    initTitle: "載入 R 統計引擎",
    initEngine: "正在下載 WebR 引擎...",
    initPackage: "正在安裝 metafor 套件...",
    initReady: "R 引擎已就緒",
    initFailed: "R 引擎載入失敗",
    initRetry: "重試",
    runBtn: "▶ 執行統合分析",
    running: "正在執行 R 程式碼...",
    forestTitle: "森林圖 (Forest Plot)",
    funnelTitle: "漏斗圖 (Funnel Plot)",
    outputTitle: "R 輸出結果",
    codeTitle: "R 程式碼",
    showCode: "顯示程式碼",
    hideCode: "隱藏程式碼",
    downloadForest: "下載森林圖",
    downloadFunnel: "下載漏斗圖",
    forestGuideBtn: "📖 如何解讀森林圖？",
    forestGuide: "◆ 每條橫線 = 一篇研究的效果量與 95% 信賴區間\n◆ 橫線越短 = 精確度越高（通常樣本越大）\n◆ 方塊大小 = 該研究的權重（越大 = 權重越高）\n◆ 底部菱形 = 合併效果量（菱形寬度 = 信賴區間）\n◆ 垂直虛線 = 無效線（OR=1 或 MD=0）\n◆ 若菱形未跨越無效線 → 合併效果達統計顯著",
    funnelGuideBtn: "📖 如何解讀漏斗圖？",
    funnelGuide: "◆ 每個點 = 一篇研究\n◆ X 軸 = 效果量，Y 軸 = 標準誤（越上方 = 精確度越高）\n◆ 理想狀態：點應對稱分布在合併效果線兩側，形成倒漏斗形\n◆ 若一側明顯缺少研究 → 可能存在發表偏差\n◆ 底部離散的點 = 小型研究（精確度低，變異大屬正常）\n◆ 研究數少於 10 篇時，漏斗圖的判讀力有限",
    errorTitle: "執行錯誤",
    errorHint: "如遇到問題，可使用「線上計算器」或「R 程式碼」分頁。",
    desktopNote: "建議使用桌面瀏覽器以獲得最佳體驗",
    stepEngine: "R 引擎",
    stepPackage: "安裝套件",
    stepReady: "就緒",

    // Layer 2: Advanced Analysis
    advTitle: "進階分析",
    advSubtitle: "根據基本分析結果，選擇進一步的統計檢測。每種分析都有「何時使用」的說明。",
    advRun: "▶ 執行進階分析",
    advRunning: "正在執行進階分析...",
    advOutputTitle: "進階分析 R 輸出",
    advPlotTitle: "進階分析圖表",
    advDownloadPlot: "下載圖表",
    advSelectType: "選擇分析類型",
    advSelectMod: "選擇調節變項",
    advNoMod: "請在規劃篇新增調節變項以啟用此分析",
    advHistory: "已執行的分析",
    advRunAnother: "執行另一項分析",
    advShowCode: "顯示 R 程式碼",
    advHideCode: "隱藏 R 程式碼",
    advLearnFirst: "📚 先了解這個分析",

    // Analysis type names
    leaveOneOut: "逐一排除敏感性分析",
    leaveOneOutDesc: "逐一排除每篇研究，觀察整體結果的穩定性。",
    trimFill: "Trim-and-Fill 法",
    trimFillDesc: "估計並校正可能的發表偏差。",
    eggers: "Egger's 迴歸檢定",
    eggersDesc: "以統計方法檢測漏斗圖不對稱（發表偏差指標）。",
    influence: "影響力診斷",
    influenceDesc: "辨識對整體結果有不成比例影響的研究。",
    subgroup: "次族群分析",
    subgroupDesc: "依調節變項分組，比較各組效果差異。",
    metareg: "統合迴歸分析",
    metaregDesc: "檢驗調節變項是否能解釋研究間異質性。",

    // Output Reading Guide (side-by-side)
    outputGuideBtn: "📖 看不懂？點此查看解讀指南",
    outputGuideHide: "收起解讀指南",
    guideTip: "💡 p 值 = 效果是否顯著 ｜ I² = 各研究是否一致 ｜ tau² = 差異有多大。三者搭配解讀。",
  },
  en: {
    initTitle: "Loading R Statistical Engine",
    initEngine: "Downloading WebR engine...",
    initPackage: "Installing metafor package...",
    initReady: "R engine ready",
    initFailed: "R engine failed to load",
    initRetry: "Retry",
    runBtn: "▶ Run Meta-Analysis",
    running: "Executing R code...",
    forestTitle: "Forest Plot",
    funnelTitle: "Funnel Plot",
    outputTitle: "R Output",
    codeTitle: "R Code",
    showCode: "Show Code",
    hideCode: "Hide Code",
    downloadForest: "Download Forest Plot",
    downloadFunnel: "Download Funnel Plot",
    forestGuideBtn: "📖 How to read the forest plot?",
    forestGuide: "◆ Each horizontal line = one study's effect size and 95% CI\n◆ Shorter line = more precise (usually larger sample)\n◆ Square size = study weight (bigger = more weight)\n◆ Diamond at bottom = pooled effect (width = CI)\n◆ Vertical dashed line = line of no effect (OR=1 or MD=0)\n◆ If diamond doesn't cross the no-effect line → pooled effect is statistically significant",
    funnelGuideBtn: "📖 How to read the funnel plot?",
    funnelGuide: "◆ Each dot = one study\n◆ X-axis = effect size, Y-axis = standard error (higher = more precise)\n◆ Ideally: dots should be symmetrically distributed around the pooled effect line, forming an inverted funnel\n◆ If one side has noticeably fewer studies → possible publication bias\n◆ Dots at the bottom = smaller studies (less precise, more scatter is normal)\n◆ With fewer than 10 studies, funnel plot interpretation has limited power",
    errorTitle: "Execution Error",
    errorHint: "If you encounter issues, try the Online Calculator or R Code tabs.",
    desktopNote: "Desktop browser recommended for best experience",
    stepEngine: "R Engine",
    stepPackage: "Packages",
    stepReady: "Ready",

    // Layer 2: Advanced Analysis
    advTitle: "Advanced Analysis",
    advSubtitle: "Based on your basic results, select further statistical tests. Each one explains when to use it.",
    advRun: "▶ Run Advanced Analysis",
    advRunning: "Running advanced analysis...",
    advOutputTitle: "Advanced Analysis R Output",
    advPlotTitle: "Advanced Analysis Plot",
    advDownloadPlot: "Download Plot",
    advSelectType: "Select analysis type",
    advSelectMod: "Select moderator variable",
    advNoMod: "Add moderator columns in the Planning workshop to enable this analysis",
    advHistory: "Completed Analyses",
    advRunAnother: "Run Another Analysis",
    advShowCode: "Show R Code",
    advHideCode: "Hide R Code",
    advLearnFirst: "📚 Learn About This Analysis",

    // Analysis type names
    leaveOneOut: "Leave-One-Out Sensitivity",
    leaveOneOutDesc: "Remove each study one at a time to check result stability.",
    trimFill: "Trim-and-Fill",
    trimFillDesc: "Estimate and adjust for potential publication bias.",
    eggers: "Egger's Regression Test",
    eggersDesc: "Statistically test for funnel plot asymmetry (publication bias indicator).",
    influence: "Influence Diagnostics",
    influenceDesc: "Identify studies with disproportionate influence on overall results.",
    subgroup: "Subgroup Analysis",
    subgroupDesc: "Compare effect sizes across subgroups defined by a moderator variable.",
    metareg: "Meta-Regression",
    metaregDesc: "Test whether a moderator variable explains between-study heterogeneity.",

    // Output Reading Guide (side-by-side)
    outputGuideBtn: "📖 Not sure what this means? Open the reading guide",
    outputGuideHide: "Hide reading guide",
    guideTip: "💡 p-value = is the effect significant? ｜ I² = are studies consistent? ｜ tau² = how large is the variation? Read all three together.",
  },
};

// ═══ LOADING STATES ═══
const STATUS = {
  IDLE: "idle",
  LOADING_ENGINE: "loading_engine",
  LOADING_PACKAGES: "loading_packages",
  READY: "ready",
  RUNNING: "running",
  DONE: "done",
  ERROR: "error",
};

// ═══ ANALYSIS TYPES ═══
const ANALYSIS_TYPES = [
  { key: "leaveOneOut", icon: "🔍", needsMod: false },
  { key: "trimFill", icon: "📐", needsMod: false },
  { key: "eggers", icon: "📏", needsMod: false },
  { key: "influence", icon: "⚖️", needsMod: false },
  { key: "subgroup", icon: "📊", needsMod: true },
  { key: "metareg", icon: "📈", needsMod: true },
];

// ═══ LAYER 2: STATIC R TEMPLATE BLOCKS ═══
// Pre-tested R templates.
// JS validates analysis type against whitelist, slots moderator name if needed.

function buildAdvancedRCode(analysisType, moderator, model, studies) {
  const method = model === "fixed" ? 'method="FE"' : 'method="REML"';

  switch (analysisType) {
    case "leaveOneOut":
      return `# ── Leave-One-Out Sensitivity Analysis ──
l1o <- leave1out(res)
l1o_df <- as.data.frame(l1o)
cat("══════════════════════════════════════\\n")
cat("  Leave-One-Out Sensitivity Analysis\\n")
cat("══════════════════════════════════════\\n\\n")
for (i in 1:nrow(l1o_df)) {
  cat(rownames(l1o_df)[i], "\\n")
  cat("  Effect:", round(l1o_df$estimate[i], 4),
      "  95% CI:", round(l1o_df$ci.lb[i], 4), "to", round(l1o_df$ci.ub[i], 4),
      "  p:", formatC(l1o_df$pval[i], format="g", digits=4), "\\n")
}
cat("\\n── Summary ──\\n")
cat("Original effect:", round(coef(res), 4), "\\n")
range_est <- range(l1o_df$estimate)
cat("Range after removal:", round(range_est[1], 4), "to", round(range_est[2], 4), "\\n")
cat("Max change:", round(max(abs(l1o_df$estimate - coef(res))), 4), "\\n")`;

    case "trimFill":
      return `# ── Trim-and-Fill Analysis ──
tf <- trimfill(res)
cat("══════════════════════════════════════\\n")
cat("  Trim-and-Fill Analysis\\n")
cat("══════════════════════════════════════\\n\\n")
cat("Estimated missing studies:", tf$k0, "(", tf$side, "side )\\n\\n")
cat("── Adjusted Results ──\\n")
cat("Effect:", round(coef(tf), 4), "\\n")
cat("95% CI:", round(tf$ci.lb, 4), "to", round(tf$ci.ub, 4), "\\n")
cat("p-value:", formatC(tf$pval, format="g", digits=4), "\\n\\n")
cat("── Comparison ──\\n")
cat("Original effect:", round(coef(res), 4), "\\n")
cat("Adjusted effect:", round(coef(tf), 4), "\\n")
cat("Change:", round(abs(coef(tf) - coef(res)), 4), "\\n")
funnel(tf, main = "Funnel Plot (Trim-and-Fill)")`;

    case "eggers":
      return `# ── Egger's Regression Test ──
reg_test <- regtest(res)
cat("══════════════════════════════════════\\n")
cat("  Egger's Regression Test\\n")
cat("══════════════════════════════════════\\n\\n")
cat("Tests for funnel plot asymmetry\\n")
cat("(asymmetry suggests possible publication bias)\\n\\n")
cat("z-value:", round(reg_test$zval, 4), "\\n")
cat("p-value:", formatC(reg_test$pval, format="g", digits=4), "\\n\\n")
if (reg_test$pval < 0.05) cat("Result: Significant asymmetry detected (p < 0.05)\\n") else cat("Result: No significant asymmetry (p >= 0.05)\\n")
if (res$k < 10) cat("Note: Test has low power with fewer than 10 studies (k =", res$k, ")\\n")`;

    case "influence":
          return `# ── Influence Diagnostics ──
inf <- influence(res)
inf_df <- as.data.frame(inf$inf)
k <- nrow(inf_df)
cat("══════════════════════════════════════\\n")
cat("  Influence Diagnostics\\n")
cat("══════════════════════════════════════\\n\\n")
for (i in 1:k) {
  cat(res$slab[i], "\\n")
  cat("  Cook's D:", round(inf_df$cook.d[i], 4),
      "  DFFITS:", round(inf_df$dffits[i], 4),
      "  hat:", round(inf_df$hat[i], 4), "\\n")
}
cat("\\n── Potential Outliers ──\\n")
cd_threshold <- 4 / k
dffits_threshold <- 3 * sqrt(1 / (k - 1))
cd_flag <- which(inf_df$cook.d > cd_threshold)
df_flag <- which(abs(inf_df$dffits) > dffits_threshold)
rs_flag <- which(abs(inf_df$rstudent) > 2)
all_flag <- sort(unique(c(cd_flag, df_flag, rs_flag)))
if (length(all_flag) > 0) {
  cat("Flagged studies:\\n")
  for (j in all_flag) {
    reasons <- c()
    if (j %in% cd_flag) reasons <- c(reasons, paste0("Cook's D = ", round(inf_df$cook.d[j], 4), " > ", round(cd_threshold, 4)))
    if (j %in% df_flag) reasons <- c(reasons, paste0("|DFFITS| = ", round(abs(inf_df$dffits[j]), 4), " > ", round(dffits_threshold, 4)))
    if (j %in% rs_flag) reasons <- c(reasons, paste0("|rstudent| = ", round(abs(inf_df$rstudent[j]), 4), " > 2"))
    cat("  ", res$slab[j], ":", paste(reasons, collapse="; "), "\\n")
  }
} else {
  cat("No studies with unusually high influence\\n")
}
plot(inf)`;

    case "subgroup": {
      if (!moderator) return null;
      const safemod = moderator.replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase();
      const vals = [...new Set(studies.map(s => s.moderators?.[moderator]).filter(v => v != null && v !== ""))];
      if (vals.length === 0) return null;

      let code = `# ── Subgroup Analysis by "${moderator}" ──\n`;
      code += `cat("══════════════════════════════════════\\n")\n`;
      code += `cat("  Subgroup Analysis: ${moderator}\\n")\n`;
      code += `cat("══════════════════════════════════════\\n\\n")\n`;
      vals.forEach((val) => {
        const valStr = String(val);
        const safeVal = valStr.replace(/"/g, '\\"');
        const safeVarName = valStr.replace(/[^a-zA-Z0-9]/g, "_");
        code += `\nres_sub_${safeVarName} <- tryCatch(\n`;
        code += `  rma(yi, vi, data = dat, subset = (${safemod} == "${safeVal}"), ${method}, slab = dat$study),\n`;
        code += `  error = function(e) NULL)\n`;
        code += `cat("── ${moderator} = ${safeVal} ──\\n")\n`;
        code += `if (!is.null(res_sub_${safeVarName})) {\n`;
        code += `  cat("Studies:", res_sub_${safeVarName}$k, "\\n")\n`;
        code += `  cat("Effect:", round(coef(res_sub_${safeVarName}), 4), "\\n")\n`;
        code += `  cat("95% CI:", round(res_sub_${safeVarName}$ci.lb, 4), "to", round(res_sub_${safeVarName}$ci.ub, 4), "\\n")\n`;
        code += `  cat("p-value:", formatC(res_sub_${safeVarName}$pval, format="g", digits=4), "\\n")\n`;
        code += `  cat("I²:", round(res_sub_${safeVarName}$I2, 1), "%\\n\\n")\n`;
        code += `} else { cat("(too few studies to analyze)\\n\\n") }\n`;
      });
      code += `\ncat("── Between-Group Test ──\\n")\n`;
      code += `res_mod <- rma(yi, vi, mods = ~ factor(${safemod}), data = dat, ${method})\n`;
      code += `cat("QM:", round(res_mod$QM, 4), "  df:", res_mod$m, "  p:", formatC(res_mod$QMp, format="g", digits=4), "\\n")\n`;
      code += `if (res_mod$QMp < 0.05) cat("Result: Significant difference between subgroups\\n") else cat("Result: No significant difference between subgroups\\n")\n`;
      return code;
    }

    case "metareg": {
      if (!moderator) return null;
      const safemod = moderator.replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase();
      return `# ── Meta-Regression: ${moderator} ──
res_reg <- rma(yi, vi, mods = ~ ${safemod}, data = dat, ${method})
cat("══════════════════════════════════════\\n")
cat("  Meta-Regression: ${moderator}\\n")
cat("══════════════════════════════════════\\n\\n")
cat("── Coefficients ──\\n")
ct <- coef(summary(res_reg))
for (i in 1:nrow(ct)) {
  cat(rownames(ct)[i], "\\n")
  cat("  Estimate:", round(ct[i, "estimate"], 4),
      "  SE:", round(ct[i, "se"], 4),
      "  p:", formatC(ct[i, "pval"], format="g", digits=4), "\\n")
}
cat("\\n── Model Fit ──\\n")
cat("QM (test of moderator):", round(res_reg$QM, 4), "  p:", formatC(res_reg$QMp, format="g", digits=4), "\\n")
r2_val <- ifelse(is.null(res_reg$R2), NA, res_reg$R2)
cat("R²:", ifelse(is.na(r2_val), "N/A", paste0(round(r2_val, 1), "%")), "of heterogeneity explained\\n")
cat("Residual I²:", round(res_reg$I2, 1), "%\\n")
if (res_reg$QMp < 0.05) cat("\\nResult: ${moderator} significantly predicts effect size\\n") else cat("\\nResult: ${moderator} does not significantly predict effect size\\n")`;
    }

    default:
      return null;
  }
}

// ═══ R OUTPUT PARSER ═══
function parseROutput(rOutput, effectType, model, lang) {
  const zh = lang === "zh";
  const isLog = ["OR", "RR"].includes(effectType);
  const rows = [];

  // 1. Model line: "Model: Random-Effects | Studies: 8"
  const modelMatch = rOutput.match(/Model:\s*([\w-]+)\s*\|\s*Studies:\s*(\d+)/);
  if (modelMatch) {
    const mType = modelMatch[1];
    const k = modelMatch[2];
    const isRandom = /Random/i.test(mType);
    rows.push({
      raw: `Model: ${mType} | Studies: ${k}`,
      plain: zh
        ? `使用${isRandom ? "隨機效果" : "固定效果"}模型，包含 ${k} 篇研究`
        : `${isRandom ? "Random-effects" : "Fixed-effect"} model with ${k} studies`,
      color: "#8E44AD",
    });
  }

  // 2. Pooled effect: "OR: 0.8301"
  const measure = effectType || "OR";
  const pooledMatch = rOutput.match(new RegExp(`${measure}:\\s*([\\d.e+-]+)`));
  const ciMatch = rOutput.match(/95%\s*CI:\s*([\d.e+-]+)\s*to\s*([\d.e+-]+)/);
  const pMatch = rOutput.match(/p-value:\s*([\d.e<+-]+\S*)/);

  if (pooledMatch) {
    const val = parseFloat(pooledMatch[1]);
    const ciLb = ciMatch ? parseFloat(ciMatch[1]) : null;
    const ciUb = ciMatch ? parseFloat(ciMatch[2]) : null;
    const nullVal = isLog ? 1 : 0;

    // Effect meaning
    let meaning;
    if (zh) {
      if (measure === "OR") meaning = val < 1 ? `介入組勝算較低（OR = ${val.toFixed(2)}，降低 ${((1 - val) * 100).toFixed(0)}%）` : `介入組勝算較高（OR = ${val.toFixed(2)}）`;
      else if (measure === "RR") meaning = val < 1 ? `介入組風險較低（RR = ${val.toFixed(2)}，降低 ${((1 - val) * 100).toFixed(0)}%）` : `介入組風險較高（RR = ${val.toFixed(2)}）`;
      else if (measure === "RD") meaning = `兩組風險絕對差 = ${val.toFixed(4)}`;
      else if (measure === "MD") meaning = `兩組平均值差 = ${val.toFixed(2)}`;
      else if (measure === "SMD") meaning = `標準化均值差 = ${val.toFixed(2)}`;
      else meaning = `${measure} = ${val.toFixed(4)}`;
    } else {
      if (measure === "OR") meaning = val < 1 ? `Intervention has lower odds (OR = ${val.toFixed(2)}, ${((1 - val) * 100).toFixed(0)}% reduction)` : `Intervention has higher odds (OR = ${val.toFixed(2)})`;
      else if (measure === "RR") meaning = val < 1 ? `Intervention has lower risk (RR = ${val.toFixed(2)}, ${((1 - val) * 100).toFixed(0)}% reduction)` : `Intervention has higher risk (RR = ${val.toFixed(2)})`;
      else if (measure === "RD") meaning = `Absolute risk difference = ${val.toFixed(4)}`;
      else if (measure === "MD") meaning = `Mean difference = ${val.toFixed(2)}`;
      else if (measure === "SMD") meaning = `Standardized mean diff = ${val.toFixed(2)}`;
      else meaning = `${measure} = ${val.toFixed(4)}`;
    }

    // CI interpretation
    let ciNote = "";
    if (ciLb !== null && ciUb !== null) {
      const includes = isLog ? (ciLb <= 1 && ciUb >= 1) : (ciLb <= 0 && ciUb >= 0);
      ciNote = includes
        ? (zh ? `95% CI 包含 ${nullVal} → 可能不顯著` : `95% CI includes ${nullVal} → may not be significant`)
        : (zh ? `95% CI 不包含 ${nullVal} → 統計顯著` : `95% CI excludes ${nullVal} → significant`);
    }

    rows.push({
      raw: `${measure}: ${val.toFixed(4)} (${ciLb?.toFixed(4)} – ${ciUb?.toFixed(4)})`,
      plain: `${meaning}\n${ciNote}`,
      color: "#C0392B",
    });
  }

  // 3. p-value: "p-value: 4.15e-11"
  if (pMatch) {
    const pRaw = pMatch[1];
    const pVal = parseFloat(pRaw);
    const pDisplay = pVal < 0.001 ? "< 0.001" : pVal.toFixed(4);
    rows.push({
      raw: `p-value: ${pRaw}`,
      plain: pVal < 0.001
        ? (zh ? `p ${pDisplay} → 非常顯著（強證據）` : `p ${pDisplay} → highly significant (strong evidence)`)
        : pVal < 0.05
          ? (zh ? `p = ${pDisplay} → 達顯著水準` : `p = ${pDisplay} → statistically significant`)
          : (zh ? `p = ${pDisplay} → 未達顯著` : `p = ${pDisplay} → not significant`),
      color: "#2E86C1",
    });
  }

  // 4. I²: "I²: 0 %  (none)"
  const i2Match = rOutput.match(/I²:\s*([\d.]+)\s*%/);
  if (i2Match) {
    const i2 = parseFloat(i2Match[1]);
    let level;
    if (zh) level = i2 === 0 ? "未偵測到異質性（研究少時可能只是偵測不到）" : i2 <= 25 ? "低度異質性" : i2 <= 50 ? "中度異質性" : "高度異質性，建議探索原因";
    else level = i2 === 0 ? "none detected (with few studies it can be missed)" : i2 <= 25 ? "Low heterogeneity" : i2 <= 50 ? "Moderate heterogeneity" : "High heterogeneity — investigate";
    rows.push({ raw: `I² = ${i2}%`, plain: `${zh ? "異質性" : "Heterogeneity"} ${i2}% → ${level}`, color: "#D4A843" });
  }

  // 5. tau²: "tau²: 0"
  const tau2Match = rOutput.match(/tau²:\s*([\d.e+-]+)/);
  if (tau2Match) {
    const tau2 = parseFloat(tau2Match[1]);
    rows.push({
      raw: `tau² = ${tau2}`,
      plain: tau2 === 0
        ? (zh ? "研究間無額外差異" : "No between-study variance")
        : (zh ? `研究間變異 = ${tau2}` : `Between-study variance = ${tau2}`),
      color: "#8E44AD",
    });
  }

  // 6. Q test: "Q = 4.51 (df = 7, p = 0.72)"
  const qMatch = rOutput.match(/Q\s*=\s*([\d.]+)\s*\(df\s*=\s*(\d+)\s*,\s*p\s*=\s*([\d.]+)\)/);
  if (qMatch) {
    const qp = parseFloat(qMatch[3]);
    rows.push({
      raw: `Q = ${qMatch[1]} (df = ${qMatch[2]}, p = ${qp})`,
      plain: qp < 0.05
        ? (zh ? `Q 檢定 p = ${qp} → 顯著，各研究的差異超出隨機誤差` : `Q test p = ${qp} → significant, studies differ by more than chance`)
        : (zh ? `Q 檢定 p = ${qp} → 不顯著，未偵測到異質性，但不代表各研究一致（研究少時檢定力低）` : `Q test p = ${qp} → non-significant: no heterogeneity detected, which does not prove the studies agree (low power with few studies)`),
      color: "#3DA87A",
    });
  }

  return rows;
}

// ═══ SIDE-BY-SIDE READING GUIDE ═══
function SideBySideGuide({ rows, tip, lang }) {
  if (!rows || rows.length === 0) return null;
  return (
    <div style={{
      marginTop: 12, borderRadius: 14, overflow: "hidden",
      border: `1px solid ${BLUE}25`,
    }}>
      {/* Header row */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0,
        background: `${BLUE}10`, borderBottom: `1px solid ${BLUE}20`,
      }}>
        <div style={{ padding: "8px 14px", fontSize: 13, fontWeight: 700, color: DARK, fontFamily: FONT }}>
          R Output
        </div>
        <div style={{ padding: "8px 14px", fontSize: 13, fontWeight: 700, color: DARK, fontFamily: FONT, borderLeft: `1px solid ${BLUE}20` }}>
          {lang === "zh" ? "白話翻譯" : "Plain-language translation"}
        </div>
      </div>

      {/* Data rows */}
      {rows.map((row, i) => (
        <div key={i} style={{
          display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0,
          borderBottom: i < rows.length - 1 ? `1px solid ${LIGHT_BORDER}` : "none",
        }}>
          <div className="r-output-cell" style={{
            padding: "10px 14px", fontSize: 13, lineHeight: 1.6,
            fontFamily: "'Courier New', Courier, monospace",
            background: "#1E1E2E", color: "#CDD6F4",
            borderLeft: `3px solid ${row.color}`,
            whiteSpace: "pre-wrap", wordBreak: "break-word",
          }}>
            {row.raw}
          </div>
          <div style={{
            padding: "10px 14px", fontSize: 14, lineHeight: 1.6,
            color: DARK, background: CARD_BG,
            borderLeft: `1px solid ${LIGHT_BORDER}`,
            whiteSpace: "pre-wrap",
          }}>
            {row.plain}
          </div>
        </div>
      ))}

      {/* Tip footer */}
      {tip && (
        <div style={{
          padding: "8px 14px", fontSize: 13, color: MUTED,
          background: `${AMBER}08`, borderTop: `1px solid ${LIGHT_BORDER}`,
          lineHeight: 1.6,
        }}>
          {tip}
        </div>
      )}
    </div>
  );
}

function OutputReadingGuide({ rOutput, lang, effectType, model }) {
  const tx = (lang === "zh" ? TX.zh : TX.en);
  const rows = parseROutput(rOutput, effectType, model, lang);
  return <SideBySideGuide rows={rows} tip={tx.guideTip} lang={lang} />;
}

// ═══ ADVANCED OUTPUT PARSER ═══
function parseAdvancedOutput(advOutput, analysisType, lang, effectType) {
  const zh = lang === "zh";
  const isLog = ["OR", "RR"].includes(effectType);
  // metafor works on the log scale for OR/RR; show readers the OR/RR itself.
  const es = (v) => (isLog ? `${effectType} ${Math.exp(parseFloat(v)).toFixed(2)}` : v);
  const rows = [];
  if (isLog && ["leaveOneOut", "trimFill", "subgroup"].includes(analysisType)) {
    rows.push({
      raw: `log(${effectType})`,
      plain: zh
        ? `左欄是 R 計算用的對數值，右欄已換算回 ${effectType}（1 = 無差異）`
        : `The left column is on R's log scale; the right column is converted back to ${effectType} (1 = no difference)`,
      color: "#6B7A8D",
    });
  }

  switch (analysisType) {
    case "leaveOneOut": {
      // Parse summary section
      const origMatch = advOutput.match(/Original effect:\s*(-?[\d.]+)/);
      const rangeMatch = advOutput.match(/Range after removal:\s*(-?[\d.]+)\s*to\s*(-?[\d.]+)/);
      const maxMatch = advOutput.match(/Max change:\s*([\d.]+)/);
      // Check if all p-values remain significant
      const pVals = [...advOutput.matchAll(/p:\s*([\d.e<+-]+)/g)].map(m => m[1]);
      const allSig = pVals.every(p => p.startsWith("<") || parseFloat(p) < 0.05);

      if (origMatch) {
        rows.push({
          raw: `Original: ${origMatch[1]}`,
          plain: zh ? `原始合併效果量 = ${es(origMatch[1])}` : `Original pooled effect = ${es(origMatch[1])}`,
          color: "#8E44AD",
        });
      }
      if (rangeMatch) {
        const spread = (parseFloat(rangeMatch[2]) - parseFloat(rangeMatch[1])).toFixed(4);
        rows.push({
          raw: `Range: ${rangeMatch[1]} to ${rangeMatch[2]}`,
          plain: zh
            ? `排除任一研究後，效果量在 ${es(rangeMatch[1])} 到 ${es(rangeMatch[2])} 之間${isLog ? "" : `（變動幅度 ${spread}）`}`
            : `After removing any study, effect ranges from ${es(rangeMatch[1])} to ${es(rangeMatch[2])}${isLog ? "" : ` (spread ${spread})`}`,
          color: "#2E86C1",
        });
      }
      if (maxMatch && origMatch) {
        const maxC = parseFloat(maxMatch[1]);
        const orig = Math.abs(parseFloat(origMatch[1]));
        const stable = orig === 0 ? maxC < 0.01 : (maxC / orig) < 0.10;
        rows.push({
          raw: `Max change: ${maxMatch[1]}`,
          plain: stable
            ? (zh ? `${isLog ? "" : `最大變動 ${maxC} → `}結果穩定，排除任一研究都不會大幅改變結論` : `${isLog ? "" : `Max change ${maxC} → `}Results stable, no single study drives the conclusion`)
            : (zh ? `${isLog ? "" : `最大變動 ${maxC} → `}某些研究對結果有較大影響，需注意` : `${isLog ? "" : `Max change ${maxC} → `}Some studies have notable influence, investigate further`),
          color: stable ? "#3DA87A" : "#D4A843",
        });
      }
      if (pVals.length > 0) {
        rows.push({
          raw: allSig ? "All p < 0.05" : "Some p ≥ 0.05",
          plain: allSig
            ? (zh ? "排除任一研究後，結果都維持統計顯著 → 結論穩健" : "Result stays significant after every removal → robust conclusion")
            : (zh ? "排除某些研究後，結果不再顯著 → 結論可能依賴特定研究" : "Result loses significance after some removals → conclusion may depend on specific studies"),
          color: allSig ? "#3DA87A" : "#C0392B",
        });
      }
      break;
    }

    case "trimFill": {
      const missingMatch = advOutput.match(/Estimated missing studies:\s*(\d+)/);
      const adjMatch = advOutput.match(/Adjusted effect:\s*(-?[\d.]+)/);
      const origMatch = advOutput.match(/Original effect:\s*(-?[\d.]+)/);
      const changeMatch = advOutput.match(/Change:\s*([\d.]+)/);

      if (missingMatch) {
        const n = parseInt(missingMatch[1]);
        rows.push({
          raw: `Missing studies: ${n}`,
          plain: n === 0
            ? (zh ? "估計缺失研究數 = 0 → 此方法沒有偵測到缺漏，但不能排除發表偏差" : "Estimated missing studies = 0 → none detected by this method; publication bias is not ruled out")
            : (zh ? `估計有 ${n} 篇研究可能缺漏（這是依漏斗圖對稱性推估，不是真的找到這些研究）` : `Estimated ${n} studies may be missing (a guess from funnel symmetry, not studies actually found)`),
          color: n === 0 ? "#3DA87A" : "#D4A843",
        });
      }
      if (origMatch && adjMatch) {
        rows.push({
          raw: `Original: ${origMatch[1]} → Adjusted: ${adjMatch[1]}`,
          plain: zh ? `補入缺失研究後，效果量從 ${es(origMatch[1])} 變為 ${es(adjMatch[1])}` : `After imputing missing studies, effect changed from ${es(origMatch[1])} to ${es(adjMatch[1])}`,
          color: "#2E86C1",
        });
      }
      if (changeMatch && origMatch) {
        const c = parseFloat(changeMatch[1]);
        const orig = Math.abs(parseFloat(origMatch[1]));
        const big = orig === 0 ? c > 0.01 : (c / orig) > 0.10;
        rows.push({
          raw: `Change: ${changeMatch[1]}`,
          plain: big
            ? (zh ? `校正後效果量明顯改變，結論可能受缺漏研究影響` : `Adjusted effect differs notably; missing studies could affect the conclusion`)
            : (zh ? `校正後效果量變化很小` : `The adjustment changes the effect very little`),
          color: big ? "#D4A843" : "#3DA87A",
        });
      }
      break;
    }

    case "eggers": {
      const zMatch = advOutput.match(/z-value:\s*(-?[\d.]+)/);
      const pMatch = advOutput.match(/p-value:\s*([\d.e<+-]+)/);
      const resultMatch = advOutput.match(/Result:\s*(.+)/);
      const noteMatch = advOutput.match(/Note:\s*(.+)/);

      if (pMatch) {
        const pVal = parseFloat(pMatch[1]);
        const sig = pVal < 0.05;
        rows.push({
          raw: `p-value: ${pMatch[1]}`,
          plain: sig
            ? (zh ? `p = ${pMatch[1]} → 漏斗圖顯著不對稱，可能是發表偏差，也可能是異質性或小型研究效應` : `p = ${pMatch[1]} → significant funnel asymmetry: publication bias is one possible cause, heterogeneity or small-study effects are others`)
            : (zh ? `p = ${pMatch[1]} → 未偵測到漏斗圖不對稱，但不能排除發表偏差` : `p = ${pMatch[1]} → no asymmetry detected; publication bias is not ruled out`),
          color: sig ? "#C0392B" : "#3DA87A",
        });
      }
      if (noteMatch) {
        rows.push({
          raw: noteMatch[0],
          plain: zh ? "研究數少於 10 篇時，此檢定的統計效力較低，結果僅供參考" : "With fewer than 10 studies, this test has low power — interpret with caution",
          color: "#D4A843",
        });
      }
      break;
    }

    case "influence": {
      const flaggedMatch = advOutput.match(/Flagged studies:\n([\s\S]*?)(?:\n\n|$)/);
      const noOutlier = /No studies with unusually high influence/.test(advOutput);

      if (noOutlier) {
        rows.push({
          raw: "No outliers detected",
          plain: zh ? "沒有單一研究對整體結果有特別大的影響" : "No single study has an unusually large influence",
          color: "#3DA87A",
        });
      } else if (flaggedMatch) {
        const lines = flaggedMatch[1].trim().split("\n").map(l => l.trim()).filter(Boolean);
        lines.forEach(line => {
          const nameMatch = line.match(/^(.+?)\s*:\s*(.+)$/);
          if (nameMatch) {
            rows.push({
              raw: line,
              plain: zh
                ? `⚠ ${nameMatch[1]}：${nameMatch[2].replace(/rstudent/g, "殘差")}`
                : `⚠ ${nameMatch[1]}: ${nameMatch[2]}`,
              color: "#C0392B",
            });
          }
        });
      }
      break;
    }

    case "subgroup": {
      // Parse QM result
      const qmMatch = advOutput.match(/QM:\s*([\d.]+)\s+df:\s*(\d+)\s+p:\s*([\d.e<+-]+)/);
      const resultMatch = advOutput.match(/Result:\s*(.+)/);

      // Parse each subgroup
      const subgroupBlocks = advOutput.split(/── .+ ──/).slice(1);
      const subgroupHeaders = [...advOutput.matchAll(/── (.+) ──/g)].map(m => m[1]).filter(h => h !== "Between-Group Test");

      subgroupHeaders.forEach((header, i) => {
        const block = subgroupBlocks[i] || "";
        const effMatch = block.match(/Effect:\s*(-?[\d.]+)/);
        const pMatch = block.match(/p-value:\s*([\d.e<+-]+)/);
        if (effMatch) {
          const pVal = pMatch ? parseFloat(pMatch[1]) : 1;
          const sig = pVal < 0.05;
          rows.push({
            raw: `${header}: Effect ${effMatch[1]}, p ${pMatch?.[1] || "?"}`,
          plain: zh ? `${header} → 效果量 ${es(effMatch[1])}` : `${header} → effect ${es(effMatch[1])}`,
          color: "#6B7A8D",
          });
        }
      });

      if (qmMatch) {
        const qmp = parseFloat(qmMatch[3]);
        rows.push({
          raw: `QM = ${qmMatch[1]}, p = ${qmMatch[3]}`,
          plain: qmp < 0.05
            ? (zh ? `組間差異檢定 p = ${qmMatch[3]} → 各組之間有顯著差異` : `Between-group test p = ${qmMatch[3]} → significant difference between subgroups`)
            : (zh ? `組間差異檢定 p = ${qmMatch[3]} → 未偵測到組間差異（不代表各組相同）` : `Between-group test p = ${qmMatch[3]} → no subgroup difference detected (not proof they are the same)`),
          color: qmp < 0.05 ? "#C0392B" : "#3DA87A",
        });
      }
      break;
    }

    case "metareg": {
      const qmMatch = advOutput.match(/QM[^:]*:\s*([\d.]+)\s+p:\s*([\d.e<+-]+)/);
      const r2Match = advOutput.match(/R²:\s*([\d.]+|N\/A)%?\s*/);
      const resultMatch = advOutput.match(/Result:\s*(.+)/);

      if (qmMatch) {
        const qmp = parseFloat(qmMatch[2]);
        rows.push({
          raw: `QM = ${qmMatch[1]}, p = ${qmMatch[2]}`,
          plain: qmp < 0.05
            ? (zh ? `調節變項的效果達顯著（p = ${qmMatch[2]}），能解釋部分異質性` : `Moderator is significant (p = ${qmMatch[2]}), explains some heterogeneity`)
            : (zh ? `調節變項的效果不顯著（p = ${qmMatch[2]}），目前看不出能解釋異質性` : `Moderator not significant (p = ${qmMatch[2]}), no evidence it explains heterogeneity`),
          color: qmp < 0.05 ? "#2E86C1" : "#6B7A8D",
        });
      }
      if (r2Match && r2Match[1] !== "N/A") {
        const r2 = parseFloat(r2Match[1]);
        rows.push({
          raw: `R² = ${r2}%`,
          plain: zh ? `此變項解釋了 ${r2}% 的研究間異質性` : `This moderator explains ${r2}% of between-study heterogeneity`,
          color: r2 > 50 ? "#3DA87A" : r2 > 0 ? "#D4A843" : "#6B7A8D",
        });
      }
      break;
    }

    default:
      break;
  }

  return rows;
}

function AdvancedReadingGuide({ advOutput, analysisType, lang, effectType }) {
  const rows = parseAdvancedOutput(advOutput, analysisType, lang, effectType);
  if (!rows || rows.length === 0) return null;
  const tip = lang === "zh"
    ? "💡 進階分析輔助判斷：結果是否穩定、是否有發表偏差、哪些研究影響最大。"
    : "💡 Advanced analyses help assess: result stability, publication bias, and influential studies.";
  return <SideBySideGuide rows={rows} tip={tip} lang={lang} />;
}

// ═══ MAIN COMPONENT ═══
export default function WebRRunner({ rCode, lang = "zh", pico, effectType, model, moderatorColumns = [], studies = [], onAdvComplete, user = null }) {
  const tx = TX[lang] || TX.en;
  const WK = "webr_advanced";

  // Layer 1 state
  const [status, setStatus] = useState(STATUS.IDLE);
  const [errorMsg, setErrorMsg] = useState(null);
  const [rOutput, setROutput] = useState(null);
  const [forestImg, setForestImg] = useState(null);
  const [funnelImg, setFunnelImg] = useState(null);
  const [showCode, setShowCode] = useState(false);
  const [showOutputGuide, setShowOutputGuide] = useState(false);
  const [showForestGuide, setShowForestGuide] = useState(false);
  const [showFunnelGuide, setShowFunnelGuide] = useState(false);

  // Layer 2 state — persisted across sessions
  const [advSelectedType, setAdvSelectedType, advSelectedTypeMeta] = useWorkshopField(user, WK, "advSelectedType", null);
  const [advSelectedMod, setAdvSelectedMod] = useWorkshopField(user, WK, "advSelectedMod", moderatorColumns[0] || "");
  const [advOutput, setAdvOutput] = useWorkshopField(user, WK, "advOutput", null);
  const [advRCode, setAdvRCode] = useWorkshopField(user, WK, "advRCode", null);
  const [advHistory, setAdvHistory] = useWorkshopField(user, WK, "advHistory", []);

  // Layer 2 state — ephemeral (UI / in-flight only)
  const [advRunning, setAdvRunning] = useState(false);
  const [advPlotImg, setAdvPlotImg] = useState(null);
  const [advShowCode, setAdvShowCode] = useState(false);
  const [showAdvGuide, setShowAdvGuide] = useState(true);
  const [advError, setAdvError] = useState(null);
  const [showAdvPanel, setShowAdvPanel] = useState(false);

  const webRRef = useRef(null);
  const initAttemptedRef = useRef(false);

  const hasModerators = moderatorColumns.length > 0;

  // ── Initialize WebR ──
  const initWebR = useCallback(async () => {
    if (webRRef.current) { setStatus(STATUS.READY); return; }
    setStatus(STATUS.LOADING_ENGINE);
    setErrorMsg(null);

    try {
      const { WebR } = await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.type = "module";
        script.textContent = `
          import { WebR } from "https://webr.r-wasm.org/v0.6.0/webr.mjs";
          window.__WebR = WebR;
          window.dispatchEvent(new Event("webr-loaded"));
        `;
        const timeoutId = setTimeout(() => {
          reject(new Error("WebR engine took too long to load (network blocked or CDN unreachable)"));
        }, 60000);
        const onLoaded = () => {
          clearTimeout(timeoutId);
          resolve({ WebR: window.__WebR });
        };
        window.addEventListener("webr-loaded", onLoaded, { once: true });
        script.onerror = (e) => { clearTimeout(timeoutId); reject(e); };
        document.head.appendChild(script);
      });
      const webR = new WebR();
      await webR.init();
      webRRef.current = webR;

      setStatus(STATUS.LOADING_PACKAGES);
      await webR.evalRVoid(`
        webr::install("metafor")
        library(metafor)
      `);

      setStatus(STATUS.READY);
    } catch (err) {
      console.error("WebR init failed:", err);
      setErrorMsg(err.message || "Unknown error");
      setStatus(STATUS.ERROR);
    }
  }, []);

  // Auto-init on mount
  useEffect(() => {
    if (!initAttemptedRef.current) {
      initAttemptedRef.current = true;
      initWebR();
    }
  }, [initWebR]);

  // ── Count actual studies from the R code ──
  const countStudies = (code) => {
    const studyLine = code.match(/study\s*=\s*c\(([^)]*)\)/);
    if (!studyLine) return 5;
    return (studyLine[1].match(/"/g) || []).length / 2;
  };

  // ── Convert ImageBitmap to data URL string ──
  const bitmapToDataURL = (bmp) => {
    if (!bmp || !bmp.width || !bmp.height) return null;
    const c = document.createElement("canvas");
    c.width = bmp.width;
    c.height = bmp.height;
    c.getContext("2d").drawImage(bmp, 0, 0);
    return c.toDataURL("image/png");
  };

  // ── Run R Code (Layer 1) ──
  // WebR 0.3.1+ auto-captures plots in captureR's result.images — but ONLY
  // when canvas is opened with capture=TRUE, or when no manual canvas device
  // is used at all. The old code called webr::canvas(capture=FALSE) which
  // sends images as messages instead of storing them in result.images.
  // FIX: Use webr::canvas(capture=TRUE) so captureR collects the ImageBitmaps.
  const handleRun = async () => {
    if (!webRRef.current || !rCode) return;
    const webR = webRRef.current;

    setStatus(STATUS.RUNNING);
    setROutput(null);
    setForestImg(null);
    setFunnelImg(null);
    setErrorMsg(null);
    // Reset Layer 2
    setShowAdvPanel(false);
    setAdvOutput(null);
    setAdvPlotImg(null);
    setAdvHistory([]);
    setAdvSelectedType(null);

    try {
      const shelter = await new webR.Shelter();

      // Split code into analysis (text) and plots
      const codeLines = rCode.split("\n");
      const plotIdx = codeLines.findIndex(l => l.trim().startsWith("forest("));
      const funnelIdx = codeLines.findIndex(l => l.trim().startsWith("funnel("));

      const firstPlotLine = Math.min(
        plotIdx >= 0 ? plotIdx : codeLines.length,
        funnelIdx >= 0 ? funnelIdx : codeLines.length
      );
      let analysisEnd = firstPlotLine;
      while (analysisEnd > 0 && codeLines[analysisEnd - 1].trim().startsWith("#")) analysisEnd--;
      const analysisCode = codeLines.slice(0, analysisEnd).join("\n");

      // Extract forest plot code
      let forestCode = "";
      if (plotIdx >= 0) {
        let end = plotIdx + 1;
        while (end < codeLines.length && codeLines[end].trim() !== "" && !codeLines[end].trim().startsWith("funnel(") && !codeLines[end].trim().startsWith("# ──")) end++;
        forestCode = codeLines.slice(plotIdx, end).join("\n");
      }

      // Extract funnel plot code
      let funnelCode = "";
      if (funnelIdx >= 0) {
        let end = funnelIdx + 1;
        while (end < codeLines.length && codeLines[end].trim() !== "" && !codeLines[end].trim().startsWith("# ──")) end++;
        funnelCode = codeLines.slice(funnelIdx, end).join("\n");
      }

      // Build canvas dimensions
      const nStudies = countStudies(rCode);
      const plotHeight = Math.max(360, 170 + nStudies * 38);

      // ── Run EVERYTHING in one captureR call ──
      // capture=TRUE makes webr::canvas store images for captureR to collect.
      const fullCode = [
        analysisCode,
        forestCode ? `\nwebr::canvas(width = 900, height = ${plotHeight}, capture = TRUE)\npar(bg = "white", mar = c(5, 1, 1, 1))\n${forestCode}\ndev.off()` : "",
        funnelCode ? `\nwebr::canvas(width = 600, height = 500, capture = TRUE)\npar(bg = "white")\n${funnelCode}\ndev.off()` : "",
      ].filter(Boolean).join("\n");

      const result = await shelter.captureR(fullCode, {
        withAutoprint: true, captureStreams: true, captureConditions: false,
      });

      // Extract text output — strip canvas device messages
      const outputText = result.output.map(o => o.data).join("\n")
        .replace(/canvas\s*\n\s*\d+\s*/g, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
      setROutput(outputText);

      // Extract plot images — forest first (index 0), funnel second (index 1)
      if (result.images && result.images.length > 0) {
        let imgIdx = 0;
        if (forestCode && imgIdx < result.images.length) {
          const url = bitmapToDataURL(result.images[imgIdx]);
          if (url) setForestImg(url);
          imgIdx++;
        }
        if (funnelCode && imgIdx < result.images.length) {
          const url = bitmapToDataURL(result.images[imgIdx]);
          if (url) setFunnelImg(url);
          imgIdx++;
        }
      }

      shelter.purge();
      setStatus(STATUS.DONE);
    } catch (err) {
      console.error("R execution error:", err);
      setErrorMsg(err.message || "R code execution failed");
      setStatus(STATUS.ERROR);
    }
  };

  // ── Download plot ──
  const downloadPlot = (dataUrl, filename) => {
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.download = filename;
    link.href = dataUrl;
    link.click();
  };

  // ══════════════════════════════════════════════
  // LAYER 2: Advanced Analysis
  // ══════════════════════════════════════════════

  // ── Run Advanced Analysis (Layer 2) ──
  const handleAdvRun = async () => {
    if (!webRRef.current || !advSelectedType) return;

    const needsMod = ANALYSIS_TYPES.find(a => a.key === advSelectedType)?.needsMod;
    const mod = needsMod ? advSelectedMod : null;

    // Whitelist validation
    const validTypes = ANALYSIS_TYPES.map(a => a.key);
    if (!validTypes.includes(advSelectedType)) return;
    if (needsMod && (!mod || !moderatorColumns.includes(mod))) return;

    const code = buildAdvancedRCode(advSelectedType, mod, model, studies);
    if (!code) return;

    setAdvRunning(true);
    setAdvOutput(null);
    setAdvPlotImg(null);
    setAdvError(null);
    setAdvRCode(code);
    setAdvShowCode(false);

    try {
      const webR = webRRef.current;
      const shelter = await new webR.Shelter();

      // Check if this analysis type produces plots
      const plotTypes = ["trimFill", "influence"];
      const hasPlot = plotTypes.includes(advSelectedType);

      const wrappedCode = hasPlot
        ? `webr::canvas(width = 700, height = 500, capture = TRUE)\npar(bg = "white")\n${code}\ndev.off()`
        : code;

      const result = await shelter.captureR(wrappedCode, {
        withAutoprint: true, captureStreams: true, captureConditions: false,
      });
      const outputText = result.output.map(o => o.data).join("\n")
        .replace(/canvas\s*\n\s*\d+\s*/g, "")
        .replace(/pdf\s*\n\s*\d+\s*/g, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
      setAdvOutput(outputText);
      if (onAdvComplete) onAdvComplete({ type: advSelectedType, moderator: advSelectedMod });

      if (result.images && result.images.length > 0) {
        const url = bitmapToDataURL(result.images[result.images.length - 1]);
        if (url) setAdvPlotImg(url);
      }

      shelter.purge();
    } catch (err) {
      console.error("Advanced analysis error:", err);
      setAdvError(err.message || "Advanced analysis failed");
    }
    setAdvRunning(false);
  };

  // ── Save to history and reset for another analysis ──
  const handleRunAnother = () => {
    if (advOutput) {
      const entry = {
        type: advSelectedType,
        moderator: advSelectedMod,
        output: advOutput,
        code: advRCode,
      };
      setAdvHistory(h => [...h, entry]);
    }
    setAdvOutput(null);
    setAdvPlotImg(null);
    setAdvError(null);
    setAdvRCode(null);
    setAdvSelectedType(null);
    setAdvShowCode(false);
  };

  // ═══ RENDER ═══

  const isLoading = status === STATUS.LOADING_ENGINE || status === STATUS.LOADING_PACKAGES;

  return (
    <div style={{ fontFamily: FONT }} className="webr-runner">
      <style>{`
        .webr-runner pre::selection, .webr-runner pre *::selection,
        .webr-runner code::selection, .webr-runner code *::selection,
        .webr-runner .r-output-cell::selection, .webr-runner .r-output-cell *::selection {
          background: #44475A !important; color: #F8F8F2 !important;
        }
      `}</style>

      {/* ── Loading State ── */}
      {isLoading && (
        <div style={{ textAlign: "center", padding: "40px 20px" }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: DARK, marginBottom: 20 }}>
            {tx.initTitle}
          </div>

          {/* Progress steps */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", maxWidth: 360, margin: "0 auto 24px" }}>
            {[
              { key: "engine", label: tx.stepEngine, active: status === STATUS.LOADING_ENGINE, done: status === STATUS.LOADING_PACKAGES },
              { key: "pkg", label: tx.stepPackage, active: status === STATUS.LOADING_PACKAGES, done: false },
              { key: "ready", label: tx.stepReady, active: false, done: false },
            ].map((s, i) => (
              <div key={s.key} style={{ display: "flex", alignItems: "center", flex: 1 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: "50%",
                    background: s.done ? GREEN : s.active ? CRIMSON : LIGHT_BORDER,
                    color: (s.done || s.active) ? "#FFF" : MUTED,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 13, fontWeight: 700, transition: "all 0.3s",
                  }}>
                    {s.done ? "✓" : i + 1}
                  </div>
                  <span style={{ fontSize: 13, color: s.active ? DARK : MUTED, fontWeight: s.active ? 600 : 400 }}>
                    {s.label}
                  </span>
                </div>
                {i < 2 && <div style={{ flex: 1, height: 2, background: s.done ? GREEN : LIGHT_BORDER, margin: "0 8px", marginBottom: 20 }} />}
              </div>
            ))}
          </div>

          <div style={{ fontSize: 14, color: MUTED, marginBottom: 8 }}>
            {status === STATUS.LOADING_ENGINE ? tx.initEngine : tx.initPackage}
          </div>

          <div style={{ width: 200, height: 4, background: LIGHT_BORDER, borderRadius: 2, margin: "0 auto", overflow: "hidden" }}>
            <div style={{
              width: "40%", height: "100%", background: CRIMSON, borderRadius: 2,
              animation: "webr-load 1.5s ease-in-out infinite",
            }} />
          </div>
          <style>{`
            @keyframes webr-load {
              0% { transform: translateX(-100%); }
              50% { transform: translateX(150%); }
              100% { transform: translateX(-100%); }
            }
            pre::selection, pre *::selection { background: #45475A; color: #CDD6F4; }
          `}</style>

          <div style={{ fontSize: 13, color: MUTED, marginTop: 16, opacity: 0.7 }}>
            {tx.desktopNote}
          </div>
        </div>
      )}

      {/* ── Error State ── */}
      {status === STATUS.ERROR && !rOutput && (
        <div style={{ textAlign: "center", padding: "32px 20px" }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>⚠️</div>
          <div style={{ fontSize: 15, fontWeight: 600, color: DARK, marginBottom: 8 }}>{tx.initFailed}</div>
          {errorMsg && (
            <div style={{ fontSize: 13, color: MUTED, marginBottom: 16, fontFamily: "monospace", background: "#F5F4F0", borderRadius: 8, padding: "8px 12px", maxWidth: 400, margin: "0 auto 16px", wordBreak: "break-all" }}>
              {errorMsg}
            </div>
          )}
          <div style={{ fontSize: 14, color: MUTED, marginBottom: 16 }}>{tx.errorHint}</div>
          <button onClick={() => { initAttemptedRef.current = false; webRRef.current = null; initWebR(); }}
            style={{ padding: "8px 20px", borderRadius: 10, fontSize: 14, fontWeight: 600, fontFamily: FONT, cursor: "pointer", border: `1.5px solid ${CRIMSON}`, background: CARD_BG, color: CRIMSON }}>
            {tx.initRetry}
          </button>
        </div>
      )}

      {/* ── Ready / Run Button ── */}
      {status === STATUS.READY && (
        <div style={{ textAlign: "center", padding: "24px 20px" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: GREEN }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: GREEN }}>{tx.initReady}</span>
          </div>
          <div>
            <button onClick={handleRun} disabled={!rCode}
              style={{ padding: "12px 32px", borderRadius: 12, fontSize: 15, fontWeight: 700, fontFamily: FONT, cursor: rCode ? "pointer" : "not-allowed", border: "none", background: rCode ? CRIMSON : "#DDD", color: "#FFF", transition: "all 0.2s", boxShadow: rCode ? "0 4px 16px rgba(192,57,43,0.25)" : "none" }}>
              {tx.runBtn}
            </button>
          </div>
        </div>
      )}

      {/* ── Running State ── */}
      {status === STATUS.RUNNING && (
        <div style={{ textAlign: "center", padding: "32px 20px" }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: CRIMSON, marginBottom: 8 }}>
            {tx.running} <span style={{ display: "inline-block", animation: "pulse 1.2s infinite" }}>⏳</span>
          </div>
          <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }`}</style>
        </div>
      )}

      {/* ══════════════════════════════════════════════ */}
      {/* LAYER 1 RESULTS                               */}
      {/* ══════════════════════════════════════════════ */}
      {status === STATUS.DONE && (
        <div>

          {/* Forest Plot */}
          {forestImg && (
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: DARK, margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                  📊 {tx.forestTitle}
                </h4>
                <button onClick={() => downloadPlot(forestImg, "forest_plot.png")}
                  style={{ padding: "4px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600, fontFamily: FONT, cursor: "pointer", border: `1px solid ${LIGHT_BORDER}`, background: CARD_BG, color: MUTED }}>
                  📥 {tx.downloadForest}
                </button>
              </div>
              <div style={{ background: "#FFF", borderRadius: 12, border: `1px solid ${LIGHT_BORDER}`, padding: 12, overflow: "auto" }}>
                <img src={forestImg} alt="Forest Plot" style={{ maxWidth: "100%", height: "auto", display: "block" }} />
              </div>
              <button onClick={() => setShowForestGuide(!showForestGuide)}
                style={{ marginTop: 10, padding: "6px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600, fontFamily: FONT, cursor: "pointer", border: `1.5px solid ${showForestGuide ? BLUE : LIGHT_BORDER}`, background: showForestGuide ? `${BLUE}08` : CARD_BG, color: showForestGuide ? BLUE : MUTED, transition: "all 0.2s" }}>
                {showForestGuide ? tx.outputGuideHide : tx.forestGuideBtn}
              </button>
              {showForestGuide && (
                <div style={{ background: `${BLUE}06`, border: `1px solid ${BLUE}15`, borderRadius: 10, padding: 16, marginTop: 10, fontSize: 14, color: DARK, lineHeight: 1.9, whiteSpace: "pre-wrap" }}>
                  {tx.forestGuide}
                </div>
              )}
            </div>
          )}

          {/* Funnel Plot */}
          {funnelImg && (
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: DARK, margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                  📊 {tx.funnelTitle}
                </h4>
                <button onClick={() => downloadPlot(funnelImg, "funnel_plot.png")}
                  style={{ padding: "4px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600, fontFamily: FONT, cursor: "pointer", border: `1px solid ${LIGHT_BORDER}`, background: CARD_BG, color: MUTED }}>
                  📥 {tx.downloadFunnel}
                </button>
              </div>
              <div style={{ background: "#FFF", borderRadius: 12, border: `1px solid ${LIGHT_BORDER}`, padding: 12, overflow: "auto" }}>
                <img src={funnelImg} alt="Funnel Plot" style={{ maxWidth: "100%", height: "auto", display: "block" }} />
              </div>
              <button onClick={() => setShowFunnelGuide(!showFunnelGuide)}
                style={{ marginTop: 10, padding: "6px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600, fontFamily: FONT, cursor: "pointer", border: `1.5px solid ${showFunnelGuide ? BLUE : LIGHT_BORDER}`, background: showFunnelGuide ? `${BLUE}08` : CARD_BG, color: showFunnelGuide ? BLUE : MUTED, transition: "all 0.2s" }}>
                {showFunnelGuide ? tx.outputGuideHide : tx.funnelGuideBtn}
              </button>
              {showFunnelGuide && (
                <div style={{ background: `${BLUE}06`, border: `1px solid ${BLUE}15`, borderRadius: 10, padding: 16, marginTop: 10, fontSize: 14, color: DARK, lineHeight: 1.9, whiteSpace: "pre-wrap" }}>
                  {tx.funnelGuide}
                </div>
              )}
            </div>
          )}

          {/* R Output */}
          {rOutput && (
            <div style={{ marginBottom: 24 }}>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: DARK, marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
                📋 {tx.outputTitle}
              </h4>
              <pre style={{
                background: "#1E1E2E", color: "#CDD6F4", borderRadius: 12, padding: 20,
                fontSize: 13, lineHeight: 1.6, overflowX: "auto",
                fontFamily: "'Courier New', Courier, monospace", maxHeight: 360,
                whiteSpace: "pre-wrap", wordBreak: "break-word",
              }}>
                {rOutput}
              </pre>

              {/* Reading Guide Toggle */}
              <button onClick={() => setShowOutputGuide(!showOutputGuide)}
                style={{
                  marginTop: 10, padding: "8px 16px", borderRadius: 8,
                  fontSize: 13, fontWeight: 600, fontFamily: FONT, cursor: "pointer",
                  border: `1.5px solid ${showOutputGuide ? BLUE : LIGHT_BORDER}`,
                  background: showOutputGuide ? `${BLUE}08` : CARD_BG,
                  color: showOutputGuide ? BLUE : MUTED,
                  transition: "all 0.2s",
                }}>
                {showOutputGuide ? tx.outputGuideHide : tx.outputGuideBtn}
              </button>

              {/* Side-by-Side Reading Guide */}
              {showOutputGuide && (
                <OutputReadingGuide rOutput={rOutput} lang={lang} effectType={effectType} model={model} />
              )}
            </div>
          )}

          {/* R Code (collapsible) */}
          {rCode && (
            <div style={{ marginBottom: 24 }}>
              <button onClick={() => setShowCode(!showCode)}
                style={{ padding: "6px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600, fontFamily: FONT, cursor: "pointer", border: `1px solid ${LIGHT_BORDER}`, background: CARD_BG, color: MUTED, marginBottom: showCode ? 10 : 0 }}>
                💻 {showCode ? tx.hideCode : tx.showCode}
              </button>
              {showCode && (
                <pre style={{
                  background: "#1E1E2E", color: "#CDD6F4", borderRadius: 12, padding: 20,
                  fontSize: 14, lineHeight: 1.7, overflowX: "auto",
                  fontFamily: "'Courier New', Courier, monospace", maxHeight: 400, tabSize: 2,
                }}>
                  {rCode}
                </pre>
              )}
            </div>
          )}

          {/* Execution error during run */}
          {errorMsg && (
            <div style={{ background: `${AMBER}10`, border: `1px solid ${AMBER}30`, borderRadius: 10, padding: "10px 14px", fontSize: 14, color: DARK, marginTop: 12 }}>
              ⚠️ {tx.errorTitle}: <span style={{ fontFamily: "monospace", fontSize: 13 }}>{errorMsg}</span>
              <div style={{ fontSize: 13, color: MUTED, marginTop: 6 }}>{tx.errorHint}</div>
            </div>
          )}

          {/* ══════════════════════════════════════════════ */}
          {/* LAYER 2: ADVANCED ANALYSIS                    */}
          {/* ══════════════════════════════════════════════ */}
          {rOutput && (
            <div style={{ marginTop: 32 }}>

              {/* Divider */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <div style={{ flex: 1, height: 1, background: LIGHT_BORDER }} />
                <button
                  onClick={() => setShowAdvPanel(!showAdvPanel)}
                  style={{
                    display: "flex", alignItems: "center", gap: 8,
                    padding: "8px 20px", borderRadius: 10,
                    fontSize: 14, fontWeight: 700, fontFamily: FONT,
                    cursor: "pointer",
                    border: `2px solid ${PURPLE}40`,
                    background: showAdvPanel ? `${PURPLE}10` : CARD_BG,
                    color: PURPLE,
                    transition: "all 0.2s",
                  }}>
                  🔬 {tx.advTitle}
                  <span style={{ fontSize: 13, transform: showAdvPanel ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>▼</span>
                </button>
                <div style={{ flex: 1, height: 1, background: LIGHT_BORDER }} />
              </div>

              {showAdvPanel && (
                <div style={{
                  background: `${PURPLE}04`,
                  border: `1px solid ${PURPLE}15`,
                  borderRadius: 16, padding: 24,
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, fontSize: 13, color: MUTED }}>
                    <span>
                      {!user
                        ? (lang === "zh" ? "登入即可跨裝置同步進度" : "Sign in to sync progress")
                        : advSelectedTypeMeta?.status === "saving"
                          ? (lang === "zh" ? "儲存中…" : "Saving…")
                          : advSelectedTypeMeta?.status === "saved"
                            ? (lang === "zh" ? "已自動儲存" : "Autosaved")
                            : advSelectedTypeMeta?.status === "error"
                              ? (lang === "zh" ? "儲存失敗" : "Save failed")
                              : ""}
                    </span>
                    <button
                      onClick={() => {
                        setAdvSelectedType(null);
                        setAdvSelectedMod(moderatorColumns[0] || "");
                        setAdvOutput(null);
                        setAdvRCode(null);
                        setAdvHistory([]);
                        setAdvPlotImg(null);
                        setAdvError(null);
                        if (user) resetWorkshop(user, WK);
                      }}
                      style={{ background: "none", border: "none", color: MUTED, fontSize: 13, cursor: "pointer", textDecoration: "underline" }}
                    >
                      {lang === "zh" ? "重設工作坊" : "Reset workshop"}
                    </button>
                  </div>
                  <p style={{ fontSize: 14, color: MUTED, marginBottom: 20, lineHeight: 1.7 }}>
                    {tx.advSubtitle}
                  </p>

                  {/* Manual selection — only show if no current advanced output */}
                  {!advOutput && !advRunning && (
                    <div>
                      <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: DARK, marginBottom: 10 }}>
                        {tx.advSelectType}
                      </label>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 8, marginBottom: 20 }}>
                        {ANALYSIS_TYPES.map(a => {
                          const disabled = a.needsMod && !hasModerators;
                          const selected = advSelectedType === a.key;
                          return (
                            <div key={a.key}
                              onClick={() => { if (!disabled) { setAdvSelectedType(a.key); if (a.needsMod && moderatorColumns[0]) setAdvSelectedMod(moderatorColumns[0]); } }}
                              style={{
                                padding: "12px 14px", borderRadius: 12, cursor: disabled ? "not-allowed" : "pointer",
                                border: `1.5px solid ${selected ? PURPLE : LIGHT_BORDER}`,
                                background: disabled ? "#F8F7F4" : selected ? `${PURPLE}08` : CARD_BG,
                                opacity: disabled ? 0.5 : 1,
                                transition: "all 0.15s",
                                position: "relative",
                              }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <span style={{ fontSize: 16 }}>{a.icon}</span>
                                <span style={{ fontSize: 14, fontWeight: 600, color: selected ? PURPLE : disabled ? MUTED : DARK }}>
                                  {tx[a.key]}
                                </span>
                              </div>
                              <div style={{ fontSize: 13, color: MUTED, marginTop: 4, lineHeight: 1.5 }}>
                                {disabled ? tx.advNoMod : tx[`${a.key}Desc`]}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Moderator dropdown (for subgroup / metareg) */}
                      {advSelectedType && ANALYSIS_TYPES.find(a => a.key === advSelectedType)?.needsMod && hasModerators && (
                        <div style={{ marginBottom: 20 }}>
                          <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: DARK, marginBottom: 6 }}>
                            {tx.advSelectMod}
                          </label>
                          <select
                            value={advSelectedMod}
                            onChange={e => setAdvSelectedMod(e.target.value)}
                            style={{
                              padding: "10px 14px", borderRadius: 10, fontSize: 14, fontFamily: FONT,
                              border: `1.5px solid ${LIGHT_BORDER}`, background: CARD_BG, color: DARK,
                              cursor: "pointer", minWidth: 200,
                            }}>
                            {moderatorColumns.map(m => <option key={m} value={m}>{m}</option>)}
                          </select>
                        </div>
                      )}

                      {/* Mini-lesson guide — shows BEFORE running, when analysis type is selected */}
                      {advSelectedType && ADVANCED_GUIDES[lang]?.[advSelectedType] && (
                        <details style={{
                          background: `${PURPLE}06`, border: `1px solid ${PURPLE}20`,
                          borderRadius: 12, marginBottom: 20, overflow: "hidden",
                        }} open>
                          <summary style={{
                            padding: "12px 18px", cursor: "pointer", fontSize: 14, fontWeight: 700, color: PURPLE,
                            display: "flex", alignItems: "center", gap: 8, listStyle: "none",
                          }}>
                            <span style={{ fontSize: 14 }}>💡</span>
                            {tx.advLearnFirst}
                            <span style={{ marginLeft: "auto", fontSize: 13, color: MUTED, fontWeight: 400 }}>▼</span>
                          </summary>
                          <div style={{
                            padding: "0 18px 16px", fontSize: 14, color: DARK, lineHeight: 1.8,
                            whiteSpace: "pre-wrap",
                          }}>
                            {ADVANCED_GUIDES[lang]?.[advSelectedType] || ADVANCED_GUIDES.en?.[advSelectedType]}
                          </div>
                        </details>
                      )}

                      {/* Run button */}
                      <button onClick={handleAdvRun}
                        disabled={!advSelectedType || advRunning}
                        style={{
                          padding: "10px 28px", borderRadius: 10, fontSize: 14, fontWeight: 700, fontFamily: FONT,
                          cursor: (!advSelectedType || advRunning) ? "not-allowed" : "pointer",
                          border: "none",
                          background: (!advSelectedType || advRunning) ? "#DDD" : PURPLE,
                          color: "#FFF", transition: "all 0.2s",
                          boxShadow: advSelectedType ? `0 4px 16px ${PURPLE}30` : "none",
                        }}>
                        {advRunning ? tx.advRunning : tx.advRun}
                      </button>
                    </div>
                  )}

                  {/* Running state */}
                  {advRunning && (
                    <div style={{ textAlign: "center", padding: "24px 0" }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: PURPLE }}>
                        {tx.advRunning} <span style={{ display: "inline-block", animation: "pulse 1.2s infinite" }}>⏳</span>
                      </div>
                    </div>
                  )}

                  {/* ── Advanced Results ── */}
                  {advOutput && (
                    <div style={{ marginTop: 16 }}>

                      {/* Advanced Plot */}
                      {advPlotImg && (
                        <div style={{ marginBottom: 20 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                            <h4 style={{ fontSize: 14, fontWeight: 700, color: DARK, margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                              📊 {tx.advPlotTitle}
                            </h4>
                            <button onClick={() => downloadPlot(advPlotImg, `${advSelectedType}_plot.png`)}
                              style={{ padding: "4px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600, fontFamily: FONT, cursor: "pointer", border: `1px solid ${LIGHT_BORDER}`, background: CARD_BG, color: MUTED }}>
                              📥 {tx.advDownloadPlot}
                            </button>
                          </div>
                          <div style={{ background: "#FFF", borderRadius: 12, border: `1px solid ${LIGHT_BORDER}`, padding: 12, overflow: "auto" }}>
                            <img src={advPlotImg} alt="Advanced Plot" style={{ maxWidth: "100%", height: "auto", display: "block" }} />
                          </div>
                        </div>
                      )}

                      {/* Advanced R Output */}
                      <div style={{ marginBottom: 20 }}>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: DARK, marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
                          📋 {tx.advOutputTitle}
                        </h4>
                        <pre style={{
                          background: "#1E1E2E", color: "#CDD6F4", borderRadius: 12, padding: 20,
                          fontSize: 13, lineHeight: 1.6, overflowX: "auto",
                          fontFamily: "'Courier New', Courier, monospace", maxHeight: 360,
                          whiteSpace: "pre-wrap", wordBreak: "break-word",
                        }}>
                          {advOutput}
                        </pre>

                        {/* Advanced Reading Guide Toggle */}
                        <button onClick={() => setShowAdvGuide(!showAdvGuide)}
                          style={{
                            marginTop: 10, padding: "8px 16px", borderRadius: 8,
                            fontSize: 13, fontWeight: 600, fontFamily: FONT, cursor: "pointer",
                            border: `1.5px solid ${showAdvGuide ? PURPLE : LIGHT_BORDER}`,
                            background: showAdvGuide ? `${PURPLE}08` : CARD_BG,
                            color: showAdvGuide ? PURPLE : MUTED,
                            transition: "all 0.2s",
                          }}>
                          {showAdvGuide ? tx.outputGuideHide : tx.outputGuideBtn}
                        </button>

                        {showAdvGuide && (
                          <AdvancedReadingGuide advOutput={advOutput} analysisType={advSelectedType} lang={lang} effectType={effectType} />
                        )}
                      </div>

                      {/* Advanced R Code (collapsible) */}
                      {advRCode && (
                        <div style={{ marginBottom: 20 }}>
                          <button onClick={() => setAdvShowCode(!advShowCode)}
                            style={{ padding: "6px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600, fontFamily: FONT, cursor: "pointer", border: `1px solid ${LIGHT_BORDER}`, background: CARD_BG, color: MUTED, marginBottom: advShowCode ? 10 : 0 }}>
                            💻 {advShowCode ? tx.advHideCode : tx.advShowCode}
                          </button>
                          {advShowCode && (
                            <pre style={{
                              background: "#1E1E2E", color: "#CDD6F4", borderRadius: 12, padding: 20,
                              fontSize: 14, lineHeight: 1.7, overflowX: "auto",
                              fontFamily: "'Courier New', Courier, monospace", maxHeight: 300, tabSize: 2,
                            }}>
                              {advRCode}
                            </pre>
                          )}
                        </div>
                      )}

                      <div style={{ marginBottom: 16 }}>
                        <button onClick={handleRunAnother}
                          style={{
                            padding: "10px 20px", borderRadius: 10, fontSize: 14, fontWeight: 600, fontFamily: FONT,
                            cursor: "pointer",
                            border: `1.5px solid ${PURPLE}40`,
                            background: CARD_BG, color: PURPLE, transition: "all 0.2s",
                          }}>
                          {tx.advRunAnother}
                        </button>
                      </div>

                      {/* Advanced error */}
                      {advError && (
                        <div style={{ background: `${AMBER}10`, border: `1px solid ${AMBER}30`, borderRadius: 10, padding: "10px 14px", fontSize: 14, color: DARK, marginTop: 8 }}>
                          ⚠️ {tx.errorTitle}: <span style={{ fontFamily: "monospace", fontSize: 13 }}>{advError}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── History of completed analyses ── */}
                  {advHistory.length > 0 && (
                    <div style={{ marginTop: 24, borderTop: `1px solid ${PURPLE}15`, paddingTop: 20 }}>
                      <h5 style={{ fontSize: 14, fontWeight: 700, color: DARK, marginBottom: 12 }}>
                        📝 {tx.advHistory} ({advHistory.length})
                      </h5>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {advHistory.map((h, i) => {
                          const aType = ANALYSIS_TYPES.find(a => a.key === h.type);
                          return (
                            <details key={i} style={{
                              background: CARD_BG, border: `1px solid ${LIGHT_BORDER}`,
                              borderRadius: 10, overflow: "hidden",
                            }}>
                              <summary style={{
                                padding: "10px 14px", cursor: "pointer", fontSize: 14, fontWeight: 600, color: DARK,
                                display: "flex", alignItems: "center", gap: 8,
                              }}>
                                <span>{aType?.icon}</span>
                                <span>{tx[h.type]}</span>
                                {h.moderator && <span style={{ fontWeight: 400, color: MUTED }}>→ {h.moderator}</span>}
                              </summary>
                              <div style={{ padding: "0 14px 14px" }}>
                                <pre style={{
                                  background: "#1E1E2E", color: "#CDD6F4", borderRadius: 8, padding: 12,
                                  fontSize: 13, lineHeight: 1.5, overflowX: "auto", maxHeight: 200,
                                  fontFamily: "'Courier New', Courier, monospace",
                                  whiteSpace: "pre-wrap", wordBreak: "break-word",
                                }}>
                                  {h.output}
                                </pre>
                              </div>
                            </details>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
