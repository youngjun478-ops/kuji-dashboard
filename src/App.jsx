import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { Upload, Database, Store, Activity, TrendingUp } from "lucide-react";

const demoRows = [
  { "매장명": "홍대 ak플라자", "운영구조": "정식 + 키오스크", "핵심IP": "원피스", "관찰결과": "1 구매 1건", "기존 구매유도력": 4, "기록일시": "March 2, 2026 2:32 PM", "구매 전 단계": 3, "구매 여부": "Yes", "구매 활성도": "일반", "관찰 길이": "짧음", "비고": "" },
  { "매장명": "홍대 ak플라자", "운영구조": "정식 + 키오스크", "핵심IP": "나루토", "관찰결과": "0 구매 없음", "기존 구매유도력": 2, "기록일시": "March 2, 2026 2:34 PM", "구매 전 단계": 2, "구매 여부": "No", "구매 활성도": "없음", "관찰 길이": "짧음", "비고": "" },
  { "매장명": "홍대 피규어센터 1호점", "운영구조": "정식 + 차트", "핵심IP": "주술회전", "관찰결과": "2 구매 2건 이상", "기존 구매유도력": 5, "기록일시": "March 14, 2026 5:29 PM", "구매 전 단계": 3, "구매 여부": "Yes", "구매 활성도": "활발", "관찰 길이": "보통", "비고": "" },
  { "매장명": "홍대 피규어센터 1호점", "운영구조": "정식 + 차트", "핵심IP": "드래곤볼", "관찰결과": "0 구매 없음", "기존 구매유도력": 1, "기록일시": "March 14, 2026 5:37 PM", "구매 전 단계": 1, "구매 여부": "No", "구매 활성도": "없음", "관찰 길이": "보통", "비고": "" },
  { "매장명": "홍대 피규어센터 2호점", "운영구조": "자체 + 차트", "핵심IP": "주술회전", "관찰결과": "3 대량 구매", "기존 구매유도력": 5, "기록일시": "March 22, 2026 4:12 PM", "구매 전 단계": 3, "구매 여부": "Yes", "구매 활성도": "활발", "관찰 길이": "김", "비고": "신규 쿠지 싹쓸이" },
  { "매장명": "홍대 피규어센터 2호점", "운영구조": "자체 + 차트", "핵심IP": "히로아카", "관찰결과": "0 구매 없음", "기존 구매유도력": 2, "기록일시": "March 22, 2026 4:22 PM", "구매 전 단계": 2, "구매 여부": "No", "구매 활성도": "없음", "관찰 길이": "김", "비고": "" },
  { "매장명": "피규어프레소 에프피점", "운영구조": "자체 + 차트", "핵심IP": "니케", "관찰결과": "1 구매 1건", "기존 구매유도력": 4, "기록일시": "March 26, 2026 6:16 PM", "구매 전 단계": 3, "구매 여부": "Yes", "구매 활성도": "일반", "관찰 길이": "보통", "비고": "" },
  { "매장명": "피규어프레소 에프피점", "운영구조": "자체 + 차트", "핵심IP": "주술회전", "관찰결과": "3 대량 구매", "기존 구매유도력": 5, "기록일시": "March 26, 2026 6:33 PM", "구매 전 단계": 3, "구매 여부": "Yes", "구매 활성도": "활발", "관찰 길이": "김", "비고": "" },
  { "매장명": "피규어프레소 에프피점", "운영구조": "자체 + 차트", "핵심IP": "비스크돌", "관찰결과": "0 구매 없음", "기존 구매유도력": 1, "기록일시": "March 26, 2026 6:37 PM", "구매 전 단계": 1, "구매 여부": "No", "구매 활성도": "없음", "관찰 길이": "짧음", "비고": "" },
];

const COLORS = ["#7c3aed", "#10b981", "#f59e0b", "#f97316", "#06b6d4", "#84cc16"];

function cardStyle() {
  return {
    background: "white",
    border: "1px solid #e5e7eb",
    borderRadius: 20,
    boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
  };
}

function parseCsvLine(line) {
  const out = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    const next = line[i + 1];

    if (ch === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(current);
      current = "";
    } else {
      current += ch;
    }
  }

  out.push(current);
  return out.map((v) => v.trim());
}

