// ==================== BRAND CONFIG (나중에 도메인 확정 시 여기만 1줄 수정!) ====================
const SITE_CONFIG = {
  brandName: "복도라 · 시니어 돌봄",
  footerText: "© 복도라 (bokdora.com) · 시니어 건강·돌봄 포털 · 모든 연산은 브라우저 내에서 안전하게 처리됩니다.",
};

const fmtWon = (n) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const STORAGE_PREFIX = "senior_portal_v1_";

// ==================== NAVIGATION & FONT SIZE ====================
function switchTool(toolId) {
  document.querySelectorAll(".tool-view").forEach((v) => v.classList.remove("active"));
  document.querySelectorAll(".tnav-btn").forEach((b) => b.classList.toggle("active", b.dataset.tool === toolId));
  const target = document.getElementById(`view-${toolId}`) || document.getElementById("view-home");
  target.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("siteBrandName").textContent = SITE_CONFIG.brandName;
document.getElementById("siteFooterCopy").textContent = SITE_CONFIG.footerText;
document.getElementById("goHomeBtn").addEventListener("click", () => switchTool("home"));

document.getElementById("toolNav").addEventListener("click", (e) => {
  const btn = e.target.closest(".tnav-btn");
  if (btn) switchTool(btn.dataset.tool);
});

document.querySelectorAll("[data-jump]").forEach((btn) => {
  btn.addEventListener("click", () => switchTool(btn.dataset.jump));
});

// Font size toggle with localStorage persistence
const savedFont = localStorage.getItem(STORAGE_PREFIX + "font") || "md";
document.documentElement.setAttribute("data-font", savedFont);
document.querySelectorAll(".font-btn").forEach((b) => {
  b.classList.toggle("active", b.dataset.font === savedFont);
  b.addEventListener("click", () => {
    document.documentElement.setAttribute("data-font", b.dataset.font);
    localStorage.setItem(STORAGE_PREFIX + "font", b.dataset.font);
    document.querySelectorAll(".font-btn").forEach((x) => x.classList.toggle("active", x === b));
  });
});

// ==================== TOOL 1: 요양원 월 납부액 계산기 ====================
const nGrade = document.getElementById("nGrade");
const nRate = document.getElementById("nRate");
const nMeal = document.getElementById("nMeal");
const nRoom = document.getElementById("nRoom");

function calcNursing() {
  const base = Number(nGrade.value) * Number(nRate.value);
  const meal = Math.max(0, Number(nMeal.value) || 0);
  const room = Math.max(0, Number(nRoom.value) || 0);
  const total = base + meal + room;

  document.getElementById("nResBase").textContent = fmtWon(base);
  document.getElementById("nResMeal").textContent = fmtWon(meal);
  document.getElementById("nResRoom").textContent = fmtWon(room);
  document.getElementById("nTotal").textContent = fmtWon(total);

  localStorage.setItem(
    STORAGE_PREFIX + "nursing",
    JSON.stringify({ g: nGrade.value, r: nRate.value, m: nMeal.value, rm: nRoom.value })
  );
}

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_PREFIX + "nursing") || "null");
  if (saved) {
    if (saved.g) nGrade.value = saved.g;
    if (saved.r) nRate.value = saved.r;
    if (saved.m !== undefined) nMeal.value = saved.m;
    if (saved.rm !== undefined) nRoom.value = saved.rm;
  }
} catch {}

[nGrade, nRate, nMeal, nRoom].forEach((el) => el.addEventListener("input", calcNursing));
document.querySelectorAll(".preset-btn").forEach((b) => {
  b.addEventListener("click", () => {
    const inp = document.getElementById(b.dataset.target);
    if (inp) {
      inp.value = b.dataset.val;
      calcNursing();
    }
  });
});

document.getElementById("nCopyBtn").addEventListener("click", async () => {
  const txt = `[요양원 월 예상 납부액 계산 결과]\n- 실제 월 예상 총액: ${document.getElementById("nTotal").textContent}\n- 급여 본인부담금: ${document.getElementById("nResBase").textContent}\n- 식대·간식비: ${document.getElementById("nResMeal").textContent}\n- 상급침실·기타 비급여: ${document.getElementById("nResRoom").textContent}`;
  try {
    await navigator.clipboard.writeText(txt);
    document.getElementById("nCopyMsg").textContent = "복사 완료! 가족 단톡방에 바로 붙여넣으세요.";
  } catch {
    document.getElementById("nCopyMsg").textContent = txt;
  }
});
calcNursing();

// ==================== TOOL 2: 오늘의 3분 두뇌 깨우기 ====================
const todayStr = new Date().toISOString().slice(0, 10);
document.getElementById("brainTodayDate").textContent = `오늘의 문제 · ${todayStr}`;

function getStreak() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_PREFIX + "streak") || '{"count":0,"lastDate":""}');
  } catch {
    return { count: 0, lastDate: "" };
  }
}

function updateStreakUI() {
  const st = getStreak();
  document.getElementById("brainStreakText").textContent = `연속 출석 도장: ${st.count}일째`;
  if (st.count > 0) {
    document.getElementById("homeStreakBadge").textContent = `출석 ${st.count}일째 달성!`;
  }
}
updateStreakUI();

const BRAIN_POOL = [
  { type: "빠른 암산", q: "27 + 38 은 얼마일까요?", opts: ["55", "65", "63", "75"], ans: 1 },
  { type: "속담 이어말하기", q: "'가는 말이 고와야 (   ) 말이 곱다' — 빈칸은?", opts: ["오는", "듣는", "쓰는", "웃는"], ans: 0 },
  { type: "기억력 · 단어", q: "다음 중 '과일'이 아닌 것은 무엇일까요?", opts: ["사과", "복숭아", "시금치", "포도"], ans: 2 },
  { type: "빠른 암산", q: "100 - 37 은 얼마일까요?", opts: ["63", "73", "67", "53"], ans: 0 },
  { type: "사자성어", q: "'일석이조(一石二鳥)'의 뜻으로 알맞은 것은?", opts: ["돌 하나 던져 새 두 마리를 잡음", "매일 아침 일찍 일어남", "친구와 우정을 나눔", "천천히 걸어감"], ans: 0 },
  { type: "생활 계산", q: "3,500원짜리 커피를 2잔 사고 10,000원을 냈습니다. 거스름돈은?", opts: ["2,500원", "3,000원", "3,500원", "4,000원"], ans: 1 },
];

