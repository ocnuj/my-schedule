"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// 回答の型
type Response = "○" | "△" | "×";

// スケジュールの型
interface Schedule {
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  response: Response;
}

export default function GroupScheduler() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [response, setResponse] = useState<Response>("○");

  // 予定追加
  const addSchedule = () => {
    if (!name || !date || !time) return;
    setSchedules([...schedules, { name, date, time, response }]);
    setName("");
    setDate("");
    setTime("");
    setResponse("○");
  };

  // 日付ごとの集計
  const getSummaryByDate = (date: string) => {
    const filtered = schedules.filter((s) => s.date === date);
    const summary = { "○": 0, "△": 0, "×": 0 };
    filtered.forEach((s) => {
      summary[s.response]++;
    });
    return summary;
  };

  // Google Sheets 連携（今はダミー）
  const saveToGoogleSheets = async () => {
    alert("Google Sheets と同期しました！（デモ機能）");
  };

  // 登録済みの日付リスト（ソート付き）
  const uniqueDates = Array.from(new Set(schedules.map((s) => s.date))).sort();

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">みんなの予定合わせアプリ</h1>

      {/* 入力フォーム */}
      <Card>
        <CardContent className="space-y-3 p-4">
          <input
            className="border p-2 w-full rounded"
            placeholder="名前"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="date"
            className="border p-2 w-full rounded"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <input
            type="time"
            className="border p-2 w-full rounded"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
          <select
            className="border p-2 w-full rounded"
            value={response}
            onChange={(e) => setResponse(e.target.value as Response)}
          >
            <option value="○">○</option>
            <option value="△">△</option>
            <option value="×">×</option>
          </select>
          <Button onClick={addSchedule}>追加</Button>
        </CardContent>
      </Card>

      {/* カレンダー風ビュー */}
      <div>
        <h2 className="text-xl font-semibold mb-2">カレンダー風ビュー</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {uniqueDates.map((d) => (
            <Card key={d}>
              <CardContent className="p-4">
                <h3 className="font-bold mb-2">{d}</h3>
                <ul className="text-sm space-y-1">
                  {schedules
                    .filter((s) => s.date === d)
                    .map((s, idx) => (
                      <li key={idx}>
                        {s.time} - {s.name} ({s.response})
                      </li>
                    ))}
                </ul>
                {/* 集計表示 */}
                <div className="mt-3 text-xs text-gray-600">
                  集計: ○{getSummaryByDate(d)["○"]} / △
                  {getSummaryByDate(d)["△"]} / ×{getSummaryByDate(d)["×"]}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Google Sheets 同期 */}
      <div>
        <Button onClick={saveToGoogleSheets} className="bg-green-600 text-white">
          Google Sheets と同期
        </Button>
      </div>
    </div>
  );
}
