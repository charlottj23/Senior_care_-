import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const POLICY_PATH = path.join(ROOT, "data", "policy.json");
const REGIONS_DIR = path.join(ROOT, "data", "regions");

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const currentYear = new Date().getFullYear();

  if (!fs.existsSync(POLICY_PATH)) {
    throw new Error(`Missing ${POLICY_PATH}`);
  }

  const policy = JSON.parse(fs.readFileSync(POLICY_PATH, "utf-8"));

  // 1. Validate policy structure
  if (!Array.isArray(policy.facilityMonthly) || policy.facilityMonthly.length < 5) {
    throw new Error("Invalid facilityMonthly in data/policy.json");
  }
  if (!Array.isArray(policy.homeMonthlyLimit) || policy.homeMonthlyLimit.length < 5) {
    throw new Error("Invalid homeMonthlyLimit in data/policy.json");
  }

  // 2. Warn if a new calendar year has started and MOHW annual rates need review
  if (currentYear > Number(policy.year)) {
    console.log(`::warning::현재 연도(${currentYear}년)가 data/policy.json 기준 연도(${policy.year}년)보다 최신입니다. 보건복지부 ${currentYear}년 장기요양 급여 고시를 확인해 data/policy.json을 갱신하세요.`);
  }

  // 3. Verify regional facility datasets
  let regionFiles = 0;
  let totalFacilities = 0;
  if (fs.existsSync(REGIONS_DIR)) {
    const files = fs.readdirSync(REGIONS_DIR).filter((f) => f.endsWith(".json") && f !== "index.json");
    regionFiles = files.length;
    for (const f of files) {
      try {
        const arr = JSON.parse(fs.readFileSync(path.join(REGIONS_DIR, f), "utf-8"));
        if (Array.isArray(arr)) totalFacilities += arr.length;
      } catch (err) {
        throw new Error(`Broken JSON in data/regions/${f}: ${err.message}`);
      }
    }
  }

  // 4. Optional: Public Data Portal Open API hook (when DATA_GO_KR_API_KEY secret is set)
  const apiKey = process.env.DATA_GO_KR_API_KEY;
  if (apiKey) {
    console.log("DATA_GO_KR_API_KEY detected — checking public data endpoint availability...");
    try {
      const testUrl = `https://apis.data.go.kr/B551182/hospInfoServicev2/getHospBasisList?serviceKey=${encodeURIComponent(apiKey)}&clCd=28&numOfRows=1&pageNo=1&_type=json`;
      const res = await fetch(testUrl);
      console.log(`HIRA API check HTTP ${res.status}`);
    } catch (err) {
      console.log(`::warning::Public data API check failed: ${err.message}`);
    }
  } else {
    console.log("DATA_GO_KR_API_KEY not set — running local policy & dataset integrity check only.");
  }

  policy.lastVerified = today;
  fs.writeFileSync(POLICY_PATH, JSON.stringify(policy, null, 2) + "\n", "utf-8");

  console.log(`OK | policyYear=${policy.year} | regionFiles=${regionFiles} | totalFacilities=${totalFacilities} | lastVerified=${today}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