let brainIdx = 0;
let brainScore = 0;

function renderBrainQuiz() {
  const stage = document.getElementById("brainStage");
  if (brainIdx >= BRAIN_POOL.length) {
    const st = getStreak();
    if (st.lastDate !== todayStr) {
      st.count += 1;
      st.lastDate = todayStr;
      localStorage.setItem(STORAGE_PREFIX + "streak", JSON.stringify(st));
      updateStreakUI();
    }
    const brainAge = brainScore === 6 ? "40대 초반 최상 컨디션!" : brainScore >= 4 ? "50대 건강한 두뇌!" : "꾸준히 풀면 더 맑아져요!";
    stage.innerHTML = `
      <div class="res-kicker">오늘의 두뇌 깨우기 완료!</div>
      <div class="res-big">${brainScore} / ${BRAIN_POOL.length} 정답 · ${brainAge}</div>
      <p style="color:var(--muted); margin-bottom:18px;">오늘 출석 도장이 찍혔습니다. 내일도 3분만 투자해 두뇌를 깨워보세요!</p>
      <div class="form-footer">
        <button type="button" class="btn-warm" id="retryBrainBtn">다시 한 번 풀기</button>
        <button type="button" class="btn-primary" id="brainToCheckBtn">1분 건망증·치매 자가체크 해보기 →</button>
      </div>
    `;
    document.getElementById("retryBrainBtn").addEventListener("click", () => {
      brainIdx = 0; brainScore = 0; renderBrainQuiz();
    });
    document.getElementById("brainToCheckBtn").addEventListener("click", () => switchTool("dementia"));
    return;
  }

  const item = BRAIN_POOL[brainIdx];
  stage.innerHTML = `
    <div class="quiz-progress">문제 ${brainIdx + 1} / ${BRAIN_POOL.length} · ${item.type}</div>
    <h2 class="quiz-q">${item.q}</h2>
    <div class="quiz-options">
      ${item.opts.map((o, i) => `<button type="button" class="quiz-opt" data-idx="${i}">${o}</button>`).join("")}
    </div>
  `;
  stage.querySelectorAll(".quiz-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (Number(btn.dataset.idx) === item.ans) brainScore++;
      brainIdx++;
      renderBrainQuiz();
    });
  });
}
renderBrainQuiz();

// ==================== TOOL 3: 건망증 vs 초기치매 vs 우울증 1분 자가체크 ====================
const DEMENTIA_ITEMS = [
  { text: "방금 들은 이야기나 질문을 짧은 시간 안에 여러 번 반복해서 묻는다.", cat: "cog" },
  { text: "힌트를 주면 금방 기억나던 약속이나 물건 위치를 힌트를 줘도 전혀 떠올리지 못한다.", cat: "cog" },
  { text: "익숙한 동네 길이나 집 근처에서 잠시 방향을 헷갈린 적이 있다.", cat: "cog" },
  { text: "가스불을 끄거나 전기제품을 다루는 평소 익숙한 순서가 자주 헷갈린다.", cat: "cog" },
  { text: "오늘이 무슨 요일인지, 몇 월인지 자주 헷갈리고 달력을 봐도 금방 잊는다.", cat: "cog" },
  { text: "거스름돈 계산이나 간단한 장보기 금액 계산이 예전보다 눈에 띄게 어려워졌다.", cat: "cog" },
  { text: "예전에 즐기던 취미나 모임에 흥미가 뚝 떨어지고 의욕이 없다.", cat: "mood" },
  { text: "최근 잠을 잘 못 자거나, 이유 없이 불안·우울감이 2주 이상 지속된다.", cat: "mood" },
  { text: "단어가 바로 안 떠올라 '그거, 저거'로 말하지만 조금 지나면 스스로 기억난다.", cat: "normal" },
  { text: "물건을 둔 곳을 깜빡하지만, 되짚어 보면 결국 본인이 찾아낸다.", cat: "normal" },
];

const dementiaListEl = document.getElementById("dementiaList");
dementiaListEl.innerHTML = DEMENTIA_ITEMS.map(
  (it, idx) => `
  <label class="check-item">
    <input type="checkbox" data-cat="${it.cat}" id="dem-${idx}" />
    <span>${idx + 1}. ${it.text}</span>
  </label>
`
).join("");

document.getElementById("dementiaResetBtn").addEventListener("click", () => {
  dementiaListEl.querySelectorAll("input").forEach((i) => (i.checked = false));
  document.getElementById("dementiaResult").hidden = true;
});

document.getElementById("dementiaCalcBtn").addEventListener("click", () => {
  let cog = 0, mood = 0;
  dementiaListEl.querySelectorAll("input:checked").forEach((i) => {
    if (i.dataset.cat === "cog") cog++;
    if (i.dataset.cat === "mood") mood++;
  });
  let title = "단순 건망증 가능성이 높습니다";
  let desc = "나이가 들면서 자연스럽게 나타나는 기억 인출 지연일 수 있습니다. 매일 3분 두뇌 깨우기와 규칙적인 산책으로 관리해 보세요.";
  if (cog >= 3) {
    title = "초기 인지 저하 점검을 권장합니다";
    desc = "힌트를 줘도 기억이 나지 않거나 익숙한 일상 순서가 헷갈리는 신호가 3개 이상 체크되었습니다. 만 60세 이상이라면 보건소 치매안심센터에서 무료로 인지선별검사(CIST)를 받아보시는 것이 안전합니다.";
  } else if (mood >= 2) {
    title = "노인 우울감(가성치매) 가능성을 살펴보세요";
    desc = "우울감이나 수면 부족으로 인해 일시적으로 기억력이 떨어진 것처럼 보이는 '가성치매'일 수 있습니다. 충분한 대화와 전문 상담으로 호전되는 경우가 많습니다.";
  }

  const resEl = document.getElementById("dementiaResult");
  resEl.hidden = false;
  resEl.innerHTML = `
    <div class="res-kicker">1분 자가체크 안내 (참고용)</div>
    <div class="res-big" style="font-size:1.45em;">${title}</div>
    <p style="margin:0 0 14px;">${desc}</p>
    <div class="checklist-mini">
      <strong>부모님 거부감 없는 검사 권유 대화 멘트</strong>
      <div>• ❌ "엄마 치매 검사 한번 받으러 가자"</div>
      <div>• ⭕ "보건소에서 만 60세 이상 무료 <strong>뇌 건강검진</strong> 해준대요. 저도 같이 구경 겸 다녀와요!"</div>
      <div>• 📞 치매상담콜센터: <strong>1899-9988</strong> (24시간 무료 상담)</div>
    </div>
  `;
});