function parseCsv(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]);

  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    return headers.reduce((acc, header, index) => {
      acc[header] = values[index] ?? "";
      return acc;
    }, {});
  });
}

function formatDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function normalize(rows) {
  return rows
    .map((row) => {
      const d = new Date(row["기록일시"]);
      const validDate = Number.isNaN(d.getTime()) ? null : d;
      const inducement = Number(row["기존 구매유도력"] ?? 0);
      const pre = Number(row["구매 전 단계"] ?? 0);
      const purchased = String(row["구매 여부"] ?? "").toLowerCase() === "yes";

      return {
        ...row,
        _date: validDate,
        _day: validDate ? formatDateKey(validDate) : "미상",
        _hour: validDate ? `${String(validDate.getHours()).padStart(2, "0")}:00` : "미상",
        _purchased: purchased,
        _inducement: Number.isFinite(inducement) ? inducement : 0,
        _pre: Number.isFinite(pre) ? pre : 0,
        _length: row["관찰 길이"] || "미상",
      };
    })
    .sort((a, b) => (a._date?.getTime() || 0) - (b._date?.getTime() || 0));
}

function groupCount(rows, key) {
  const map = new Map();
  rows.forEach((row) => {
    const value = row[key] || "미상";
    map.set(value, (map.get(value) || 0) + 1);
  });
  return [...map.entries()].map(([name, value]) => ({ name, value }));
}

function average(nums) {
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
}

function SectionTitle({ children, sub }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 20, fontWeight: 700 }}>{children}</div>
      {sub ? <div style={{ fontSize: 14, color: "#6b7280", marginTop: 6 }}>{sub}</div> : null}
    </div>
  );
}

