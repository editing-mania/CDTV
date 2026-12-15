const schedules = {
  mon: [
    { time: "08:00 - 10:00", title: "モーニング・ブリーズ", host: "パーソナリティA", desc: "朝の最新ニュースと爽やかな音楽。" },
    { time: "12:00 - 13:00", title: "ランチタイム・リクエスト", host: "パーソナリティB", desc: "リスナーからのリクエスト曲をお届け。" },
    { time: "19:00 - 21:00", title: "イブニング・ミックス", host: "DJ C", desc: "ノンストップで楽しむ夜の音楽プログラム。" }
  ],
  tue: [
    { time: "08:00 - 10:00", title: "モーニング・ブリーズ", host: "パーソナリティA", desc: "朝の最新ニュースと爽やかな音楽。" },
    { time: "20:00 - 21:30", title: "カルチャー・ラボ", host: "パーソナリティD", desc: "映画・本・アートの注目トピックを紹介。" }
  ],
  wed: [
    { time: "08:00 - 10:00", title: "モーニング・ブリーズ", host: "パーソナリティA", desc: "朝の最新ニュースと爽やかな音楽。" },
    { time: "21:00 - 22:00", title: "ミッドナイト・トーク", host: "パーソナリティE", desc: "ゲストを迎えて深掘りする1時間。" }
  ],
  thu: [
    { time: "08:00 - 10:00", title: "モーニング・ブリーズ", host: "パーソナリティA", desc: "朝の最新ニュースと爽やかな音楽。" },
    { time: "18:00 - 19:30", title: "スポーツ・ワイド", host: "パーソナリティF", desc: "週末に向けたスポーツ最新情報。" }
  ],
  fri: [
    { time: "08:00 - 10:00", title: "モーニング・ブリーズ", host: "パーソナリティA", desc: "週末前の情報満載でお届け。" },
    { time: "22:00 - 24:00", title: "フライデー・ナイト・クラブ", host: "DJ G", desc: "金曜夜を盛り上げるスペシャルMIX。" }
  ],
  sat: [
    { time: "10:00 - 12:00", title: "サタデー・ドライブ", host: "パーソナリティH", desc: "お出かけにぴったりのBGMと道路情報。" },
    { time: "14:00 - 16:00", title: "ウィークエンド・チャート", host: "パーソナリティI", desc: "今週のトレンドTOP20をカウントダウン！" }
  ],
  sun: [
    { time: "09:00 - 11:00", title: "サンデー・クラシック", host: "パーソナリティJ", desc: "休日の朝を彩る名曲セレクション。" },
    { time: "20:00 - 21:00", title: "来週への手紙", host: "パーソナリティK", desc: "お便りとともにお届けするリラックスタイム。" }
  ]
};

const listEl = document.getElementById("schedule-list");
const tabButtons = document.querySelectorAll(".tab-btn");

function renderSchedule(day) {
  const items = schedules[day] || [];
  if (items.length === 0) {
    listEl.innerHTML = "<p>この日の放送予定はありません。</p>";
    return;
  }

  listEl.innerHTML = items.map(item => `
    <article class="program-item">
      <div class="program-time">${item.time}</div>
      <div>
        <div class="program-title">${item.title}</div>
        <div class="program-meta">出演: ${item.host}</div>
        <p class="program-desc">${item.desc}</p>
      </div>
    </article>
  `).join("");
}

tabButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    tabButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderSchedule(btn.dataset.day);
  });
});

// 今日の曜日を初期表示にする（日曜=0 〜 土曜=6）
const dayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const todayKey = dayKeys[new Date().getDay()];
document.querySelector(`.tab-btn[data-day="${todayKey}"]`)?.click();