// ==================== TOOL 4: 장기요양등급 모의 판정기 ====================
const GRADE_QS = [
  { title: "1. 혼자서 옷 갈아입기 · 세수 · 목욕이 어느 정도 가능하신가요?", opts: [{ l: "스스로 가능", s: 5 }, { l: "일부 도움 필요", s: 16 }, { l: "대부분 도움 필요", s: 26 }] },
  { title: "2. 집 안 이동 및 화장실 이용은 어떠신가요?", opts: [{ l: "스스로 보행", s: 5 }, { l: "지팡이·부축 필요", s: 16 }, { l: "휠체어·와상 상태", s: 26 }] },
  { title: "3. 기억력·날짜 인지·가족 알아보기는 어떠신가요?", opts: [{ l: "또렷함", s: 5 }, { l: "가끔 헷갈림", s: 14 }, { l: "자주 혼동·길 잃음", s: 22 }] },
  { title: "4. 밤에 배회하거나 불안·화냄 등 행동 변화가 있나요?", opts: [{ l: "없음", s: 2 }, { l: "가끔 있음", s: 10 }, { l: "자주 있어 돌봄 필수", s: 18 }] },
  { title: "5. 욕창·관(튜브)·재활 등 전문 간호 처치가 필요한가요?", opts: [{ l: "없음", s: 2 }, { l: "간단한 투약·관리", s: 8 }, { l: "정기 처치 필요", s: 14 }] },
];

const gradeScores = [5, 5, 5, 2, 2];
const gqEl = document.getElementById("gradeQuestions");
gqEl.innerHTML = GRADE_QS.map(
  (q, qi) => `
  <div class="grade-q-card">
    <div class="grade-q-title">${q.title}</div>
    <div class="grade-opts">
      ${q.opts.map((o, oi) => `<button type="button" class="grade-opt-btn ${oi === 0 ? "active" : ""}" data-qi="${qi}" data-score="${o.s}">${o.l}</button>`).join("")}
    </div>
  </div>
`
).join("");

gqEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".grade-opt-btn");
  if (!btn) return;
  const qi = Number(btn.dataset.qi);
  gradeScores[qi] = Number(btn.dataset.score);
  btn.parentElement.querySelectorAll(".grade-opt-btn").forEach((b) => b.classList.toggle("active", b === btn));
});

document.getElementById("gradeCalcBtn").addEventListener("click", () => {
  const sum = gradeScores.reduce((a, b) => a + b, 0);
  let grade = "등급 외 (또는 인지지원등급 검토)";
  if (sum >= 95) grade = "1등급 예상 (95점 이상)";
  else if (sum >= 75) grade = "2등급 예상 (75~94점)";
  else if (sum >= 60) grade = "3등급 예상 (60~74점)";
  else if (sum >= 51) grade = "4등급 예상 (51~59점)";
  else if (sum >= 45) grade = "5등급(치매) · 인지지원등급 예상 (45~50점)";

  const el = document.getElementById("gradeResult");
  el.hidden = false;
  el.innerHTML = `
    <div class="res-kicker">간이 모의 판정 결과 (모의 점수: ${sum}점)</div>
    <div class="res-big" style="font-size:1.5em;">${grade}</div>
    <div class="checklist-mini">
      <strong>신청 전 필수 준비 체크리스트</strong>
      <div>• 국민건강보험공단(1577-1000) 또는 지사 방문 신청 (대리 신청 시 신분증·가족관계증명서)</div>
      <div>• 의사소견서 발급 안내 받기 (65세 미만은 노인성 질병 진단서 필수)</div>
      <div>• 공단 직원 방문 조사 시 '잘하는 날'이 아니라 <strong>실제 가장 힘든 일상 기준</strong>으로 구체적으로 설명하기</div>
    </div>
  `;
});

// ==================== TOOL 5: 한도액 & 갱신일 계산기 ====================
const lGrade = document.getElementById("lGrade");
const lDaycare = document.getElementById("lDaycareDays");
const lVisit = document.getElementById("lVisitTimes");
const lRate = document.getElementById("lRate");

let POLICY_UNITS = { daycareDaily: 66000, visit3h: 58000 };

function calcLimit() {
  const maxLimit = Number(lGrade.value);
  const used = (Number(lDaycare.value) || 0) * POLICY_UNITS.daycareDaily + (Number(lVisit.value) || 0) * POLICY_UNITS.visit3h;
  const covered = Math.min(used, maxLimit);
  const over = Math.max(0, used - maxLimit);
  const copay = covered * Number(lRate.value) + over;

  document.getElementById("lMaxLimit").textContent = fmtWon(maxLimit);
  document.getElementById("lUsed").textContent = fmtWon(used);
  document.getElementById("lOver").textContent = fmtWon(over);
  document.getElementById("lCopay").textContent = fmtWon(copay);
}
[lGrade, lDaycare, lVisit, lRate].forEach((el) => el.addEventListener("input", calcLimit));
calcLimit();