function StatCard({ title, value, sub, icon: Icon }) {
  return (
    <div style={{ ...cardStyle(), padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
        <div>
          <div style={{ fontSize: 14, color: "#6b7280" }}>{title}</div>
          <div style={{ marginTop: 10, fontSize: 32, fontWeight: 800 }}>{value}</div>
          <div style={{ marginTop: 10, fontSize: 14, color: "#6b7280" }}>{sub}</div>
        </div>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            border: "1px solid #e5e7eb",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function FilterSelect({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        height: 42,
        borderRadius: 12,
        border: "1px solid #d1d5db",
        padding: "0 12px",
        fontSize: 14,
        background: "white",
      }}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

export default function App() {
  const [rows, setRows] = useState(normalize(demoRows));
  const [fileName, setFileName] = useState("데모 데이터 사용 중");
  const [storeFilter, setStoreFilter] = useState("전체");
  const [structureFilter, setStructureFilter] = useState("전체");
  const [lengthFilter, setLengthFilter] = useState("전체");

  const stores = useMemo(() => ["전체", ...new Set(rows.map((r) => r["매장명"]).filter(Boolean))], [rows]);
  const structures = useMemo(() => ["전체", ...new Set(rows.map((r) => r["운영구조"]).filter(Boolean))], [rows]);
  const lengths = useMemo(() => ["전체", ...new Set(rows.map((r) => r["관찰 길이"] || r._length).filter(Boolean))], [rows]);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const okStore = storeFilter === "전체" || r["매장명"] === storeFilter;
      const okStructure = structureFilter === "전체" || r["운영구조"] === structureFilter;
      const okLength = lengthFilter === "전체" || (r["관찰 길이"] || r._length) === lengthFilter;
      return okStore && okStructure && okLength;
    });
  }, [rows, storeFilter, structureFilter, lengthFilter]);

  const stats = useMemo(() => {
    const total = filtered.length;
    const purchased = filtered.filter((r) => r._purchased).length;
    const conversion = total ? (purchased / total) * 100 : 0;
    const avgInducement = average(filtered.map((r) => r._inducement));
    const latestDay = filtered.at(-1)?._day;
    const latestCount = latestDay ? filtered.filter((r) => r._day === latestDay).length : 0;
    return { total, purchased, conversion, avgInducement, latestDay, latestCount };
  }, [filtered]);

  const byStore = useMemo(() => groupCount(filtered, "매장명"), [filtered]);
  const byStructure = useMemo(() => groupCount(filtered, "운영구조"), [filtered]);
  const byActivity = useMemo(() => groupCount(filtered, "구매 활성도"), [filtered]);
  const byHour = useMemo(() => groupCount(filtered, "_hour").sort((a, b) => a.name.localeCompare(b.name)), [filtered]);
  const topIPs = useMemo(() => groupCount(filtered, "핵심IP").sort((a, b) => b.value - a.value).slice(0, 8), [filtered]);

  const trend = useMemo(() => {
    const map = new Map();
    filtered.forEach((r) => {
      const key = r._day;
      const prev = map.get(key) || { day: key, total: 0, purchased: 0 };
      prev.total += 1;
      if (r._purchased) prev.purchased += 1;
      map.set(key, prev);
    });

    return [...map.values()]
      .sort((a, b) => a.day.localeCompare(b.day))
      .map((item) => ({
        ...item,
        conversion: item.total ? Math.round((item.purchased / item.total) * 100) : 0,
      }));
  }, [filtered]);

  const byLength = useMemo(() => {
    const map = new Map();
    filtered.forEach((r) => {
      const key = r["관찰 길이"] || r._length || "미상";
      const prev = map.get(key) || { name: key, total: 0, purchased: 0 };
      prev.total += 1;
      if (r._purchased) prev.purchased += 1;
      map.set(key, prev);
    });

    const order = { 짧음: 1, 보통: 2, 김: 3, 미상: 4 };
    return [...map.values()]
      .sort((a, b) => (order[a.name] || 99) - (order[b.name] || 99))
      .map((item) => ({
        ...item,
        conversion: item.total ? Math.round((item.purchased / item.total) * 100) : 0,
      }));
  }, [filtered]);

  const insights = useMemo(() => {
    if (!filtered.length) return ["현재 조건에 맞는 데이터가 없어."];

    const purchasedRows = filtered.filter((r) => r._purchased);
    const avgAll = average(filtered.map((r) => r._inducement));
    const avgPurchase = average(purchasedRows.map((r) => r._inducement));

    const structureRates = structures
      .filter((name) => name !== "전체")
      .map((name) => {
        const subset = filtered.filter((r) => r["운영구조"] === name);
        const rate = subset.length ? (subset.filter((r) => r._purchased).length / subset.length) * 100 : 0;
        return { name, rate, count: subset.length };
      })
      .filter((item) => item.count > 0)
      .sort((a, b) => b.rate - a.rate);

    const bestStructure = structureRates[0];
    const bestHour = byHour.slice().sort((a, b) => b.value - a.value)[0];

    return [
      `현재 표본 ${filtered.length}개 기준 평균 구매유도력은 ${avgAll.toFixed(1)}점이고, 실제 구매 발생 표본 평균은 ${avgPurchase.toFixed(1)}점이야.`,
      bestStructure
        ? `운영구조별로 보면 ${bestStructure.name}의 전환률이 가장 높고, 현재 구매율은 ${bestStructure.rate.toFixed(1)}%야.`
        : "운영구조 비교를 하기엔 데이터가 아직 부족해.",
      bestHour ? `가장 많이 기록된 시간대는 ${bestHour.name}이고, 시간대별 패턴을 계속 누적해볼 수 있어.` : "시간대 데이터가 아직 부족해.",
    ];
  }, [filtered, structures, byHour]);

  const chartInterpretations = useMemo(() => {
    const busiestHour = byHour.slice().sort((a, b) => b.value - a.value)[0];
    const dominantStore = byStore.slice().sort((a, b) => b.value - a.value)[0];
    const dominantStructure = byStructure.slice().sort((a, b) => b.value - a.value)[0];
    const activeState = byActivity.slice().sort((a, b) => b.value - a.value)[0];
    const topIP = topIPs[0];
    const latestTrend = trend.at(-1);
    const bestLength = byLength.slice().sort((a, b) => b.conversion - a.conversion)[0];

    return {
      trend: latestTrend
        ? `최근 기록일 기준 표본 ${latestTrend.total}개가 반영되어 있고, 구매 전환률은 ${latestTrend.conversion}%로 나타난다. 이 수치는 동일 시간 통제 실험이 아니라 관찰 기반 경향치다.`
        : "일자별 추이는 표본이 더 쌓일수록 해석력이 높아진다.",
      hour: busiestHour
        ? `${busiestHour.name} 시간대의 기록 수가 가장 많다. 이는 해당 시간대의 절대 우세를 의미하기보다, 현재까지 관찰이 가장 많이 이루어진 시간대라는 해석이 적절하다.`
        : "시간대 해석을 하기엔 데이터가 아직 부족하다.",
      store: dominantStore
        ? `${dominantStore.name}의 기록 비중이 가장 높다. 현재 매장 분포 그래프는 시장 전체 비율이 아니라, 네가 실제로 관찰한 표본의 분포를 보여준다.`
        : "매장 분포를 해석할 데이터가 아직 부족하다.",
      structure: dominantStructure
        ? `${dominantStructure.name} 구조의 기록이 가장 많이 누적되어 있다. 운영구조별 차이는 참고 지표로 보되, 조사 빈도 차이를 함께 고려해야 한다.`
        : "운영구조 분포를 해석할 데이터가 아직 부족하다.",
      activity: activeState
        ? `구매 활성도에서는 ${activeState.name} 상태가 가장 많이 기록되었다. 이 그래프는 절대적 시장 활성이 아니라 현장 관찰에서 포착된 반응의 분포다.`
        : "구매 활성도 해석을 하기엔 데이터가 아직 부족하다.",
      ip: topIP
        ? `${topIP.name} 관련 기록이 가장 많이 누적되었다. 이는 해당 IP의 시장 지배를 단정하기보다, 현재 조사 구간에서 반복적으로 관찰된 중심 IP라는 의미에 가깝다.`
        : "핵심 IP 해석을 하기엔 데이터가 아직 부족하다.",
      length: bestLength
        ? `${bestLength.name} 관찰 길이에서 현재 구매 전환률이 가장 높게 나타난다. 다만 이것은 절대적 성과가 아니라, 각 길이 조건에서 포착된 관찰 결과의 비교값이다.`
        : "관찰 길이별 비교를 하기엔 데이터가 아직 부족하다.",
    };
  }, [byHour, byStore, byStructure, byActivity, topIPs, trend, byLength]);

  const methodologyNote = "본 데이터는 동일 시간 통제 없이 현장에서 관찰을 기반으로 수집된 자료입니다. 구매 전환률 및 분포는 절대적인 수치가 아닌, 특정 상황에서 나타나는 소비 경향을 보여주는 참고 지표입니다.";

  const recentRows = useMemo(() => filtered.slice(-10).reverse(), [filtered]);

  async function handleFileUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = parseCsv(text);
      const normalized = normalize(parsed);
      setRows(normalized);
      setFileName(file.name);
      setStoreFilter("전체");
      setStructureFilter("전체");
      setLengthFilter("전체");
    } catch (error) {
      console.error(error);
      alert("CSV를 읽는 중 문제가 생겼어. 노션 CSV 형식인지 확인해줘.");
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", padding: 24 }}>
      <div style={{ maxWidth: 1320, margin: "0 auto", display: "grid", gap: 24 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-block",
                fontSize: 12,
                fontWeight: 700,
                background: "#ede9fe",
                color: "#5b21b6",
                padding: "8px 12px",
                borderRadius: 999,
              }}
            >
              Kuji Project Dashboard
            </div>
            <h1 style={{ fontSize: 42, lineHeight: 1.15, margin: "14px 0 0", fontWeight: 800 }}>
              이치방쿠지 구매행동 대시보드
            </h1>
            <p style={{ marginTop: 12, color: "#6b7280", fontSize: 15, maxWidth: 780, lineHeight: 1.7 }}>
              노션 구조는 유지하고, CSV 내보내기 파일만 업로드해서 결과를 갱신하는 관찰형 대시보드다.
            </p>
          </div>

          <div style={{ display: "grid", gap: 10 }}>
            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "12px 16px",
                borderRadius: 16,
                border: "1px solid #d1d5db",
                background: "white",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              <Upload size={16} />
              CSV 업로드
              <input type="file" accept=".csv" style={{ display: "none" }} onChange={handleFileUpload} />
            </label>
            <div style={{ fontSize: 12, color: "#6b7280" }}>현재 파일: {fileName}</div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16,
          }}
        >
          <StatCard title="총 표본 수" value={stats.total} sub="현재 필터 기준" icon={Database} />
          <StatCard title="구매 발생 표본" value={stats.purchased} sub={`전환률 ${stats.conversion.toFixed(1)}%`} icon={Activity} />
          <StatCard title="평균 구매유도력" value={stats.avgInducement.toFixed(1)} sub="기존 구매유도력 기준" icon={TrendingUp} />
          <StatCard title="최근 조사일 표본" value={stats.latestCount} sub={stats.latestDay || "데이터 없음"} icon={Store} />
        </div>

        <div style={{ ...cardStyle(), padding: 20 }}>
          <SectionTitle sub="매장, 운영구조, 관찰 길이별로 현재 표본을 걸러서 볼 수 있다.">필터</SectionTitle>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <FilterSelect value={storeFilter} onChange={setStoreFilter} options={stores} />
            <FilterSelect value={structureFilter} onChange={setStructureFilter} options={structures} />
            <FilterSelect value={lengthFilter} onChange={setLengthFilter} options={lengths} />
            <button
              onClick={() => {
                setStoreFilter("전체");
                setStructureFilter("전체");
                setLengthFilter("전체");
              }}
              style={{
                height: 42,
                borderRadius: 12,
                border: "1px solid #d1d5db",
                background: "white",
                padding: "0 14px",
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              필터 초기화
            </button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))", gap: 20 }}>
          <div style={{ ...cardStyle(), padding: 20 }}>
            <SectionTitle>일자별 추이</SectionTitle>
            <div style={{ width: "100%", height: 320 }}>
              <ResponsiveContainer>
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="total" name="표본 수" stroke="#7c3aed" strokeWidth={2} />
                  <Line yAxisId="right" type="monotone" dataKey="conversion" name="전환률(%)" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div style={{ marginTop: 14, padding: 14, borderRadius: 16, background: "#f8fafc", border: "1px solid #e5e7eb", fontSize: 14, color: "#4b5563", lineHeight: 1.7 }}>
              {chartInterpretations.trend}
            </div>
          </div>

          <div style={{ ...cardStyle(), padding: 20 }}>
            <SectionTitle>시간대별 기록 수</SectionTitle>
            <div style={{ width: "100%", height: 320 }}>
              <ResponsiveContainer>
                <BarChart data={byHour}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" name="기록 수" fill="#7c3aed" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ marginTop: 14, padding: 14, borderRadius: 16, background: "#f8fafc", border: "1px solid #e5e7eb", fontSize: 14, color: "#4b5563", lineHeight: 1.7 }}>
              {chartInterpretations.hour}
            </div>
          </div>
        </div>

        <div style={{ ...cardStyle(), padding: 20 }}>
          <SectionTitle sub="짧음 / 보통 / 김 기준으로 관찰 길이에 따라 구매 전환이 어떻게 달라지는지 비교">관찰 길이별 구매 전환률</SectionTitle>
          <div style={{ width: "100%", height: 320 }}>
            <ResponsiveContainer>
              <BarChart data={byLength}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip formatter={(value) => [`${value}%`, "구매 전환률"]} />
                <Bar dataKey="conversion" name="구매 전환률(%)" fill="#f59e0b" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ marginTop: 14, padding: 14, borderRadius: 16, background: "#f8fafc", border: "1px solid #e5e7eb", fontSize: 14, color: "#4b5563", lineHeight: 1.7 }}>
            {chartInterpretations.length}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
          <div style={{ ...cardStyle(), padding: 20 }}>
            <SectionTitle>매장 분포</SectionTitle>
            <div style={{ width: "100%", height: 320 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={byStore} dataKey="value" nameKey="name" outerRadius={100} label>
                    {byStore.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ marginTop: 14, padding: 14, borderRadius: 16, background: "#f8fafc", border: "1px solid #e5e7eb", fontSize: 14, color: "#4b5563", lineHeight: 1.7 }}>
              {chartInterpretations.store}
            </div>
          </div>

          <div style={{ ...cardStyle(), padding: 20 }}>
            <SectionTitle>운영구조 분포</SectionTitle>
            <div style={{ width: "100%", height: 320 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={byStructure} dataKey="value" nameKey="name" outerRadius={100} label>
                    {byStructure.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ marginTop: 14, padding: 14, borderRadius: 16, background: "#f8fafc", border: "1px solid #e5e7eb", fontSize: 14, color: "#4b5563", lineHeight: 1.7 }}>
              {chartInterpretations.structure}
            </div>
          </div>

          <div style={{ ...cardStyle(), padding: 20 }}>
            <SectionTitle>구매 활성도 분포</SectionTitle>
            <div style={{ width: "100%", height: 320 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={byActivity} dataKey="value" nameKey="name" outerRadius={100} label>
                    {byActivity.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ marginTop: 14, padding: 14, borderRadius: 16, background: "#f8fafc", border: "1px solid #e5e7eb", fontSize: 14, color: "#4b5563", lineHeight: 1.7 }}>
              {chartInterpretations.activity}
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))", gap: 20 }}>
          <div style={{ ...cardStyle(), padding: 20 }}>
            <SectionTitle>상위 핵심 IP</SectionTitle>
            <div style={{ width: "100%", height: 320 }}>
              <ResponsiveContainer>
                <BarChart data={topIPs} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={100} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#10b981" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ marginTop: 14, padding: 14, borderRadius: 16, background: "#f8fafc", border: "1px solid #e5e7eb", fontSize: 14, color: "#4b5563", lineHeight: 1.7 }}>
              {chartInterpretations.ip}
            </div>
          </div>

          <div style={{ ...cardStyle(), padding: 20 }}>
            <SectionTitle sub="관찰 기반 데이터에서 드러난 핵심 해석">현재 인사이트</SectionTitle>
            <div style={{ display: "grid", gap: 12 }}>
              {insights.map((text, index) => (
                <div
                  key={index}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: 16,
                    padding: 16,
                    fontSize: 14,
                    color: "#4b5563",
                    lineHeight: 1.7,
                    background: "#ffffff",
                  }}
                >
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ ...cardStyle(), padding: 20 }}>
          <SectionTitle>해석상 주의사항</SectionTitle>
          <div
            style={{
              border: "1px solid #fde68a",
              background: "#fffbeb",
              color: "#78350f",
              borderRadius: 18,
              padding: 18,
              fontSize: 14,
              lineHeight: 1.8,
            }}
          >
            {methodologyNote}
          </div>
        </div>

        <div style={{ ...cardStyle(), padding: 20 }}>
          <SectionTitle sub="필터 기준 최근 10개 기록">최근 기록</SectionTitle>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 900, fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb", color: "#6b7280" }}>
                  <th style={{ padding: "12px 10px" }}>기록일시</th>
                  <th style={{ padding: "12px 10px" }}>매장명</th>
                  <th style={{ padding: "12px 10px" }}>운영구조</th>
                  <th style={{ padding: "12px 10px" }}>핵심IP</th>
                  <th style={{ padding: "12px 10px" }}>구매 여부</th>
                  <th style={{ padding: "12px 10px" }}>구매유도력</th>
                  <th style={{ padding: "12px 10px" }}>관찰 길이</th>
                </tr>
              </thead>
              <tbody>
                {recentRows.map((row, index) => (
                  <tr key={`${row["기록일시"]}-${index}`} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "12px 10px" }}>{row["기록일시"]}</td>
                    <td style={{ padding: "12px 10px" }}>{row["매장명"]}</td>
                    <td style={{ padding: "12px 10px" }}>{row["운영구조"]}</td>
                    <td style={{ padding: "12px 10px" }}>{row["핵심IP"]}</td>
                    <td style={{ padding: "12px 10px" }}>{row["구매 여부"]}</td>
                    <td style={{ padding: "12px 10px" }}>{row["기존 구매유도력"]}</td>
                    <td style={{ padding: "12px 10px" }}>{row["관찰 길이"] || row._length || "미상"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