// Load latest annual policy rates from data/policy.json
(async function loadPolicyData() {
  try {
    const res = await fetch("./data/policy.json");
    if (!res.ok) return;
    const p = await res.json();
    if (Array.isArray(p.facilityMonthly) && p.facilityMonthly.length) {
      const prev = nGrade.value;
      nGrade.innerHTML = p.facilityMonthly
        .map((item) => `<option value="${item.monthly30d}" ${item.default ? "selected" : ""}>${escHtml(item.label)}</option>`)
        .join("");
      if (p.facilityMonthly.some((i) => String(i.monthly30d) === String(prev))) nGrade.value = prev;
      calcNursing();
    }
    if (Array.isArray(p.homeMonthlyLimit) && p.homeMonthlyLimit.length) {
      const prevL = lGrade.value;
      lGrade.innerHTML = p.homeMonthlyLimit
        .map((item) => `<option value="${item.limit}" ${item.default ? "selected" : ""}>${escHtml(item.label)}</option>`)
        .join("");
      if (p.homeMonthlyLimit.some((i) => String(i.limit) === String(prevL))) lGrade.value = prevL;
    }
    if (p.serviceUnitEstimate) {
      if (p.serviceUnitEstimate.daycareDaily) POLICY_UNITS.daycareDaily = p.serviceUnitEstimate.daycareDaily;
      if (p.serviceUnitEstimate.visit3h) POLICY_UNITS.visit3h = p.serviceUnitEstimate.visit3h;
      const dLbl = document.getElementById("lDaycareLabel");
      const vLbl = document.getElementById("lVisitLabel");
      if (dLbl) dLbl.textContent = `주야간보호 월 이용 일수 (${p.year}년 1일 약 ${POLICY_UNITS.daycareDaily.toLocaleString("ko-KR")}원 기준)`;
      if (vLbl) vLbl.textContent = `방문요양 월 이용 횟수 (${p.year}년 1회 3시간 약 ${POLICY_UNITS.visit3h.toLocaleString("ko-KR")}원 기준)`;
    }
    if (p.year) {
      document.querySelectorAll("[data-policy-badge]").forEach((el) => {
        el.textContent = el.textContent.replace(/\d{4}년/, `${p.year}년`);
      });
    }
    calcLimit();
  } catch {}
})();

const lStartDate = document.getElementById("lStartDate");
const lValidYears = document.getElementById("lValidYears");
lStartDate.value = todayStr;

function calcDates() {
  if (!lStartDate.value) return;
  const start = new Date(lStartDate.value);
  const years = Number(lValidYears.value);
  const nextWelfare = new Date(start);
  nextWelfare.setFullYear(nextWelfare.getFullYear() + 1);

  const expire = new Date(start);
  expire.setFullYear(expire.getFullYear() + years);
  expire.setDate(expire.getDate() - 1);

  const renewFrom = new Date(expire);
  renewFrom.setDate(renewFrom.getDate() - 90);
  const renewTo = new Date(expire);
  renewTo.setDate(renewTo.getDate() - 30);

  const dFmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  document.getElementById("lWelfareReset").textContent = dFmt(nextWelfare);
  document.getElementById("lExpireDate").textContent = dFmt(expire);
  document.getElementById("lRenewWindow").textContent = `${dFmt(renewFrom)} ~ ${dFmt(renewTo)}`;
}
[lStartDate, lValidYears].forEach((el) => el.addEventListener("input", calcDates));
calcDates();

// ==================== TOOL 6: 요양원 vs 요양병원 비교 ====================
const cMedical = document.getElementById("cMedical");
const cCaregiver = document.getElementById("cCaregiver");

function calcCompare() {
  const med = cMedical.value === "yes";
  const careFee = Number(cCaregiver.value);
  const hospMin = Math.round((600000 + careFee) / 10000);
  const hospMax = Math.round((1000000 + careFee) / 10000);

  document.getElementById("cHospitalCare").textContent = `약 ${Math.round(careFee / 10000)}만 원/월`;
  document.getElementById("cHospitalTotal").textContent = `약 ${hospMin}만 ~ ${hospMax}만 원`;
  document.getElementById("cRecommend").innerHTML = med
    ? "🏥 <strong>요양병원 우선 검토 권장:</strong> 지속적인 의료 처치가 필요하므로 의사가 상주하는 요양병원이 적합합니다. 단, 간병비는 본인부담상한제 환급에서 제외되므로 간병 형태를 꼭 비교하세요."
    : "🏡 <strong>요양원 우선 검토 권장:</strong> 일상 돌봄·치매 케어 중심이라면 간병비가 급여에 포함된 요양원이 월 지출 부담을 크게 줄일 수 있습니다.";
}
[cMedical, cCaregiver].forEach((el) => el.addEventListener("input", calcCompare));
calcCompare();

// ==================== TOOL 7: 전국 요양원·요양병원 실제 리스트 (공공데이터 11,588곳) ====================
const dirInput = document.getElementById("dirQueryInput");
const regionChips = document.getElementById("regionChips");
const districtChips = document.getElementById("districtChips");
const districtCountLabel = document.getElementById("districtCountLabel");
const dirTypeTabs = document.getElementById("dirTypeTabs");
const dirOnlyA = document.getElementById("dirOnlyA");
const facilityGrid = document.getElementById("facilityGrid");
const dirMoreWrap = document.getElementById("dirMoreWrap");
const dirMoreBtn = document.getElementById("dirMoreBtn");
const dirSavedBox = document.getElementById("dirSavedBox");
const dirSavedCount = document.getElementById("dirSavedCount");
const dirSavedList = document.getElementById("dirSavedList");
const copySavedBtn = document.getElementById("copySavedBtn");
const clearSavedBtn = document.getElementById("clearSavedBtn");
const nursingTargetBanner = document.getElementById("nursingTargetBanner");

const DIR_SAVED_KEY = "scp_saved_facilities_v1";
const regionCache = new Map();
let regionIndexData = null;

const dirState = {
  sido: "서울특별시",
  sigungu: "ALL",
  kind: "all",
  onlyA: false,
  query: "",
  limit: 24,
  items: [],
  saved: JSON.parse(localStorage.getItem(DIR_SAVED_KEY) || "[]")
};

function escHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getFacilityId(item) {
  return `${item.k}|${item.s}|${item.g}|${item.n}`;
}

function saveFavorites() {
  localStorage.setItem(DIR_SAVED_KEY, JSON.stringify(dirState.saved));
  renderSavedBox();
}

function renderSavedBox() {
  const list = dirState.saved;
  dirSavedCount.textContent = String(list.length);
  if (!list.length) {
    dirSavedBox.classList.add("hidden");
    return;
  }
  dirSavedBox.classList.remove("hidden");
  dirSavedList.innerHTML = list.map((f, idx) => `
    <span class="saved-pill">
      <span>${escHtml(f.n)} (${escHtml(f.g)}${f.r ? ` · ${escHtml(f.r)}등급` : ""})</span>
      <button type="button" data-remove-saved="${idx}" title="삭제">×</button>
    </span>
  `).join("");
}

dirSavedList.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-remove-saved]");
  if (!btn) return;
  dirState.saved.splice(Number(btn.dataset.removeSaved), 1);
  saveFavorites();
  renderFacilityList();
});

clearSavedBtn.addEventListener("click", () => {
  dirState.saved = [];
  saveFavorites();
  renderFacilityList();
});

copySavedBtn.addEventListener("click", async () => {
  if (!dirState.saved.length) return;
  const lines = [
    `[가족 공유용 · 관심 요양원/요양병원 후보 (${dirState.saved.length}곳)]`,
    ...dirState.saved.map((f, i) => {
      const extra = f.k === "hospital"
        ? `주소: ${f.a || "-"} / 전화: ${f.tel || "-"}`
        : `${f.t}${f.r ? ` · 공단 ${f.r}등급(${f.p ?? "-"}점)` : ""}`;
      return `${i + 1}. ${f.n} (${f.s} ${f.g})\n   - ${extra}\n   - 네이버지도: https://map.naver.com/p/search/${encodeURIComponent(`${f.s} ${f.g} ${f.n}`)}`;
    })
  ];
  try {
    await navigator.clipboard.writeText(lines.join("\n"));
    const prev = copySavedBtn.textContent;
    copySavedBtn.textContent = "✅ 복사 완료! 카톡에 붙여넣으세요";
    setTimeout(() => { copySavedBtn.textContent = prev; }, 2200);
  } catch {
    alert(lines.join("\n"));
  }
});

function updateDirectoryLinks() {
  const loc = dirState.sigungu === "ALL" ? dirState.sido : `${dirState.sido} ${dirState.sigungu}`;
  const encNursing = encodeURIComponent(`${loc} 요양원`);
  const encHospital = encodeURIComponent(`${loc} 요양병원`);
  document.getElementById("dirSelectedLabel").textContent = `${loc} 요양원 · 요양병원 리스트`;
  document.getElementById("dirNaverNursing").href = `https://map.naver.com/p/search/${encNursing}`;
  document.getElementById("dirKakaoNursing").href = `https://map.kakao.com/?q=${encNursing}`;
  document.getElementById("dirNaverHospital").href = `https://map.naver.com/p/search/${encHospital}`;
}

function renderDistrictChips() {
  const info = regionIndexData?.regions?.[dirState.sido];
  if (!info) {
    districtChips.innerHTML = "";
    districtCountLabel.textContent = "";
    return;
  }
  districtCountLabel.textContent = `(${dirState.sido} 총 ${info.all.toLocaleString()}곳)`;
  const chips = [
    `<button type="button" class="district-chip ${dirState.sigungu === "ALL" ? "active" : ""}" data-sgg="ALL">전체 (${info.all.toLocaleString()})</button>`,
    ...info.districts.map((d) => `
      <button type="button" class="district-chip ${dirState.sigungu === d.name ? "active" : ""}" data-sgg="${escHtml(d.name)}">${escHtml(d.name)} (${d.count})</button>
    `)
  ];
  districtChips.innerHTML = chips.join("");
}

function getFilteredFacilities() {
  const q = dirState.query.trim().toLowerCase();
  return dirState.items.filter((it) => {
    if (dirState.sigungu !== "ALL" && it.g !== dirState.sigungu) return false;
    if (dirState.kind !== "all" && it.k !== dirState.kind) return false;
    if (dirState.onlyA && it.r !== "A") return false;
    if (q) {
      const hay = `${it.n} ${it.g} ${it.a || ""} ${it.t} ${it.o || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function updateTypeCounts() {
  const base = dirState.items.filter((it) => dirState.sigungu === "ALL" || it.g === dirState.sigungu);
  let nursing = 0, hospital = 0, daycare = 0;
  for (const it of base) {
    if (it.k === "nursing") nursing++;
    else if (it.k === "hospital") hospital++;
    else daycare++;
  }
  document.getElementById("cntAll").textContent = base.length.toLocaleString();
  document.getElementById("cntNursing").textContent = nursing.toLocaleString();
  document.getElementById("cntHospital").textContent = hospital.toLocaleString();
  document.getElementById("cntDaycare").textContent = daycare.toLocaleString();
}

function renderFacilityList() {
  updateDirectoryLinks();
  updateTypeCounts();
  const filtered = getFilteredFacilities();
  const shown = filtered.slice(0, dirState.limit);
  const savedSet = new Set(dirState.saved.map(getFacilityId));

  document.getElementById("dirResultMeta").textContent =
    `조건에 맞는 시설 ${filtered.length.toLocaleString()}곳 중 ${shown.length.toLocaleString()}곳 표시 중 (공단 A등급 · 평가점수 우선 정렬)`;

  if (!shown.length) {
    facilityGrid.innerHTML = `
      <div class="panel" style="grid-column:1/-1; text-align:center; padding:32px;">
        <strong>조건에 맞는 시설이 없습니다.</strong>
        <p style="color:var(--muted); margin:8px 0 0;">검색어를 지우거나 'A등급만' 체크를 해제해 보세요.</p>
      </div>`;
    dirMoreWrap.classList.add("hidden");
    return;
  }

  facilityGrid.innerHTML = shown.map((it) => {
    const id = getFacilityId(it);
    const isSaved = savedSet.has(id);
    const mapQuery = encodeURIComponent(`${it.s} ${it.g} ${it.n}`);
    const naverUrl = `https://map.naver.com/p/search/${mapQuery}`;
    const kakaoUrl = `https://map.kakao.com/?q=${mapQuery}`;

    let badgesHtml = "";
    let infoHtml = "";
    let step2Btn = "";

    if (it.k === "hospital") {
      badgesHtml = `
        <span class="fac-badge kind-hospital">🏥 요양병원</span>
        ${it.docs ? `<span class="fac-badge grade-B">의사 ${it.docs}명${it.spec ? ` · 전문의 ${it.spec}명` : ""}</span>` : ""}
      `;
      infoHtml = `
        <div>📍 ${escHtml(it.a || `${it.s} ${it.g}`)}</div>
        ${it.tel ? `<div>📞 <a class="fac-tel" href="tel:${escHtml(it.tel)}">${escHtml(it.tel)}</a></div>` : ""}
        ${it.open ? `<div>🗓️ 개설일: ${escHtml(it.open)}</div>` : ""}
      `;
      step2Btn = `<button type="button" class="fac-btn primary" data-jump="compare">⚖️ 비용·환급 비교 →</button>`;
    } else {
      const kindCls = it.k === "nursing" ? "kind-nursing" : "kind-daycare";
      const gradeBadge = it.r
        ? `<span class="fac-badge grade-${escHtml(it.r)}">공단 ${escHtml(it.r)}등급${it.r === "A" ? " 최우수" : ""}</span>`
        : "";
      badgesHtml = `
        <span class="fac-badge ${kindCls}">${escHtml(it.t)}</span>
        ${gradeBadge}
      `;
      infoHtml = `
        <div>📍 ${escHtml(it.s)} ${escHtml(it.g)} · 설립: ${escHtml(it.o || "정보없음")}</div>
        <div>📊 평가총점: <strong>${it.p != null ? `${it.p}점` : "-"}</strong>${it.d ? ` (${escHtml(it.d.slice(0, 7))} 평가)` : ""}</div>
      `;
      step2Btn = `<button type="button" class="fac-btn primary" data-calc-fac="${escHtml(id)}">💰 월 비용 계산 →</button>`;
    }

    return `
      <article class="facility-card" data-fac-id="${escHtml(id)}">
        <div class="fac-top">
          <div class="fac-badges">${badgesHtml}</div>
          <button type="button" class="fac-save-btn ${isSaved ? "saved" : ""}" data-toggle-save="${escHtml(id)}">${isSaved ? "★ 찜됨" : "☆ 찜하기"}</button>
        </div>
        <h3 class="fac-name">${escHtml(it.n)}</h3>
        <div class="fac-info">${infoHtml}</div>
        <div class="fac-actions">
          <button type="button" class="fac-btn" data-open-detail="${escHtml(id)}">🔍 상세·홈페이지</button>
          <a class="fac-btn" href="${naverUrl}" target="_blank" rel="noopener">🗺️ 네이버 지도</a>
          ${step2Btn}
        </div>
      </article>
    `;
  }).join("");

  if (filtered.length > shown.length) {
    dirMoreWrap.classList.remove("hidden");
    dirMoreBtn.textContent = `시설 더 보기 (${shown.length.toLocaleString()} / ${filtered.length.toLocaleString()}곳)`;
  } else {
    dirMoreWrap.classList.add("hidden");
  }
}

async function loadRegion(sido) {
  dirState.sido = sido;
  dirState.sigungu = "ALL";
  dirState.limit = 24;
  facilityGrid.innerHTML = `<div class="panel" style="grid-column:1/-1; text-align:center; padding:28px;">${escHtml(sido)} 실제 시설 데이터를 불러오는 중...</div>`;

  if (!regionIndexData) {
    const idxRes = await fetch("./data/regions/index.json");
    regionIndexData = await idxRes.json();
  }
  renderDistrictChips();

  if (regionCache.has(sido)) {
    dirState.items = regionCache.get(sido);
  } else {
    const res = await fetch(`./data/regions/${encodeURIComponent(sido)}.json`);
    const data = await res.json();
    regionCache.set(sido, data);
    dirState.items = data;
  }
  renderFacilityList();
}

regionChips.addEventListener("click", (e) => {
  const chip = e.target.closest(".region-chip");
  if (!chip) return;
  regionChips.querySelectorAll(".region-chip").forEach((c) => c.classList.toggle("active", c === chip));
  loadRegion(chip.dataset.region);
});

districtChips.addEventListener("click", (e) => {
  const chip = e.target.closest(".district-chip");
  if (!chip) return;
  dirState.sigungu = chip.dataset.sgg;
  dirState.limit = 24;
  districtChips.querySelectorAll(".district-chip").forEach((c) => c.classList.toggle("active", c === chip));
  renderFacilityList();
});

dirTypeTabs.addEventListener("click", (e) => {
  const tab = e.target.closest(".type-tab");
  if (!tab) return;
  dirState.kind = tab.dataset.kind;
  dirState.limit = 24;
  dirTypeTabs.querySelectorAll(".type-tab").forEach((t) => t.classList.toggle("active", t === tab));
  renderFacilityList();
});

dirOnlyA.addEventListener("change", () => {
  dirState.onlyA = dirOnlyA.checked;
  dirState.limit = 24;
  renderFacilityList();
});

dirInput.addEventListener("input", () => {
  dirState.query = dirInput.value;
  dirState.limit = 24;
  renderFacilityList();
});

dirMoreBtn.addEventListener("click", () => {
  dirState.limit += 24;
  renderFacilityList();
});

facilityGrid.addEventListener("click", (e) => {
  const saveBtn = e.target.closest("[data-toggle-save]");
  if (saveBtn) {
    const targetId = saveBtn.dataset.toggleSave;
    const existsIdx = dirState.saved.findIndex((f) => getFacilityId(f) === targetId);
    if (existsIdx >= 0) {
      dirState.saved.splice(existsIdx, 1);
    } else {
      const found = dirState.items.find((f) => getFacilityId(f) === targetId);
      if (found) dirState.saved.push(found);
    }
    saveFavorites();
    renderFacilityList();
    return;
  }

  const calcBtn = e.target.closest("[data-calc-fac]");
  if (calcBtn) {
    const targetId = calcBtn.dataset.calcFac;
    const found = dirState.items.find((f) => getFacilityId(f) === targetId);
    if (found && nursingTargetBanner) {
      nursingTargetBanner.innerHTML = `
        <span>🏡 선택한 시설: <strong>${escHtml(found.n)}</strong> (${escHtml(found.s)} ${escHtml(found.g)}${found.r ? ` · 공단 ${escHtml(found.r)}등급` : ""})</span>
        <button type="button" class="btn-ghost sm" data-jump="directory">다른 시설 보기</button>
      `;
      nursingTargetBanner.classList.remove("hidden");
    }
    switchTool("nursing");
    return;
  }

  const detailBtn = e.target.closest("[data-open-detail]");
  if (detailBtn) {
    const found = dirState.items.find((f) => getFacilityId(f) === detailBtn.dataset.openDetail);
    if (found) openFacilityModal(found);
    return;
  }

  const jumpBtn = e.target.closest("[data-jump]");
  if (jumpBtn) {
    switchTool(jumpBtn.dataset.jump);
    return;
  }

  if (!e.target.closest("a, button")) {
    const card = e.target.closest(".facility-card[data-fac-id]");
    if (card) {
      const found = dirState.items.find((f) => getFacilityId(f) === card.dataset.facId);
      if (found) openFacilityModal(found);
    }
  }
});

// ==================== 시설 상세 보기 모달 (새 탭 공식 홈페이지 + 비용 미리보기) ====================
const facModal = document.getElementById("facilityDetailModal");
const modalCloseBtn = document.getElementById("modalCloseBtn");
let currentModalFac = null;

function safeHttpUrl(raw) {
  const s = (raw || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(s)) return `https://${s}`;
  return "";
}

function closeFacilityModal() {
  facModal.classList.add("hidden");
  document.body.style.overflow = "";
  currentModalFac = null;
}

function openFacilityModal(it) {
  currentModalFac = it;
  const id = getFacilityId(it);
  const isSaved = dirState.saved.some((f) => getFacilityId(f) === id);
  const mapQuery = encodeURIComponent(`${it.s} ${it.g} ${it.n}`);
  const naverUrl = `https://map.naver.com/p/search/${mapQuery}`;
  const kakaoUrl = `https://map.kakao.com/?q=${mapQuery}`;
  const webUrl = safeHttpUrl(it.url);

  const badgesEl = document.getElementById("modalFacBadges");
  const nameEl = document.getElementById("modalFacName");
  const metaEl = document.getElementById("modalFacMeta");
  const costEl = document.getElementById("modalFacCost");
  const actionsEl = document.getElementById("modalFacActions");
  const subEl = document.getElementById("modalFacSubActions");

  nameEl.textContent = it.n;

  if (it.k === "hospital") {
    badgesEl.innerHTML = `
      <span class="fac-badge kind-hospital">🏥 요양병원</span>
      ${it.docs ? `<span class="fac-badge grade-B">의사 ${it.docs}명${it.spec ? ` · 전문의 ${it.spec}명` : ""}</span>` : ""}
    `;
    metaEl.innerHTML = `
      <div>📍 <strong>주소:</strong> ${escHtml(it.a || `${it.s} ${it.g}`)}</div>
      ${it.tel ? `<div>📞 <strong>전화:</strong> <a class="fac-tel" href="tel:${escHtml(it.tel)}">${escHtml(it.tel)}</a></div>` : ""}
      ${it.open ? `<div>🗓️ <strong>개설일:</strong> ${escHtml(it.open)}</div>` : ""}
      <div>🌐 <strong>공식 홈페이지:</strong> ${webUrl ? `<a class="fac-tel" href="${escHtml(webUrl)}" target="_blank" rel="noopener noreferrer">${escHtml(webUrl)} ↗</a>` : "공공데이터 미등록 (아래 네이버 지도에서 확인)"}</div>
    `;
    costEl.innerHTML = `
      <strong>💡 요양병원 예상 월 지출 참고</strong><br>
      건강보험 진료비(약 60~100만 원) + <strong>간병비(공동간병 월 120~150만 원 / 개인간병 300만 원+)</strong> = <strong>월 약 180만 ~ 250만 원대</strong><br>
      <span style="font-size:0.9em; color:var(--muted);">※ 급여 진료비는 본인부담상한제 사후환급 대상(간병비 제외)</span>
    `;
    actionsEl.innerHTML = `
      <button type="button" class="btn-primary ${webUrl || it.tel ? "" : "full-span"}" id="modalGoCompare">⚖️ 요양원 vs 요양병원 비용 비교 →</button>
      ${webUrl ? `<a class="btn-ghost" href="${escHtml(webUrl)}" target="_blank" rel="noopener noreferrer">🌐 공식 홈페이지 (새 탭) ↗</a>` : ""}
      ${it.tel ? `<a class="btn-ghost ${webUrl ? "full-span" : ""}" href="tel:${escHtml(it.tel)}">📞 바로 전화 상담 (${escHtml(it.tel)})</a>` : ""}
    `;
  } else {
    const kindCls = it.k === "nursing" ? "kind-nursing" : "kind-daycare";
    badgesEl.innerHTML = `
      <span class="fac-badge ${kindCls}">${escHtml(it.t)}</span>
      ${it.r ? `<span class="fac-badge grade-${escHtml(it.r)}">공단 ${escHtml(it.r)}등급${it.r === "A" ? " 최우수" : ""}</span>` : ""}
    `;
    metaEl.innerHTML = `
      <div>📍 <strong>지역:</strong> ${escHtml(it.s)} ${escHtml(it.g)}</div>
      <div>🏛️ <strong>설립주체:</strong> ${escHtml(it.o || "정보없음")}</div>
      <div>📊 <strong>공단 정기평가:</strong> ${it.r ? `${escHtml(it.r)}등급 · 총점 ${it.p ?? "-"}점` : "평가정보 없음"}${it.d ? ` (${escHtml(it.d)} 평가)` : ""}</div>
    `;
    costEl.innerHTML = it.k === "nursing"
      ? `<strong>💡 요양원(입소) 예상 월 납부액 참고 (3등급 일반 20% 기준)</strong><br>
         급여 본인부담금 약 45만 원 + 식대·간식비(약 35~45만 원) = <strong>월 약 80만 ~ 95만 원</strong> (상급침실 선택 시 추가)<br>
         <span style="font-size:0.9em; color:var(--muted);">※ 감경(12%/8%)·기초수급(0%) 대상자는 훨씬 줄어듭니다.</span>`
      : `<strong>💡 주야간보호센터 이용 안내</strong><br>
         월 재가급여 한도액 내에서 이용하며, 본인부담률은 일반 15%(감경 9%/6%, 기초수급 0%)입니다. 식대·간식비는 비급여 별도입니다.`;

    const naverSearchWeb = `https://search.naver.com/search.naver?query=${encodeURIComponent(`${it.s} ${it.g} ${it.n} 홈페이지`)}`;
    actionsEl.innerHTML = `
      <button type="button" class="btn-primary" id="modalGoCalc">💰 이 시설 기준 월 비용 계산 →</button>
      <a class="btn-ghost" href="${naverSearchWeb}" target="_blank" rel="noopener noreferrer">🌐 시설 홈페이지·블로그 찾기 ↗</a>
    `;
  }

  subEl.innerHTML = `
    <a class="fac-btn" href="${naverUrl}" target="_blank" rel="noopener">🗺️ 네이버 지도·리뷰 ↗</a>
    <a class="fac-btn" href="${kakaoUrl}" target="_blank" rel="noopener">📍 카카오맵 ↗</a>
    <button type="button" class="fac-btn" id="modalToggleSave">${isSaved ? "★ 찜됨 (해제)" : "☆ 관심 시설 찜하기"}</button>
    <button type="button" class="fac-btn" id="modalCopyOne">📋 정보 복사</button>
  `;

  facModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

modalCloseBtn.addEventListener("click", closeFacilityModal);
facModal.addEventListener("click", (e) => {
  if (e.target === facModal) closeFacilityModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !facModal.classList.contains("hidden")) closeFacilityModal();
});

facModal.addEventListener("click", async (e) => {
  if (!currentModalFac) return;
  const it = currentModalFac;
  if (e.target.closest("#modalGoCalc")) {
    if (nursingTargetBanner) {
      nursingTargetBanner.innerHTML = `
        <span>🏡 선택한 시설: <strong>${escHtml(it.n)}</strong> (${escHtml(it.s)} ${escHtml(it.g)}${it.r ? ` · 공단 ${escHtml(it.r)}등급` : ""})</span>
        <button type="button" class="btn-ghost sm" data-jump="directory">다른 시설 보기</button>
      `;
      nursingTargetBanner.classList.remove("hidden");
    }
    closeFacilityModal();
    switchTool("nursing");
  } else if (e.target.closest("#modalGoCompare")) {
    closeFacilityModal();
    switchTool("compare");
  } else if (e.target.closest("#modalToggleSave")) {
    const id = getFacilityId(it);
    const idx = dirState.saved.findIndex((f) => getFacilityId(f) === id);
    if (idx >= 0) dirState.saved.splice(idx, 1);
    else dirState.saved.push(it);
    saveFavorites();
    renderFacilityList();
    openFacilityModal(it);
  } else if (e.target.closest("#modalCopyOne")) {
    const btn = e.target.closest("#modalCopyOne");
    const extra = it.k === "hospital"
      ? `주소: ${it.a || "-"}\n전화: ${it.tel || "-"}${it.url ? `\n홈페이지: ${safeHttpUrl(it.url)}` : ""}`
      : `유형: ${it.t}\n평가: ${it.r ? `공단 ${it.r}등급 (${it.p ?? "-"}점)` : "정보없음"}`;
    const txt = `[${it.n}] (${it.s} ${it.g})\n${extra}\n네이버지도: https://map.naver.com/p/search/${encodeURIComponent(`${it.s} ${it.g} ${it.n}`)}`;
    try {
      await navigator.clipboard.writeText(txt);
      btn.textContent = "✅ 복사 완료!";
      setTimeout(() => { btn.textContent = "📋 정보 복사"; }, 2000);
    } catch {
      alert(txt);
    }
  }
});

renderSavedBox();
loadRegion("서울특별시");

// Home 17-region SEO shortcut buttons → jump straight to directory with that region loaded
const homeRegionShortcuts = document.getElementById("homeRegionShortcuts");
if (homeRegionShortcuts) {
  homeRegionShortcuts.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-jump-region]");
    if (!btn) return;
    const region = btn.dataset.jumpRegion;
    switchTool("directory");
    if (regionChips) {
      regionChips.querySelectorAll(".region-chip").forEach((c) => {
        c.classList.toggle("active", c.dataset.region === region);
      });
    }
    loadRegion(region);
  });
}

// ==================== HERO BACKGROUND VIDEO CONTROL ====================
(() => {
  const video = document.getElementById("heroBgVideo");
  const toggleBtn = document.getElementById("heroVideoToggle");
  if (!video || !toggleBtn) return;

  const syncBtn = () => {
    const paused = video.paused;
    toggleBtn.setAttribute("aria-pressed", String(paused));
    toggleBtn.setAttribute("aria-label", paused ? "배경 영상 재생" : "배경 영상 일시정지");
    toggleBtn.textContent = paused ? "▶ 배경 재생" : "⏸ 배경 멈춤";
  };

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    video.pause();
    syncBtn();
  }

  toggleBtn.addEventListener("click", () => {
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    syncBtn();
  });

  video.addEventListener("play", syncBtn);
  video.addEventListener("pause", syncBtn);
})();


